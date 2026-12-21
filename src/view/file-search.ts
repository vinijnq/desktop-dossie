import type { Folder, WorkFile } from "../kernel.ts";

type Source = {
  name: string;
  body: string;
  access: "livre" | "sistema" | "protegido" | "contrato";
  clueId?: string;
  proof?: string;
};

export function canReadSource(source: Source, accepted: boolean) {
  return (
    source.access === "livre" ||
    ((source.access === "contrato" || source.access === "protegido") && accepted)
  );
}

const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR");

export function searchTerms(query: string): string[] {
  return [...new Set(fold(query).trim().split(/\s+/).filter(Boolean))];
}

export function matchFile(
  name: string,
  body: string | undefined,
  terms: readonly string[],
) {
  const filename = fold(name);
  const inName = terms.map((term) => filename.includes(term));
  if (inName.every(Boolean)) return "Nome";
  if (body === undefined) return undefined;
  const content = fold(body);
  if (!terms.every((term, i) => inName[i] || content.includes(term)))
    return undefined;
  return inName.some(Boolean) ? "Nome e conteúdo" : "Conteúdo";
}

type SearchFile = {
  key: string;
  name: string;
  folder: Folder;
  access: "trabalho" | Source["access"];
  body?: string;
  proof?: string;
};

export function searchStation(
  disk: readonly Source[],
  work: readonly WorkFile[],
  accepted: boolean,
  terms: readonly string[],
) {
  if (!terms.length) return [];
  const files: SearchFile[] = [
    ...disk.map((source): SearchFile => ({
      key: "source:" + source.name,
      name: source.name,
      folder: "Fontes",
      access: source.access,
      body: canReadSource(source, accepted) ? source.body : undefined,
      proof: accepted ? (source.proof ?? source.clueId) : undefined,
    })),
    ...work.map((file): SearchFile => ({
      key: "work:" + file.id,
      name: file.name,
      folder: file.folder,
      access: "trabalho",
      body: file.body,
    })),
  ];
  return files.flatMap((file) => {
    const match = matchFile(file.name, file.body, terms);
    return match ? [{ ...file, match }] : [];
  });
}
