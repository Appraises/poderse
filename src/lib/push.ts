import webpush from "web-push";

// Web Push (VAPID). Só fica ativo quando as chaves estão configuradas — sem
// elas o portal funciona normalmente, apenas sem notificações.

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const SUBJECT = process.env.VAPID_SUBJECT ?? "mailto:redacao@poderse.com.br";

let configured = false;

/** Verdadeiro quando há chaves VAPID para assinar os envios. */
export function isPushConfigured(): boolean {
  return Boolean(PUBLIC_KEY && PRIVATE_KEY);
}

function ensureConfigured(): boolean {
  if (!isPushConfigured()) return false;
  if (!configured) {
    webpush.setVapidDetails(SUBJECT, PUBLIC_KEY as string, PRIVATE_KEY as string);
    configured = true;
  }
  return true;
}

export interface PushPayload {
  title: string;
  body: string;
  url: string;
  icon?: string;
}

export interface PushTarget {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export type PushResult =
  | { status: "sent" }
  | { status: "skipped"; reason: string }
  /** A inscrição não existe mais no navegador: deve ser desativada. */
  | { status: "gone" }
  | { status: "error"; message: string };

export async function sendPush(
  target: PushTarget,
  payload: PushPayload
): Promise<PushResult> {
  if (!ensureConfigured()) {
    return { status: "skipped", reason: "vapid_nao_configurado" };
  }

  try {
    await webpush.sendNotification(
      {
        endpoint: target.endpoint,
        keys: { p256dh: target.p256dh, auth: target.auth },
      },
      JSON.stringify(payload)
    );
    return { status: "sent" };
  } catch (err) {
    // 404/410 = inscrição removida pelo navegador (app desinstalado, permissão
    // revogada). Sinalizamos para desativar e parar de tentar.
    const statusCode = (err as { statusCode?: number })?.statusCode;
    if (statusCode === 404 || statusCode === 410) {
      return { status: "gone" };
    }
    return {
      status: "error",
      message: err instanceof Error ? err.message : "erro desconhecido",
    };
  }
}
