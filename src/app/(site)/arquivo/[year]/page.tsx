import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ year: string }>;
}

export default async function ArquivoAnoPage({ params }: Props) {
  const { year } = await params;
  redirect(`/arquivo?ano=${year}`);
}
