"use server";

import config from "@payload-config";
import { headers } from "next/headers";
import { getPayload } from "payload";
import {
  normalizeScrollDepth,
  recordArticleMetric,
} from "@/lib/articleMetrics";
import { incrementView } from "@/lib/content";
import { sendConfirmationEmail } from "@/lib/newsletter";
import { checkRateLimit } from "@/lib/rateLimit";
import { createToken } from "@/lib/tokens";
import { isValidEmail, normalizeEmail } from "@/lib/validation";

export interface NewsletterState {
  status: "idle" | "success" | "error";
  message: string;
}

const PUSH_SEGMENTS = ["geral", "eleicoes", "economia", "bastidores"] as const;
type PushSegment = (typeof PUSH_SEGMENTS)[number];

function isPushSegment(value: string): value is PushSegment {
  return (PUSH_SEGMENTS as readonly string[]).includes(value);
}

// Server actions são alcançáveis por POST direto, sem passar pela UI — por isso
// o limite fica aqui, no servidor, e não só no componente.
async function requestIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return h.get("x-real-ip") ?? h.get("cf-connecting-ip") ?? "desconhecido";
}

export async function subscribeNewsletter(
  _prev: NewsletterState,
  formData: FormData
): Promise<NewsletterState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const source = String(formData.get("source") ?? "site");

  if (formData.get("website")) {
    return { status: "success", message: "Cadastro confirmado. Obrigado!" };
  }

  if (!isValidEmail(email)) {
    return { status: "error", message: "Informe um e-mail válido." };
  }

  // Trava o flood da base de assinantes com endereços distintos.
  const limit = checkRateLimit(`newsletter:${await requestIp()}`, {
    limit: 5,
    windowMs: 60 * 60_000,
  });
  if (!limit.allowed) {
    return {
      status: "error",
      message: "Muitas tentativas. Tente novamente mais tarde.",
    };
  }

  try {
    const payload = await getPayload({ config });
    const confirmToken = createToken();
    const unsubscribeToken = createToken();
    const existing = await payload.find({
      collection: "subscribers",
      where: { email: { equals: email } },
      limit: 1,
    });

    const subscriber = existing.docs[0];
    if (subscriber) {
      if (subscriber.status === "active") {
        return {
          status: "success",
          message: "Você já está na nossa lista. Obrigado!",
        };
      }

      await payload.update({
        collection: "subscribers",
        id: subscriber.id,
        data: {
          status: "pending",
          source,
          confirmToken,
          unsubscribeToken: subscriber.unsubscribeToken ?? unsubscribeToken,
          unsubscribedAt: null,
        },
      });
      await sendConfirmationEmail(email, confirmToken);

      return {
        status: "success",
        message:
          "Enviamos um e-mail de confirmação. Confira sua caixa de entrada.",
      };
    }

    await payload.create({
      collection: "subscribers",
      data: {
        email,
        source,
        status: "pending",
        segments: ["geral"],
        confirmToken,
        unsubscribeToken,
      },
    });
    await sendConfirmationEmail(email, confirmToken);

    return {
      status: "success",
      message:
        "Quase lá: enviamos um e-mail para você confirmar sua inscrição.",
    };
  } catch {
    return {
      status: "error",
      message: "Não foi possível concluir o cadastro. Tente novamente.",
    };
  }
}

export interface PushSubscriptionInput {
  endpoint: string;
  p256dh: string;
  auth: string;
  segments?: string[];
}

export interface ArticleMetricActionInput {
  slug: string;
  url?: string;
  referrer?: string;
  depth?: number;
}

/** Registra o aparelho para receber notificações de últimas notícias. */
export async function subscribeToPush(
  sub: PushSubscriptionInput
): Promise<{ ok: boolean }> {
  const endpoint = String(sub?.endpoint ?? "").trim();
  const p256dh = String(sub?.p256dh ?? "").trim();
  const auth = String(sub?.auth ?? "").trim();
  const requestedSegments = Array.isArray(sub?.segments) ? sub.segments : [];
  const segments: PushSegment[] = requestedSegments.filter(isPushSegment);
  if (segments.length === 0) segments.push("geral");
  if (!endpoint.startsWith("https://") || !p256dh || !auth) {
    return { ok: false };
  }

  const limit = checkRateLimit(`push-sub:${await requestIp()}`, {
    limit: 10,
    windowMs: 60 * 60_000,
  });
  if (!limit.allowed) return { ok: false };

  try {
    const payload = await getPayload({ config });
    const h = await headers();
    const userAgent = h.get("user-agent")?.slice(0, 255) ?? undefined;

    const existing = await payload.find({
      collection: "push-subscriptions",
      where: { endpoint: { equals: endpoint } },
      limit: 1,
    });

    const current = existing.docs[0];
    if (current) {
      // Reinscrição do mesmo aparelho: renova as chaves e reativa.
      await payload.update({
        collection: "push-subscriptions",
        id: current.id,
        data: { p256dh, auth, active: true, segments, userAgent },
      });
      return { ok: true };
    }

    await payload.create({
      collection: "push-subscriptions",
      data: { endpoint, p256dh, auth, active: true, segments, userAgent },
    });
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

/** Desativa o aparelho ao revogar a permissão no navegador. */
export async function unsubscribeFromPush(
  endpoint: string
): Promise<{ ok: boolean }> {
  const clean = String(endpoint ?? "").trim();
  if (!clean) return { ok: false };

  try {
    const payload = await getPayload({ config });
    const existing = await payload.find({
      collection: "push-subscriptions",
      where: { endpoint: { equals: clean } },
      limit: 1,
    });
    const current = existing.docs[0];
    if (current) {
      await payload.update({
        collection: "push-subscriptions",
        id: current.id,
        data: { active: false },
      });
    }
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function registerArticleMetric(
  input: ArticleMetricActionInput
): Promise<void> {
  const clean = String(input?.slug ?? "").trim();
  if (!clean) return;

  // O sessionStorage do RegisterView é só conforto de UI: some no anônimo e é
  // trivial de burlar. A contagem real por IP+matéria é garantida aqui.
  const depth = normalizeScrollDepth(input.depth);
  const metricType = depth ? `scroll:${depth}` : "view";
  const limit = checkRateLimit(
    `article-metric:${await requestIp()}:${clean}:${metricType}`,
    {
      limit: 1,
      windowMs: 30 * 60_000,
    }
  );
  if (!limit.allowed) return;

  if (!depth) {
    try {
      await incrementView(clean);
    } catch {
      // Legacy view metrics must not affect article reading.
    }
  }

  try {
    const payload = await getPayload({ config });
    await recordArticleMetric(payload, {
      slug: clean,
      url: input.url,
      referrer: input.referrer,
      depth,
    });
  } catch {
    // Editorial metrics must not affect article reading.
  }
}

export async function registerView(slug: string): Promise<void> {
  await registerArticleMetric({ slug });
}
