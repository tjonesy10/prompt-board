import { NextResponse } from "next/server";
import { recordUsage } from "@/lib/storage";

export async function POST(_request: Request, ctx: RouteContext<"/api/prompts/[id]/use">) {
  const { id } = await ctx.params;
  const prompt = await recordUsage(id);
  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  return NextResponse.json(prompt);
}
