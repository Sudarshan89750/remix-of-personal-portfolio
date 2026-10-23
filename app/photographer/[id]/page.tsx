import { redirect } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export default async function PhotographerRedirectPage({ params }: Props) {
  const { id } = await params;
  redirect(`/talent/${id}`);
}
