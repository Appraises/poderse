// Extrai o texto puro de um documento Lexical (rich text), para indexação/busca.
// Percorre recursivamente os nós coletando os campos `text`.

interface LexicalNode {
  text?: string;
  children?: LexicalNode[];
  root?: LexicalNode;
}

export function lexicalToPlainText(data: unknown): string {
  if (!data || typeof data !== "object") return "";
  const parts: string[] = [];

  const walk = (node: LexicalNode | undefined) => {
    if (!node) return;
    if (typeof node.text === "string") parts.push(node.text);
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };

  const doc = data as LexicalNode;
  walk(doc.root ?? doc);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}
