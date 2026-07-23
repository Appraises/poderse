import config from "@payload-config";
import { getPayload } from "payload";
import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ token: string }>;
}

export async function GET(_request: Request, { params }: Props) {
  const { token } = await params;
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "subscribers",
    where: { confirmToken: { equals: token } },
    limit: 1,
  });
  const subscriber = result.docs[0];
  if (!subscriber) redirect("/newsletter/confirmado?status=invalid");

  await payload.update({
    collection: "subscribers",
    id: subscriber.id,
    data: {
      status: "active",
      confirmedAt: new Date().toISOString(),
      confirmToken: null,
    },
  });

  redirect("/newsletter/confirmado?status=ok");
}
