import assert from "node:assert/strict";
import test from "node:test";
import { matchFile, searchStation, searchTerms } from "../src/view/file-search.ts";

test("busca por termos ignora acentos e indica onde encontrou cada termo", () => {
  assert.deepEqual(searchTerms("  MARÉ   Nótula maré "), ["mare", "notula"]);
  assert.equal(matchFile("relatório.txt", "Maré à noite", searchTerms("noite Relatorio")), "Nome e conteúdo");
  assert.equal(matchFile("nota.txt", "Maré à noite", searchTerms("mare")), "Conteúdo");
  assert.equal(matchFile("relatório.txt", "", searchTerms("relatorio")), "Nome");
  assert.equal(matchFile("relatório.txt", "Maré à noite", searchTerms("mare ausente")), undefined);
});

const disk = [
  { name: "boletim.txt", body: "Balsa do cais", access: "livre" },
  { name: "revisao.txt", body: "Maré de novembro", access: "contrato" },
  { name: "reserva.txt", body: "Caderno lacrado", access: "sistema" },
];

test("o índice e a prévia não incluem o conteúdo de fontes bloqueadas", () => {
  assert.deepEqual(searchStation(disk, [], false, searchTerms("novembro")), []);
  assert.deepEqual(searchStation(disk, [], true, searchTerms("lacrado")), []);
  const [blocked] = searchStation(disk, [], false, searchTerms("revisao"));
  assert.equal(blocked.match, "Nome");
  assert.equal(blocked.body, undefined);
  const [opened] = searchStation(disk, [], true, searchTerms("novembro"));
  assert.equal(opened.body, "Maré de novembro");
  const [free] = searchStation(disk, [], false, searchTerms("balsa"));
  assert.equal(free.name, "boletim.txt");
});

test("nomes iguais em pastas distintas permanecem resultados independentes", () => {
  const work = [
    { id: 1, folder: "Trabalho", name: "nota.txt", body: "papel" },
    { id: 2, folder: "Arquivo", name: "nota.txt", body: "maré" },
  ];
  const search = (query) => searchStation(disk, work, false, searchTerms(query));
  assert.equal(search("").length, 0);
  assert.deepEqual(search("nota").map(({ key, folder }) => [key, folder]), [
    ["work:1", "Trabalho"],
    ["work:2", "Arquivo"],
  ]);
  assert.equal(search("nota mare")[0].folder, "Arquivo");
});
