"use client";

export type LLMProvider =
  | "openai"
  | "anthropic"
  | "google"
  | "openrouter"
  | "groq"
  | "huggingface"
  | "cerebras"
  | "together"
  | "mistral"
  | "deepseek"
  | "custom";

export interface SavedKeyConfig {
  provider: LLMProvider;
  model: string;
  apiKey: string;
  baseUrl?: string;
}

export const PROVIDER_DEFAULTS: Record<
  LLMProvider,
  { label: string; model: string; baseUrl?: string; freeNote?: string }
> = {
  google: {
    label: "Google Gemini",
    model: "gemini-2.0-flash",
    freeNote: "Free tier via Google AI Studio",
  },
  groq: {
    label: "Groq",
    model: "llama-3.3-70b-versatile",
    baseUrl: "https://api.groq.com/openai/v1",
    freeNote: "Fast + Free tier",
  },
  openrouter: {
    label: "OpenRouter",
    model: "meta-llama/llama-3.3-70b-instruct:free",
    baseUrl: "https://openrouter.ai/api/v1",
    freeNote: "Has :free models",
  },
  huggingface: {
    label: "Hugging Face",
    model: "meta-llama/Llama-3.2-3B-Instruct",
    baseUrl: "https://router.huggingface.co/v1",
    freeNote: "Free inference tier",
  },
  cerebras: {
    label: "Cerebras",
    model: "llama-3.3-70b",
    baseUrl: "https://api.cerebras.ai/v1",
    freeNote: "Ultra-fast free tier",
  },
  together: {
    label: "Together AI",
    model: "meta-llama/Llama-3.3-70B-Instruct-Turbo-Free",
    baseUrl: "https://api.together.xyz/v1",
    freeNote: "Free models available",
  },
  mistral: {
    label: "Mistral",
    model: "mistral-small-latest",
    baseUrl: "https://api.mistral.ai/v1",
    freeNote: "Free La Plateforme tier",
  },
  deepseek: {
    label: "DeepSeek",
    model: "deepseek-chat",
    baseUrl: "https://api.deepseek.com/v1",
  },
  anthropic: {
    label: "Anthropic Claude",
    model: "claude-3-5-haiku-latest",
  },
  openai: {
    label: "OpenAI",
    model: "gpt-4o-mini",
  },
  custom: {
    label: "Custom (OpenAI-Compatible)",
    model: "gpt-4o-mini",
    baseUrl: "",
  },
};

export function detectProviderFromKey(rawKey: string): {
  provider: LLMProvider;
  model: string;
  baseUrl?: string;
} {
  const k = rawKey.trim();
  if (k.startsWith("sk-ant-")) {
    return { provider: "anthropic", model: PROVIDER_DEFAULTS.anthropic.model };
  }
  if (k.startsWith("AIza")) {
    return { provider: "google", model: PROVIDER_DEFAULTS.google.model };
  }
  if (k.startsWith("sk-or-")) {
    return {
      provider: "openrouter",
      model: PROVIDER_DEFAULTS.openrouter.model,
      baseUrl: PROVIDER_DEFAULTS.openrouter.baseUrl,
    };
  }
  if (k.startsWith("gsk_")) {
    return {
      provider: "groq",
      model: PROVIDER_DEFAULTS.groq.model,
      baseUrl: PROVIDER_DEFAULTS.groq.baseUrl,
    };
  }
  if (k.startsWith("hf_")) {
    return {
      provider: "huggingface",
      model: PROVIDER_DEFAULTS.huggingface.model,
      baseUrl: PROVIDER_DEFAULTS.huggingface.baseUrl,
    };
  }
  if (k.startsWith("csk-")) {
    return {
      provider: "cerebras",
      model: PROVIDER_DEFAULTS.cerebras.model,
      baseUrl: PROVIDER_DEFAULTS.cerebras.baseUrl,
    };
  }
  return { provider: "openai", model: PROVIDER_DEFAULTS.openai.model };
}

const DB_NAME = "nest-vault";
const STORE_NAME = "secrets";
const KEY_ID = "aes-key";
const DATA_ID = "byok-config";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getRecord<T>(db: IDBDatabase, id: string): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function putRecord(db: IDBDatabase, id: string, value: unknown): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const req = tx.objectStore(STORE_NAME).put(value, id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function getOrCreateAesKey(db: IDBDatabase): Promise<CryptoKey> {
  const existing = await getRecord<CryptoKey>(db, KEY_ID);
  if (existing) return existing;
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
  await putRecord(db, KEY_ID, key);
  return key;
}

export async function saveEncryptedKeyConfig(config: SavedKeyConfig): Promise<void> {
  const db = await openDb();
  const key = await getOrCreateAesKey(db);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(config));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  await putRecord(db, DATA_ID, {
    iv: Array.from(iv),
    cipher: Array.from(new Uint8Array(cipher)),
  });
}

export async function loadEncryptedKeyConfig(): Promise<SavedKeyConfig | null> {
  try {
    const db = await openDb();
    const record = await getRecord<{ iv: number[]; cipher: number[] }>(db, DATA_ID);
    if (!record) return null;
    const key = await getOrCreateAesKey(db);
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: new Uint8Array(record.iv) },
      key,
      new Uint8Array(record.cipher)
    );
    return JSON.parse(new TextDecoder().decode(plain)) as SavedKeyConfig;
  } catch {
    return null;
  }
}

export async function clearEncryptedKeyConfig(): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).delete(DATA_ID);
}
