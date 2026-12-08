import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
});

const CACHE_TTL_MS = 60 * 1000;
const responseCache = new Map();
const inflightRequests = new Map();

const buildCacheKey = (url, config = {}) => {
    if (!config.params) return url;
    const entries = Object.entries(config.params)
        .filter(([, value]) => value !== undefined && value !== null && value !== "")
        .sort(([a], [b]) => a.localeCompare(b));
    if (entries.length === 0) return url;
    const query = new URLSearchParams(entries).toString();
    return `${url}${url.includes("?") ? "&" : "?"}${query}`;
};

const isCacheableGet = (url = "") =>
    url.startsWith("/locations") ||
    url.startsWith("/tours") ||
    url.startsWith("/hotels");

api.interceptors.request.use((config) => {
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
        try {
            const token = JSON.parse(userInfo).token;
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch {
            // Ignore malformed storage
        }
    }

    const method = (config.method || "get").toLowerCase();
    if (method !== "get") {
        responseCache.clear();
        inflightRequests.clear();
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const message = error.response?.data?.message;
        const authExpired =
            status === 401 &&
            (message === "Invalid token" ||
                message === "Not authorized" ||
                message === "User not found for this token");

        if (authExpired) {
            localStorage.removeItem("userInfo");
            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);

const rawGet = api.get.bind(api);

api.peekCache = (url, config) => {
    const key = buildCacheKey(url, config);
    const entry = responseCache.get(key);
    if (entry && Date.now() - entry.timestamp < CACHE_TTL_MS) {
        return entry.response.data;
    }
    return null;
};

api.clearCache = () => {
    responseCache.clear();
    inflightRequests.clear();
};

api.get = (url, config) => {
    if (!isCacheableGet(url) || config?.bypassCache) {
        return rawGet(url, config);
    }

    const key = buildCacheKey(url, config);
    const cached = responseCache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return Promise.resolve(cached.response);
    }

    if (inflightRequests.has(key)) {
        return inflightRequests.get(key);
    }

    const requestPromise = rawGet(url, config)
        .then((response) => {
            responseCache.set(key, {
                response,
                timestamp: Date.now()
            });
            inflightRequests.delete(key);
            return response;
        })
        .catch((error) => {
            inflightRequests.delete(key);
            throw error;
        });

    inflightRequests.set(key, requestPromise);
    return requestPromise;
};

export default api;

