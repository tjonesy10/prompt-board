export interface PromptVersion {
  body: string;
  editedAt: string;
}

export interface Prompt {
  id: string;
  title: string;
  body: string;
  tags: string[];
  folder: string | null;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  lastUsedAt: string | null;
  useCount: number;
  history: PromptVersion[];
}

export interface CreatePromptInput {
  title: string;
  body: string;
  tags: string[];
  folder: string | null;
}

export interface UpdatePromptInput {
  title?: string;
  body?: string;
  tags?: string[];
  folder?: string | null;
  favorite?: boolean;
}
