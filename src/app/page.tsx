import PromptBoard from "@/components/PromptBoard";
import { listPrompts } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function Home() {
  const initialPrompts = await listPrompts();
  return <PromptBoard initialPrompts={initialPrompts} />;
}
