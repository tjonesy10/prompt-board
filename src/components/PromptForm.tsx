"use client";

import { useState, type FormEvent } from "react";
import type { Prompt } from "@/lib/types";

export interface PromptFormValues {
  title: string;
  body: string;
  tags: string[];
  folder: string | null;
}

interface PromptFormProps {
  initial?: Prompt;
  onSubmit: (values: PromptFormValues) => Promise<void>;
  onCancel: () => void;
}

export default function PromptForm({ initial, onSubmit, onCancel }: PromptFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [tagsInput, setTagsInput] = useState(initial?.tags.join(", ") ?? "");
  const [folder, setFolder] = useState(initial?.folder ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        body,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        folder: folder.trim() === "" ? null : folder.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-neutral-900">
        <h2 className="mb-4 text-lg font-semibold">
          {initial ? "Edit prompt" : "New prompt"}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Title
            <input
              className="rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Prompt body
            <textarea
              className="min-h-32 rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm font-mono dark:border-neutral-700"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Tags (comma separated)
            <input
              className="rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="coding, claude, brainstorming"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Folder
            <input
              className="rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              placeholder="e.g. Writing"
            />
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded px-4 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
            >
              {submitting ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
