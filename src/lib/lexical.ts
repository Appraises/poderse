// Extrai o texto puro de um documento Lexical (rich text), para indexação/busca.
// Percorre recursivamente os nós coletando os campos `text`.

interface LexicalNode {
  text?: string;
  children?: LexicalNode[];
  root?: LexicalNode;
}

const DEFAULT_WORDS_PER_MINUTE = 200;
const WORD_PATTERN = /[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu;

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

export function countWords(text: string): number {
  return text.match(WORD_PATTERN)?.length ?? 0;
}

export function estimateReadingTimeMinutes(
  data: unknown,
  wordsPerMinute = DEFAULT_WORDS_PER_MINUTE
): number {
  const text = typeof data === "string" ? data : lexicalToPlainText(data);
  const words = countWords(text);
  if (words === 0) return 1;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}
