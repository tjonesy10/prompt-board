"use client";

import { useMemo, useState } from "react";
import type { Prompt } from "@/lib/types";
import PromptCard from "./PromptCard";
import PromptForm, { type PromptFormValues } from "./PromptForm";

type SortOption = "recent" | "mostUsed" | "lastUsed" | "title";

const SORT_LABELS: Record<SortOption, string> = {
  recent: "Recently added",
  mostUsed: "Most used",
  lastUsed: "Recently used",
  title: "Title A–Z",
};

interface PromptBoardProps {
  initialPrompts: Prompt[];
}

export default function PromptBoard({ initialPrompts }: PromptBoardProps) {
  const [prompts, setPrompts] = useState<Prompt[]>(initialPrompts);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState<string>("");
  const [folderFilter, setFolderFilter] = useState<string>("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("recent");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);

  async function handleCreate(values: PromptFormValues) {
    const res = await fetch("/api/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) {
      const created = (await res.json()) as Prompt;
      setPrompts((prev) => [created, ...prev]);
      setShowCreateForm(false);
    } else {
      setError("Failed to save prompt");
    }
  }

  async function handleEditSubmit(values: PromptFormValues) {
    if (!editingPrompt) return;
    const res = await fetch(`/api/prompts/${editingPrompt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) {
      const updated = (await res.json()) as Prompt;
      setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditingPrompt(null);
    } else {
      setError("Failed to save changes");
    }
  }

  async function handleToggleFavorite(prompt: Prompt) {
    const res = await fetch(`/api/prompts/${prompt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ favorite: !prompt.favorite }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Prompt;
      setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } else {
      setError("Failed to update favorite");
    }
  }

  async function handleDelete(prompt: Prompt) {
    if (!window.confirm(`Delete "${prompt.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/prompts/${prompt.id}`, { method: "DELETE" });
    if (res.ok) {
      setPrompts((prev) => prev.filter((p) => p.id !== prompt.id));
    } else {
      setError("Failed to delete prompt");
    }
  }

  async function handleCopy(prompt: Prompt) {
    await navigator.clipboard.writeText(prompt.body);
    const res = await fetch(`/api/prompts/${prompt.id}/use`, { method: "POST" });
    if (res.ok) {
      const updated = (await res.json()) as Prompt;
      setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    }
  }

  const allTags = useMemo(() => {
    const set = new Set<string>();
    prompts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [prompts]);

  const allFolders = useMemo(() => {
    const set = new Set<string>();
    prompts.forEach((p) => p.folder && set.add(p.folder));
    return [...set].sort();
  }, [prompts]);

  const visiblePrompts = useMemo(() => {
    const query = search.trim().toLowerCase();
    let list = prompts.filter((p) => {
      if (favoritesOnly && !p.favorite) return false;
      if (tagFilter && !p.tags.includes(tagFilter)) return false;
      if (folderFilter && p.folder !== folderFilter) return false;
      if (query) {
        const haystack = `${p.title} ${p.body} ${p.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case "mostUsed":
          return b.useCount - a.useCount;
        case "lastUsed":
          return (b.lastUsedAt ?? "").localeCompare(a.lastUsedAt ?? "");
        case "title":
          return a.title.localeCompare(b.title);
        case "recent":
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });

    return list;
  }, [prompts, search, tagFilter, folderFilter, favoritesOnly, sortBy]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Prompt Board</h1>
        <button
          type="button"
          onClick={() => setShowCreateForm(true)}
          className="rounded bg-neutral-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-neutral-900"
        >
          + New prompt
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap">
        <input
          type="search"
          placeholder="Search prompts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
        />
        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className="rounded border border-neutral-300 bg-transparent px-2 py-2 text-sm dark:border-neutral-700"
        >
          <option value="">All tags</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>
              #{tag}
            </option>
          ))}
        </select>
        <select
          value={folderFilter}
          onChange={(e) => setFolderFilter(e.target.value)}
          className="rounded border border-neutral-300 bg-transparent px-2 py-2 text-sm dark:border-neutral-700"
        >
          <option value="">All folders</option>
          {allFolders.map((folder) => (
            <option key={folder} value={folder}>
              {folder}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="rounded border border-neutral-300 bg-transparent px-2 py-2 text-sm dark:border-neutral-700"
        >
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(e) => setFavoritesOnly(e.target.checked)}
          />
          Favorites only
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {visiblePrompts.length === 0 && (
        <p className="text-sm text-neutral-500">
          {prompts.length === 0
            ? "No prompts yet. Create your first one!"
            : "No prompts match your filters."}
        </p>
      )}

      <div className="flex flex-col gap-3">
        {visiblePrompts.map((prompt) => (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
            onCopy={handleCopy}
            onToggleFavorite={handleToggleFavorite}
            onEdit={setEditingPrompt}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {showCreateForm && (
        <PromptForm onSubmit={handleCreate} onCancel={() => setShowCreateForm(false)} />
      )}
      {editingPrompt && (
        <PromptForm
          initial={editingPrompt}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditingPrompt(null)}
        />
      )}
    </div>
  );
}
