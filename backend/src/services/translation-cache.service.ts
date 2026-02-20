type TranslationCache = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, ttlMs: number) => Promise<void>;
};

type CacheEntry = {
  value: string;
  expiresAt: number;
};

const memoryStore = new Map<string, CacheEntry>();

const memoryCache: TranslationCache = {
  async get(key) {
    const entry = memoryStore.get(key);
    if (!entry) return null;

    if (entry.expiresAt <= Date.now()) {
      memoryStore.delete(key);
      return null;
    }

    return entry.value;
  },
  async set(key, value, ttlMs) {
    memoryStore.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  },
};

let providerPromise: Promise<TranslationCache> | null = null;

const initRedisCache = async (): Promise<TranslationCache | null> => {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) return null;

  try {
    // Use a computed specifier so this remains optional at runtime.
    const moduleName = ["re", "dis"].join("");
    const redisModule = (await import(moduleName)) as {
      createClient: (options: { url: string }) => {
        connect: () => Promise<void>;
        get: (key: string) => Promise<string | null>;
        set: (
          key: string,
          value: string,
          options: { PX: number },
        ) => Promise<unknown>;
      };
    };

    const client = redisModule.createClient({ url: redisUrl });
    await client.connect();

    return {
      async get(key) {
        return client.get(key);
      },
      async set(key, value, ttlMs) {
        await client.set(key, value, { PX: ttlMs });
      },
    };
  } catch (error) {
    console.warn(
      "Redis cache init failed; falling back to in-memory translation cache.",
      error,
    );
    return null;
  }
};

export const getTranslationCache = async (): Promise<TranslationCache> => {
  if (!providerPromise) {
    providerPromise = (async () => {
      const provider = (process.env.TRANSLATION_CACHE_PROVIDER || "memory")
        .trim()
        .toLowerCase();

      if (provider === "redis") {
        const redisCache = await initRedisCache();
        if (redisCache) return redisCache;
      }

      return memoryCache;
    })();
  }

  return providerPromise;
};

export const buildTranslationCacheKey = (
  source: string,
  target: string,
  text: string,
): string => {
  const encoded = Buffer.from(text).toString("base64url");
  return `translate:${source}:${target}:${encoded}`;
};
