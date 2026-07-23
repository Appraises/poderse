import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

// Ativa o modo rascunho do Next e redireciona para a matéria, permitindo ao
// editor ver rascunhos não publicados. Protegido por PREVIEW_SECRET.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");
  const slug = searchParams.get("slug");

  if (!process.env.PREVIEW_SECRET || secret !== process.env.PREVIEW_SECRET) {
    return new Response("Pré-visualização não autorizada.", { status: 401 });
  }
  if (!slug) {
    return new Response("Slug ausente.", { status: 400 });
  }

  const dm = await draftMode();
  dm.enable();
  redirect(`/noticia/${slug}`);
}
