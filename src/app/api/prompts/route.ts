import { NextResponse } from "next/server";
import { createPrompt, listPrompts } from "@/lib/storage";
import type { CreatePromptInput } from "@/lib/types";

export async function GET() {
  const prompts = await listPrompts();
  return NextResponse.json(prompts);
}

export async function POST(request: Request) {
  const body = await request.json();

  if (typeof body.title !== "string" || body.title.trim() === "") {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (typeof body.body !== "string" || body.body.trim() === "") {
    return NextResponse.json({ error: "Prompt body is required" }, { status: 400 });
  }

  const input: CreatePromptInput = {
    title: body.title,
    body: body.body,
    tags: Array.isArray(body.tags) ? body.tags.filter((t: unknown) => typeof t === "string") : [],
    folder: typeof body.folder === "string" && body.folder.trim() !== "" ? body.folder : null,
  };

  const prompt = await createPrompt(input);
  return NextResponse.json(prompt, { status: 201 });
}
