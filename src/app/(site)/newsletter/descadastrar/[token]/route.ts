import config from "@payload-config";
import { getPayload } from "payload";
import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ token: string }>;
}

async function unsubscribeToken(token: string): Promise<"ok" | "invalid"> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "subscribers",
    where: { unsubscribeToken: { equals: token } },
    limit: 1,
  });
  const subscriber = result.docs[0];
  if (!subscriber) return "invalid";

  await payload.update({
    collection: "subscribers",
    id: subscriber.id,
    data: {
      status: "unsubscribed",
      unsubscribedAt: new Date().toISOString(),
    },
  });

  return "ok";
}

export async function GET(_request: Request, { params }: Props) {
  const { token } = await params;
  const status = await unsubscribeToken(token);
  redirect(`/newsletter/descadastrado?status=${status}`);
}

export async function POST(_request: Request, { params }: Props) {
  const { token } = await params;
  const status = await unsubscribeToken(token);

  return Response.json(
    { ok: status === "ok" },
    { status: status === "ok" ? 200 : 404 }
  );
}
