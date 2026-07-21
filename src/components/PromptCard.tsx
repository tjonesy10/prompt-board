"use client";

import { useState } from "react";
import type { Prompt } from "@/lib/types";

interface PromptCardProps {
  prompt: Prompt;
  onCopy: (prompt: Prompt) => void;
  onToggleFavorite: (prompt: Prompt) => void;
  onEdit: (prompt: Prompt) => void;
  onDelete: (prompt: Prompt) => void;
}

function formatDate(iso: string | null) {
  if (!iso) return "never";
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function PromptCard({
  prompt,
  onCopy,
  onToggleFavorite,
  onEdit,
  onDelete,
}: PromptCardProps) {
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    onCopy(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col">
          <h3 className="font-semibold">{prompt.title}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-1 text-xs text-neutral-500">
            {prompt.folder && (
              <span className="rounded bg-neutral-100 px-2 py-0.5 dark:bg-neutral-800">
                {prompt.folder}
              </span>
            )}
            {prompt.tags.map((tag) => (
              <span
                key={tag}
                className="rounded bg-neutral-100 px-2 py-0.5 dark:bg-neutral-800"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToggleFavorite(prompt)}
          aria-label={prompt.favorite ? "Unfavorite" : "Favorite"}
          className="text-xl leading-none"
        >
          {prompt.favorite ? "★" : "☆"}
        </button>
      </div>

      <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded bg-neutral-50 p-3 text-sm dark:bg-neutral-900/60">
        {prompt.body}
      </pre>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
        <span>
          Used {prompt.useCount}× · last used {formatDate(prompt.lastUsedAt)}
        </span>
        {prompt.history.length > 0 && (
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="underline underline-offset-2"
          >
            {showHistory ? "Hide" : "Show"} history ({prompt.history.length})
          </button>
        )}
      </div>

      {showHistory && (
        <div className="flex flex-col gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
          {[...prompt.history].reverse().map((version, i) => (
            <div key={i} className="text-xs">
              <div className="mb-1 text-neutral-500">
                Edited {formatDate(version.editedAt)}
              </div>
              <pre className="max-h-24 overflow-y-auto whitespace-pre-wrap rounded bg-neutral-50 p-2 dark:bg-neutral-900/60">
                {version.body}
              </pre>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end gap-2 text-sm">
        <button
          type="button"
          onClick={handleCopy}
          className="rounded bg-neutral-900 px-3 py-1.5 text-white dark:bg-white dark:text-neutral-900"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          type="button"
          onClick={() => onEdit(prompt)}
          className="rounded border border-neutral-300 px-3 py-1.5 dark:border-neutral-700"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(prompt)}
          className="rounded border border-neutral-300 px-3 py-1.5 text-red-600 dark:border-neutral-700"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
