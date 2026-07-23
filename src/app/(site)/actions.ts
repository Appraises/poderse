"use server";

import config from "@payload-config";
import { getPayload } from "payload";
import { incrementView } from "@/lib/content";
import { sendConfirmationEmail } from "@/lib/newsletter";
import { createToken } from "@/lib/tokens";
import { isValidEmail, normalizeEmail } from "@/lib/validation";

export interface NewsletterState {
  status: "idle" | "success" | "error";
  message: string;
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

export async function registerView(slug: string): Promise<void> {
  const clean = String(slug ?? "").trim();
  if (!clean) return;
  try {
    await incrementView(clean);
  } catch {
    // View metrics must not affect article reading.
  }
}
