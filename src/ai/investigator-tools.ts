import { sources, type InvestigatorTurn } from "./investigator.ts";
import {
  maxInvestigatorSearchResults,
  maxInvestigatorSourceChars,
  maxInvestigatorSources,
  maxInvestigatorToolExcerptChars,
  maxInvestigatorToolQueryChars,
} from "./npc-bridge-contract.ts";

export type InvestigatorToolDefinition = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
    strict: boolean;
  };
};

export type NormalizedInvestigatorToolCall = {
  id: string;
  name: string;
  argumentsValue: unknown;
};

const noArguments = {
  type: "object",
  additionalProperties: false,
  properties: {},
  required: [],
};

export const investigatorToolDefinitions: InvestigatorToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "iris_list_sources",
      description: "Lista os índices e metadados das fontes selecionadas pelo jogador. Não lê o conteúdo.",
      parameters: noArguments,
      strict: true,
    },
  },
  {
    type: "function",
    function: {
      name: "iris_search_sources",
      description: "Pesquisa termos nas fontes selecionadas e devolve trechos com os respectivos índices.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {
          query: { type: "string", minLength: 1, maxLength: maxInvestigatorToolQueryChars },
        },
        required: ["query"],
      },
      strict: true,
    },
  },
  {
    type: "function",
    function: {
      name: "iris_read_source",
      description: "Lê o conteúdo de uma fonte selecionada pelo seu índice numérico.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {
          index: { type: "integer", minimum: 0, maximum: maxInvestigatorSources - 1 },
        },
        required: ["index"],
      },
      strict: true,
    },
  },
];

const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function listInvestigatorSourceMetadata(request: InvestigatorTurn) {
  return request.sources.slice(0, maxInvestigatorSources).map((key, index) => {
    const source = sources.get(key)!;
    return {
      index,
      title: source.title,
      ...(source.host ? { host: source.host } : {}),
      ...(source.file ? { file: source.file } : {}),
      ...(source.day !== undefined ? { day: source.day } : {}),
      ...(request.registered?.includes(key) ? { registered: true } : {}),
    };
  });
}

function error(message: string): string {
  return JSON.stringify({ ok: false, error: message });
}

export function executeInvestigatorTool(
  request: InvestigatorTurn,
  name: string,
  args: unknown,
): string {
  const values = args && typeof args === "object" && !Array.isArray(args)
    ? args as Record<string, unknown>
    : {};

  if (name === "iris_list_sources") {
    return JSON.stringify({ ok: true, sources: listInvestigatorSourceMetadata(request) });
  }

  if (name === "iris_search_sources") {
    if (typeof values.query !== "string" || !values.query.trim() || values.query.length > maxInvestigatorToolQueryChars) {
      return error(`Informe uma query de 1 a ${maxInvestigatorToolQueryChars} caracteres.`);
    }
    const query = values.query.trim();
    const terms = normalize(query).split(/\s+/).filter(Boolean).slice(0, 16);
    const results = request.sources.slice(0, maxInvestigatorSources).flatMap((key, index) => {
      const source = sources.get(key)!;
      const haystack = normalize(`${source.title}\n${source.body}`);
      if (!terms.length || !terms.every((term) => haystack.includes(term))) return [];
      const body = normalize(source.body);
      const match = terms.map((term) => body.indexOf(term)).find((position) => position >= 0) ?? 0;
      const start = Math.max(0, match - 500);
      return [{
        index,
        title: source.title,
        excerpt: source.body.slice(start, start + maxInvestigatorToolExcerptChars),
      }];
    }).slice(0, maxInvestigatorSearchResults);
    return JSON.stringify({ ok: true, results });
  }

  if (name === "iris_read_source") {
    const index = values.index;
    if (typeof index !== "number" || !Number.isInteger(index) || index < 0 || index >= Math.min(request.sources.length, maxInvestigatorSources)) {
      return error("Índice de fonte inválido. Use iris_list_sources para conferir os índices.");
    }
    const source = sources.get(request.sources[index])!;
    return JSON.stringify({
      ok: true,
      source: {
        index,
        title: source.title,
        text: source.body.slice(0, maxInvestigatorSourceChars),
      },
    });
  }

  return error("Ferramenta desconhecida.");
}

export function normalizeInvestigatorToolCall(
  id: unknown,
  name: unknown,
  args: unknown,
  fallbackId: string,
): NormalizedInvestigatorToolCall {
  let argumentsValue: unknown = {};
  if (typeof args === "string") {
    try {
      argumentsValue = JSON.parse(args);
    } catch {
      argumentsValue = {};
    }
  } else if (args && typeof args === "object") {
    argumentsValue = args;
  }
  return {
    id: typeof id === "string" && id.trim() ? id.trim().slice(0, 128) : fallbackId,
    name: typeof name === "string" ? name : "",
    argumentsValue,
  };
}
