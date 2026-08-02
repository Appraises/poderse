import config from "@payload-config";
import { getPayload } from "payload";
import { EDITORIAL_MANAGER_ROLES, adminHasRole } from "@/lib/access";

function relationID(value: unknown): string | number | undefined {
  if (typeof value === "object" && value) {
    return (value as { id?: string | number }).id;
  }
  if (typeof value === "string" || typeof value === "number") return value;
  return undefined;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const payload = await getPayload({ config });
  const auth = await payload.auth({ headers: request.headers });

  if (!auth.user) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const notification = await payload.findByID({
    collection: "editorial-notifications",
    id,
    depth: 0,
    overrideAccess: true,
  });

  const canRead =
    adminHasRole(auth.user, EDITORIAL_MANAGER_ROLES) ||
    String(relationID(notification.recipient)) === String(auth.user.id);

  if (!canRead) {
    return Response.json({ ok: false, error: "forbidden" }, { status: 403 });
  }

  const readAt = notification.readAt ?? new Date().toISOString();
  await payload.update({
    collection: "editorial-notifications",
    id,
    overrideAccess: true,
    data: { readAt },
  });

  return Response.json({ ok: true, readAt });
}
