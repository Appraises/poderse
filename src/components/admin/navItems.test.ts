import { describe, expect, it } from "vitest";
import { NAV_SECTIONS, visibleSections } from "./navItems";

const gruposDe = (role: string | undefined) =>
  visibleSections(NAV_SECTIONS, role).map((s) => s.label);

const itensDe = (role: string | undefined) =>
  visibleSections(NAV_SECTIONS, role).flatMap((s) =>
    s.items.map((i) => i.label)
  );

describe("visibleSections", () => {
  it("abre o menu pela Redação, não pelo Comercial", () => {
    // A ordem antiga vinha da lista alfabética de collections e jogava
    // "Comercial" para o topo, o que confundia quem só escreve.
    expect(gruposDe("admin")[0]).toBe("Redação");
  });

  it("colunista vê apenas o que usa", () => {
    const itens = itensDe("colunista");
    expect(itens).toContain("Matérias");
    expect(itens).toContain("Última hora");
    expect(itens).toContain("Home");
    // Nada de newsletter, comercial ou usuários.
    expect(itens).not.toContain("Assinantes");
    expect(itens).not.toContain("Usuários");
    expect(itens).not.toContain("Métricas");
  });

  it("colunista não vê Configurações, que não pode salvar", () => {
    // Beco sem saída: aparecia no menu mas o salvar era negado.
    expect(itensDe("colunista")).not.toContain("Configurações");
    expect(itensDe("editor-chefe")).toContain("Configurações");
  });

  it("comercial só enxerga o próprio setor", () => {
    expect(gruposDe("comercial")).toEqual(["Comercial"]);
  });

  it("admin enxerga todos os grupos", () => {
    expect(gruposDe("admin")).toHaveLength(NAV_SECTIONS.length);
  });

  it("sem papel, nada é exibido", () => {
    expect(gruposDe(undefined)).toEqual([]);
  });

  it("não devolve seção vazia", () => {
    for (const role of ["admin", "editor", "reporter", "colunista", "comercial"]) {
      for (const section of visibleSections(NAV_SECTIONS, role)) {
        expect(section.items.length).toBeGreaterThan(0);
      }
    }
  });
});
