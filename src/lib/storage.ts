import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CreatePromptInput, Prompt, UpdatePromptInput } from "./types";

const DATA_DIR = path.join(process.cwd(), "data", "prompts");

async function ensureDataDir() {
  await mkdir(DATA_DIR, { recursive: true });
}

function filePathFor(id: string) {
  return path.join(DATA_DIR, `${id}.json`);
}

export async function listPrompts(): Promise<Prompt[]> {
  await ensureDataDir();
  const files = await readdir(DATA_DIR);
  const prompts = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => {
        const raw = await readFile(path.join(DATA_DIR, file), "utf-8");
        return JSON.parse(raw) as Prompt;
      })
  );
  return prompts;
}

export async function getPrompt(id: string): Promise<Prompt | null> {
  await ensureDataDir();
  try {
    const raw = await readFile(filePathFor(id), "utf-8");
    return JSON.parse(raw) as Prompt;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

async function writePrompt(prompt: Prompt): Promise<void> {
  await ensureDataDir();
  await writeFile(filePathFor(prompt.id), JSON.stringify(prompt, null, 2), "utf-8");
}

export async function createPrompt(input: CreatePromptInput): Promise<Prompt> {
  const now = new Date().toISOString();
  const prompt: Prompt = {
    id: randomUUID(),
    title: input.title,
    body: input.body,
    tags: input.tags,
    folder: input.folder,
    favorite: false,
    createdAt: now,
    updatedAt: now,
    lastUsedAt: null,
    useCount: 0,
    history: [],
  };
  await writePrompt(prompt);
  return prompt;
}

export async function updatePrompt(
  id: string,
  input: UpdatePromptInput
): Promise<Prompt | null> {
  const existing = await getPrompt(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const bodyChanged = input.body !== undefined && input.body !== existing.body;

  const updated: Prompt = {
    ...existing,
    title: input.title ?? existing.title,
    body: input.body ?? existing.body,
    tags: input.tags ?? existing.tags,
    folder: input.folder !== undefined ? input.folder : existing.folder,
    favorite: input.favorite ?? existing.favorite,
    updatedAt: now,
    history: bodyChanged
      ? [...existing.history, { body: existing.body, editedAt: existing.updatedAt }]
      : existing.history,
  };

  await writePrompt(updated);
  return updated;
}

export async function recordUsage(id: string): Promise<Prompt | null> {
  const existing = await getPrompt(id);
  if (!existing) return null;

  const updated: Prompt = {
    ...existing,
    useCount: existing.useCount + 1,
    lastUsedAt: new Date().toISOString(),
  };

  await writePrompt(updated);
  return updated;
}

export async function deletePrompt(id: string): Promise<boolean> {
  await ensureDataDir();
  try {
    await unlink(filePathFor(id));
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw err;
  }
}
