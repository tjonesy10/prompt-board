# Prompt Board

A local clipboard manager for AI prompts. Save, tag, search, and reuse your
prompts for tools like Claude, ChatGPT, and Midjourney — all stored as plain
JSON files on your own machine, no account or cloud service required.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Data storage

Prompts are stored as one JSON file per prompt under `data/prompts/`. That
folder is gitignored (aside from a `.gitkeep` placeholder) since it's your
personal, local library — back it up or sync it however you like.

## Current features

- Save prompts with a title, tags, and an optional folder
- Full-text search plus tag/folder filters and favorites-only view
- Sort by recently added, most used, recently used, or title
- One-click copy to the system clipboard, with usage count and last-used
  tracking
- Favorite/pin prompts
- Edit history — previous versions of a prompt's body are kept and viewable
