"use client";

import { useEffect, useState } from "react";
import { subscribeToPush, unsubscribeFromPush } from "@/app/(site)/actions";

// Opt-in de notificações. Deliberadamente discreto e só após clique explícito:
// pedir permissão automaticamente ao abrir a página faz o navegador bloquear o
// domínio e o leitor recusar por reflexo.

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

// A chave VAPID viaja em base64url e precisa virar bytes. O ArrayBuffer é
// declarado explicitamente porque `Uint8Array<ArrayBufferLike>` abrange
// SharedArrayBuffer, que não é aceito como BufferSource pela Push API.
function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

type State = "carregando" | "indisponivel" | "inscrito" | "disponivel" | "negado";
const SEGMENTS = [
  { label: "Geral", value: "geral" },
  { label: "Eleições", value: "eleicoes" },
  { label: "Economia", value: "economia" },
  { label: "Bastidores", value: "bastidores" },
];

/**
 * Registra o service worker e descobre em que estado o aparelho está.
 * Retorna o estado em vez de gravá-lo: assim o setState acontece no callback
 * do efeito, e não no corpo dele.
 */
async function detectState(): Promise<State> {
  if (
    !PUBLIC_KEY ||
    typeof window === "undefined" ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    return "indisponivel";
  }
  if (Notification.permission === "denied") return "negado";

  try {
    const reg = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      updateViaCache: "none",
    });
    const sub = await reg.pushManager.getSubscription();
    return sub ? "inscrito" : "disponivel";
  } catch {
    return "indisponivel";
  }
}

export default function PushOptIn() {
  const [state, setState] = useState<State>("carregando");
  const [pending, setPending] = useState(false);
  const [segments, setSegments] = useState<string[]>(["geral"]);

  useEffect(() => {
    let cancelled = false;
    detectState().then((next) => {
      if (!cancelled) setState(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function inscrever() {
    setPending(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "negado" : "disponivel");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(PUBLIC_KEY as string),
      });
      const json = sub.toJSON() as {
        endpoint?: string;
        keys?: { p256dh?: string; auth?: string };
      };
      const res = await subscribeToPush({
        endpoint: json.endpoint ?? "",
        p256dh: json.keys?.p256dh ?? "",
        auth: json.keys?.auth ?? "",
        segments,
      });
      if (res.ok) setState("inscrito");
      else await sub.unsubscribe();
    } catch {
      setState("disponivel");
    } finally {
      setPending(false);
    }
  }

  async function cancelar() {
    setPending(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await unsubscribeFromPush(sub.endpoint);
        await sub.unsubscribe();
      }
      setState("disponivel");
    } catch {
      // mantém o estado atual
    } finally {
      setPending(false);
    }
  }

  if (state === "carregando" || state === "indisponivel") return null;

  return (
    <section className="border border-rule border-t-4 border-t-navy p-5">
      <h2 className="font-serif font-black text-xl leading-snug">
        Receba as últimas no seu celular
      </h2>
      <p className="mt-2 text-sm text-muted leading-relaxed">
        Avisamos quando sair notícia importante da política sergipana. Sem spam,
        e você desliga quando quiser.
      </p>

      {state === "negado" && (
        <p className="mt-4 border border-rule bg-neutral-50 px-3 py-2 text-xs text-muted">
          As notificações estão bloqueadas para este site nas configurações do
          seu navegador. Libere-as por lá para voltar a receber.
        </p>
      )}

      {state === "disponivel" && (
        <>
          <div className="mt-4 grid gap-2">
            {SEGMENTS.map((segment) => (
              <label
                key={segment.value}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted"
              >
                <input
                  type="checkbox"
                  checked={segments.includes(segment.value)}
                  onChange={(event) => {
                    setSegments((current) => {
                      if (event.target.checked) {
                        return [...new Set([...current, segment.value])];
                      }
                      const next = current.filter((value) => value !== segment.value);
                      return next.length > 0 ? next : ["geral"];
                    });
                  }}
                />
                {segment.label}
              </label>
            ))}
          </div>
          <button
            onClick={inscrever}
            disabled={pending}
            className="mt-4 w-full bg-navy hover:bg-royal text-white text-sm font-bold uppercase tracking-wide px-4 py-2 transition-colors disabled:opacity-60"
          >
            {pending ? "Ativando…" : "Ativar notificações"}
          </button>
        </>
      )}

      {state === "inscrito" && (
        <div className="mt-4">
          <p className="border border-emerald-600 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            Notificações ativadas neste aparelho.
          </p>
          <button
            onClick={cancelar}
            disabled={pending}
            className="mt-2 text-xs font-bold uppercase tracking-wide text-muted underline hover:text-brand disabled:opacity-60"
          >
            {pending ? "Desativando…" : "Desativar"}
          </button>
        </div>
      )}
    </section>
  );
}
