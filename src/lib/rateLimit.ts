// Rate limiting por janela deslizante, em memória.
//
// Primeira linha de defesa dos endpoints públicos que alimentam métricas
// (audiência e publicidade) e do cadastro de newsletter. Sem isso, qualquer um
// infla impressões/cliques/views com um laço de requisições — e essas métricas
// são o que o portal vende.
//
// Limitação conhecida: o estado vive no processo. Com múltiplas instâncias o
// limite passa a valer por instância. Para escala horizontal, trocar o Store
// por Redis mantendo a mesma interface.

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Momento (epoch ms) em que a janela atual expira. */
  resetAt: number;
}

export interface RateLimitOptions {
  /** Quantas requisições são permitidas na janela. */
  limit: number;
  /** Tamanho da janela em milissegundos. */
  windowMs: number;
}

type Bucket = { hits: number[]; };

const buckets = new Map<string, Bucket>();

// Evita crescimento ilimitado do Map quando muitas chaves distintas aparecem.
const MAX_KEYS = 10_000;

function pruneIfNeeded(now: number, windowMs: number) {
  if (buckets.size <= MAX_KEYS) return;
  for (const [key, bucket] of buckets) {
    const fresh = bucket.hits.filter((t) => now - t < windowMs);
    if (fresh.length === 0) buckets.delete(key);
    else bucket.hits = fresh;
  }
}

/**
 * Registra uma tentativa e informa se ela deve ser aceita.
 * Núcleo puro o suficiente para ser testado: aceita `now` injetável.
 */
export function checkRateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions,
  now: number = Date.now()
): RateLimitResult {
  const bucket = buckets.get(key) ?? { hits: [] };
  // Descarta o que já saiu da janela.
  const hits = bucket.hits.filter((t) => now - t < windowMs);

  if (hits.length >= limit) {
    const oldest = hits[0] ?? now;
    bucket.hits = hits;
    buckets.set(key, bucket);
    return { allowed: false, remaining: 0, resetAt: oldest + windowMs };
  }

  hits.push(now);
  bucket.hits = hits;
  buckets.set(key, bucket);
  pruneIfNeeded(now, windowMs);

  return {
    allowed: true,
    remaining: limit - hits.length,
    resetAt: (hits[0] ?? now) + windowMs,
  };
}

/** Zera o estado — usado em testes. */
export function resetRateLimits(): void {
  buckets.clear();
}

/**
 * IP do cliente a partir dos cabeçalhos de proxy. Em produção atrás de
 * Vercel/Cloudflare, `x-forwarded-for` traz a cadeia; o primeiro é o cliente.
 */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "desconhecido"
  );
}

/**
 * Confere se a requisição partiu do próprio site. Bloqueia scripts de terceiros
 * apontando para nossos endpoints de métrica a partir de outra origem.
 * Ausência de Origin/Referer é tolerada (navegação direta, curl legítimo do
 * mesmo host não envia Origin em GET).
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const candidate = origin ?? referer;
  if (!candidate) return true;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    const candidateHost = new URL(candidate).host;
    const requestHost = new URL(request.url).host;
    if (candidateHost === requestHost) return true;
    if (siteUrl && candidateHost === new URL(siteUrl).host) return true;
    return false;
  } catch {
    return false;
  }
}

/** Resposta padrão de limite excedido, com Retry-After. */
export function tooManyRequests(result: RateLimitResult): Response {
  const retryAfter = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
  return Response.json(
    { ok: false, error: "rate_limited" },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}
