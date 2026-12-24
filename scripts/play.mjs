import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import { extname, join, resolve } from "node:path";
import { homedir, tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import config from "../electrobun.config.ts";
import {
  defaultAiProvider,
  defaultModelForProvider,
  isAiProvider,
  isApiKeyForProvider,
  isNpcModel,
  isRecord,
  maxAiRequestBodyBytes,
} from "../src/ai/npc-bridge-contract.ts";
import { respondOffline } from "../src/ai/npc-contracts.ts";
import { createNpcEngine, testConnection } from "../src/main/ai.ts";
import { readNpcTurnRequest } from "../src/main/npc-bridge.ts";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const MAX_BODY_BYTES = maxAiRequestBodyBytes;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function findBunBinary() {
  const candidates = [
    process.env.BUN_BIN,
    "bun",
    join(homedir(), ".bun", "bin", "bun"),
    "/usr/local/bun/bin/bun",
    "/usr/local/bin/bun",
  ].filter(Boolean);

  for (const bin of candidates) {
    if (bin !== "bun" && !existsSync(bin)) continue;
    try {
      execFileSync(bin, ["--version"], { stdio: "ignore" });
      return bin;
    } catch {
      // Try next candidate.
    }
  }
  return null;
}

export function buildDesktopBundle(outDir, projectRoot = ROOT) {
  const bunBin = findBunBinary();
  if (!bunBin) {
    throw new Error(
      "Bun não encontrado no PATH. Instale em https://bun.sh (curl -fsSL https://bun.sh/install | bash) e tente novamente.",
    );
  }
  const outfile = join(outDir, "index.js");
  execFileSync(
    bunBin,
    [
      "build",
      resolve(projectRoot, config.build.views.desktop.entrypoint),
      "--production",
      "--outfile",
      outfile,
    ],
    { cwd: projectRoot, stdio: "inherit" },
  );
  return outfile;
}

function patchIndexHtmlForLocalPlay(rawHtml) {
  const withConnectSelf = rawHtml.replace("connect-src 'none'", "connect-src 'self'");
  if (withConnectSelf.includes('name="dossie-local-bridge"')) return withConnectSelf;
  return withConnectSelf.replace(
    "</head>",
    '    <meta name="dossie-local-bridge" content="1" />\n  </head>',
  );
}

function isAllowedOrigin(origin, hostHeader) {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== "http:") return false;
    if (parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") return false;
    if (hostHeader && parsed.host !== hostHeader) {
      // Allow localhost <-> 127.0.0.1 on the exact same port.
      const hostPort = hostHeader.split(":")[1] ?? "";
      if (parsed.port !== hostPort) return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      throw Object.assign(new Error("Payload muito grande."), { statusCode: 413 });
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8").trim();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error("JSON inválido."), { statusCode: 400 });
  }
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

export function createPlayServer({
  bundlePath,
  projectRoot = ROOT,
  env = process.env,
  fetcher,
}) {
  const staticMap = new Map();
  for (const [srcRel, destRel] of Object.entries(config.build.copy)) {
    const webPath = "/" + destRel.replace(/^views\/desktop\//, "");
    staticMap.set(webPath, resolve(projectRoot, srcRel));
  }
  staticMap.set("/index.js", bundlePath);

  const envOpenRouterKey = env.OPENROUTER_API_KEY?.trim() || "";
  const envMistralKey = env.MISTRAL_API_KEY?.trim() || "";
  const envProviderRaw = env.DOSSIE_AI_PROVIDER?.trim() || defaultAiProvider;
  const defaultProvider = isAiProvider(envProviderRaw) ? envProviderRaw : defaultAiProvider;
  const envModelRaw = env.DOSSIE_AI_MODEL?.trim() || defaultModelForProvider(defaultProvider);
  const defaultModel = isNpcModel(envModelRaw, defaultProvider) ? envModelRaw : defaultModelForProvider(defaultProvider);

  function envKeyForProvider(provider) {
    return provider === "mistral" ? envMistralKey : envOpenRouterKey;
  }

  function resolveApiKey(req, body, provider) {
    const headerVal = req.headers["x-ai-key"] ?? req.headers["x-openrouter-key"];
    const headerKey = Array.isArray(headerVal) ? headerVal[0] : headerVal;
    if (isApiKeyForProvider(headerKey, provider)) return headerKey.trim();
    if (isRecord(body) && isApiKeyForProvider(body.apiKey, provider)) return body.apiKey.trim();
    const envKey = envKeyForProvider(provider);
    if (isApiKeyForProvider(envKey, provider)) return envKey;
    return "";
  }

  function resolveProvider(body) {
    if (isRecord(body) && isAiProvider(body.provider)) return body.provider;
    return defaultProvider;
  }

  return http.createServer(async (req, res) => {
    const method = req.method || "GET";
    const parsedUrl = new URL(req.url || "/", "http://127.0.0.1");
    const pathname = parsedUrl.pathname;

    if (pathname.startsWith("/api/")) {
      if (!isAllowedOrigin(req.headers.origin, req.headers.host)) {
        sendJson(res, 403, { error: "Origem não permitida." });
        return;
      }

      if (method === "GET" && (pathname === "/api/ai/status" || pathname === "/api/openrouter/status")) {
        sendJson(res, 200, {
          available: true,
          mode: "local-server",
          hasEnvKey: isApiKeyForProvider(envKeyForProvider(defaultProvider), defaultProvider),
          defaultModel,
          defaultProvider,
        });
        return;
      }

      if (method === "POST" && (pathname === "/api/ai/test" || pathname === "/api/openrouter/test")) {
        try {
          const body = await readJsonBody(req);
          const provider = resolveProvider(body);
          const apiKey = resolveApiKey(req, body, provider);
          const requestedModel =
            isRecord(body) && typeof body.model === "string" ? body.model.trim() : defaultModel;
          const result = await testConnection(provider, {
            apiKey,
            model: requestedModel || defaultModel,
            fetcher,
          });
          sendJson(res, 200, result);
        } catch (err) {
          const status = typeof err?.statusCode === "number" ? err.statusCode : 500;
          sendJson(res, status, {
            ok: false,
            message: err?.message || "Erro interno ao testar conexão com a IA.",
          });
        }
        return;
      }

      if (method === "POST" && pathname === "/api/npc") {
        try {
          const body = await readJsonBody(req);
          if (!isRecord(body)) {
            sendJson(res, 400, { response: null, error: "Requisição inválida." });
            return;
          }
          const provider = resolveProvider(body);
          const turnRequest = readNpcTurnRequest(body.request);
          const model =
            typeof body.model === "string" && body.model.trim()
              ? body.model.trim()
              : defaultModel;
          if (!turnRequest || !isNpcModel(model, provider)) {
            sendJson(res, 400, { response: null, error: "Turno ou modelo inválido." });
            return;
          }
          const apiKey = resolveApiKey(req, body, provider);
          if (!apiKey) {
            sendJson(res, 200, {
              response: { ...respondOffline(turnRequest), fallback: "unavailable" },
            });
            return;
          }
          const engine = createNpcEngine(provider, { apiKey, model, fetcher });
          const response = await engine.respond(turnRequest);
          sendJson(res, 200, { response });
        } catch (err) {
          const status = typeof err?.statusCode === "number" ? err.statusCode : 500;
          sendJson(res, status, { response: null, error: err?.message || "Erro na ponte NPC." });
        }
        return;
      }

      sendJson(res, 404, { error: "Endpoint não encontrado." });
      return;
    }

    if (method !== "GET" && method !== "HEAD") {
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Method Not Allowed");
      return;
    }

    const targetPath = pathname === "/" ? "/index.html" : pathname;
    const filePath = staticMap.get(targetPath);
    if (!filePath || !existsSync(filePath)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    try {
      if (targetPath === "/index.html") {
        const html = patchIndexHtmlForLocalPlay(readFileSync(filePath, "utf8"));
        res.writeHead(200, {
          "Content-Type": MIME_TYPES[".html"],
          "Cache-Control": "no-store",
        });
        res.end(method === "HEAD" ? undefined : html);
        return;
      }

      const content = readFileSync(filePath);
      const mime = MIME_TYPES[extname(filePath).toLowerCase()] || "application/octet-stream";
      res.writeHead(200, {
        "Content-Type": mime,
        "Cache-Control": targetPath === "/index.js" ? "no-store" : "public, max-age=300",
      });
      res.end(method === "HEAD" ? undefined : content);
    } catch {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal Server Error");
    }
  });
}

function listenOnAvailablePort(server, startPort, maxTries = 20) {
  return new Promise((resolvePort, rejectPort) => {
    let port = startPort;
    const tryListen = () => {
      const onError = (err) => {
        server.off("listening", onListening);
        if (err?.code === "EADDRINUSE" && port - startPort < maxTries) {
          port += 1;
          tryListen();
        } else {
          rejectPort(err);
        }
      };
      const onListening = () => {
        server.off("error", onError);
        const addr = server.address();
        resolvePort(typeof addr === "object" && addr ? addr.port : port);
      };
      server.once("error", onError);
      server.once("listening", onListening);
      server.listen(port, "127.0.0.1");
    };
    tryListen();
  });
}

// A Chromium browser can show the station in a window of its own, without tabs
// or an address bar. Anything else opens a normal tab.
export function appWindowCommand(url, platform = process.platform, exists = existsSync, env = process.env) {
  if (platform === "win32") return ["cmd", ["/c", "start", "", "msedge", `--app=${url}`]];
  if (platform === "darwin") {
    const app = ["Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium"]
      .find((name) => exists(`/Applications/${name}.app`));
    return app ? ["open", ["-na", app, "--args", `--app=${url}`]] : null;
  }
  const folders = (env.PATH ?? "").split(":").filter(Boolean);
  for (const name of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"]) {
    const folder = folders.find((dir) => exists(join(dir, name)));
    if (folder) return [join(folder, name), [`--app=${url}`]];
  }
  return null;
}

function tryOpenBrowser(url) {
  if (process.env.NO_OPEN === "1" || process.env.CI) return;
  const tab =
    process.platform === "darwin"
      ? ["open", [url]]
      : process.platform === "win32"
        ? ["cmd", ["/c", "start", "", url]]
        : ["xdg-open", [url]];
  const [command, args] = (process.env.OPEN_TAB !== "1" && appWindowCommand(url)) || tab;
  try {
    const child = spawn(command, args, { stdio: "ignore", detached: true });
    child.on("error", () => {});
    child.unref();
  } catch {
    // Non-fatal in headless terminals.
  }
}

async function main() {
  const tempDir = mkdtempSync(join(tmpdir(), "desktop-dossie-play-"));
  const cleanup = () => {
    try {
      rmSync(tempDir, { recursive: true, force: true });
    } catch {}
  };

  console.log("Preparando Desktop Dossiê · Operação Tabela Zero...");
  let bundlePath;
  try {
    bundlePath = buildDesktopBundle(tempDir, ROOT);
  } catch (err) {
    cleanup();
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }

  const requestedPort = Number.parseInt(process.env.PORT || "4173", 10);
  const startPort = Number.isInteger(requestedPort) && requestedPort > 0 ? requestedPort : 4173;
  const server = createPlayServer({ bundlePath, projectRoot: ROOT });

  const port = await listenOnAvailablePort(server, startPort);
  const url = `http://127.0.0.1:${port}`;

  console.log("");
  console.log("==============================================================");
  console.log("  Desktop Dossiê · Operação Tabela Zero");
  console.log(`  Abra no navegador: ${url}`);
  console.log("  Modo offline pronto! Para IA ao vivo, clique em 'Config IA'");
  console.log("  no topo da tela e cole sua chave da OpenRouter ou Mistral.");
  console.log("  Pressione Ctrl+C para encerrar.");
  console.log("==============================================================");
  console.log("");

  tryOpenBrowser(url);

  const shutdown = () => {
    server.close(() => {
      cleanup();
      process.exit(0);
    });
    setTimeout(() => {
      cleanup();
      process.exit(0);
    }, 500).unref();
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
