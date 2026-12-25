import api from "./axiosConfig";

const CACHE_TTL_MS = 45_000;
const cache = new Map();
const inFlight = new Map();

const getCached = (key) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
};

const fetchWithCache = async (key, fetcher, { force = false } = {}) => {
  if (!force) {
    const cached = getCached(key);
    if (cached !== null) return cached;
  }

  if (inFlight.has(key)) {
    return inFlight.get(key);
  }

  const promise = fetcher()
    .then((data) => {
      cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
      return data;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
};

export const fetchPropertiesList = (params = {}, options = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      searchParams.set(k, String(v));
    }
  });
  const query = searchParams.toString();
  const url = query ? `/api/properties?${query}` : "/api/properties";
  return fetchWithCache(url, async () => {
    const res = await api.get(url);
    return res.data;
  }, options);
};

export const fetchPropertyDetail = (id, options = {}) => {
  const key = `/api/properties/${id}`;
  return fetchWithCache(key, async () => {
    const res = await api.get(key);
    return res.data;
  }, options);
};

export const fetchSimilarProperties = (id, options = {}) => {
  const key = `/api/properties/${id}/similar`;
  return fetchWithCache(key, async () => {
    const res = await api.get(key);
    return res.data;
  }, options);
};

export const invalidatePropertyCache = () => {
  cache.clear();
};
