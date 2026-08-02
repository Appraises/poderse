/**
 * Insere uma inscrição push de teste com endpoint inválido de propósito.
 *
 * Serve para exercitar o laço de envio de /push/enviar sem depender de um
 * navegador real (que exige HTTPS): o provedor responde "não existe" e o
 * pipeline deve desativar a inscrição sozinho.
 *
 * Uso: npx tsx --env-file=.env scripts/push-smoke.ts [limpar]
 */
import config from "@payload-config";
import { getPayload } from "payload";

const ENDPOINT_FALSO =
  "https://fcm.googleapis.com/fcm/send/ENDPOINT-DE-TESTE-PODERSE";

async function run() {
  const payload = await getPayload({ config });
  const limpar = process.argv[2] === "limpar";

  const existentes = await payload.find({
    collection: "push-subscriptions",
    where: { endpoint: { equals: ENDPOINT_FALSO } },
    limit: 1,
  });

  if (limpar) {
    for (const doc of existentes.docs) {
      await payload.delete({ collection: "push-subscriptions", id: doc.id });
    }
    console.log(`removidas: ${existentes.docs.length}`);
    process.exit(0);
  }

  if (existentes.docs[0]) {
    const doc = existentes.docs[0];
    console.log(`ja existe id=${doc.id} active=${doc.active}`);
    process.exit(0);
  }

  const criada = await payload.create({
    collection: "push-subscriptions",
    data: {
      endpoint: ENDPOINT_FALSO,
      // Chave pública válida em formato, mas de um aparelho que não existe.
      p256dh:
        "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM",
      auth: "tBHItJI5svbpez7KI4CCXg",
      active: true,
    },
  });
  console.log(`criada id=${criada.id}`);
  process.exit(0);
}

run().catch((err) => {
  console.error("falhou:", err);
  process.exit(1);
});
