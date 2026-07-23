import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

// Encerra o modo rascunho e volta para a home (ou para a matéria informada).
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  const dm = await draftMode();
  dm.disable();
  redirect(slug ? `/noticia/${slug}` : "/");
}
