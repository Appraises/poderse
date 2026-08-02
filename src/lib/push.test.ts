import { beforeEach, describe, expect, it, vi } from "vitest";

// web-push é mockado para exercitar a classificação de resultado sem rede.
const sendNotification = vi.fn();
vi.mock("web-push", () => ({
  default: {
    setVapidDetails: vi.fn(),
    sendNotification: (...args: unknown[]) => sendNotification(...args),
  },
}));

const target = {
  endpoint: "https://fcm.googleapis.com/fcm/send/abc",
  p256dh: "chave-publica",
  auth: "segredo",
};
const payload = { title: "PoderSE", body: "Nova matéria", url: "/noticia/x" };

async function loadPush() {
  vi.resetModules();
  return import("./push");
}

beforeEach(() => {
  sendNotification.mockReset();
  vi.unstubAllEnvs();
});

describe("sem chaves VAPID", () => {
  it("não envia e informa que não está configurado", async () => {
    vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", "");
    vi.stubEnv("VAPID_PRIVATE_KEY", "");
    const { isPushConfigured, sendPush } = await loadPush();

    expect(isPushConfigured()).toBe(false);
    const result = await sendPush(target, payload);
    expect(result).toEqual({ status: "skipped", reason: "vapid_nao_configurado" });
    expect(sendNotification).not.toHaveBeenCalled();
  });
});

describe("com chaves VAPID", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", "chave-publica-fake");
    vi.stubEnv("VAPID_PRIVATE_KEY", "chave-privada-fake");
  });

  it("envia o payload serializado", async () => {
    sendNotification.mockResolvedValue(undefined);
    const { sendPush } = await loadPush();

    expect(await sendPush(target, payload)).toEqual({ status: "sent" });
    const [sub, body] = sendNotification.mock.calls[0];
    expect(sub).toEqual({
      endpoint: target.endpoint,
      keys: { p256dh: target.p256dh, auth: target.auth },
    });
    expect(JSON.parse(body as string)).toEqual(payload);
  });

  // 404/410 significam que o navegador descartou a inscrição: precisamos
  // desativá-la, senão o portal tenta para sempre um aparelho que não existe.
  it.each([404, 410])(
    "classifica status %i como inscrição removida",
    async (statusCode) => {
      sendNotification.mockRejectedValue({ statusCode });
      const { sendPush } = await loadPush();
      expect(await sendPush(target, payload)).toEqual({ status: "gone" });
    }
  );

  it("trata erro transitório como falha, sem descadastrar", async () => {
    sendNotification.mockRejectedValue(
      Object.assign(new Error("indisponível"), { statusCode: 503 })
    );
    const { sendPush } = await loadPush();

    const result = await sendPush(target, payload);
    expect(result.status).toBe("error");
    // Não pode virar "gone": um 503 é temporário e o leitor continua inscrito.
    expect(result).not.toEqual({ status: "gone" });
  });

  it("não quebra com erro sem statusCode", async () => {
    sendNotification.mockRejectedValue(new Error("falha de rede"));
    const { sendPush } = await loadPush();
    expect(await sendPush(target, payload)).toEqual({
      status: "error",
      message: "falha de rede",
    });
  });
});
