import { NextResponse } from "next/server";
import { deletePrompt, getPrompt, updatePrompt } from "@/lib/storage";
import type { UpdatePromptInput } from "@/lib/types";

export async function GET(_request: Request, ctx: RouteContext<"/api/prompts/[id]">) {
  const { id } = await ctx.params;
  const prompt = await getPrompt(id);
  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  return NextResponse.json(prompt);
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/prompts/[id]">) {
  const { id } = await ctx.params;
  const body = await request.json();

  const input: UpdatePromptInput = {};
  if (typeof body.title === "string") input.title = body.title;
  if (typeof body.body === "string") input.body = body.body;
  if (Array.isArray(body.tags)) {
    input.tags = body.tags.filter((t: unknown) => typeof t === "string");
  }
  if (body.folder === null || typeof body.folder === "string") {
    input.folder = body.folder === "" ? null : body.folder;
  }
  if (typeof body.favorite === "boolean") input.favorite = body.favorite;

  const prompt = await updatePrompt(id, input);
  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  return NextResponse.json(prompt);
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/prompts/[id]">) {
  const { id } = await ctx.params;
  const deleted = await deletePrompt(id);
  if (!deleted) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
