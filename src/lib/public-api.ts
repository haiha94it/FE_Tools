import axios from "axios";
import { getApiBaseUrl } from "@/config/env";
import { normalizeApiResponse } from "@/lib/api-response";

/** Axios không gắn JWT — dùng storefront công khai (client dùng relative `/api/...`, SSR dùng INTERNAL_API_URL) */
const publicApi = axios.create({
  timeout: 30_000,
  headers: { "Content-Type": "application/json" },
});

publicApi.interceptors.request.use((config) => {
  if (!config.baseURL) {
    config.baseURL = getApiBaseUrl();
  }
  return config;
});

publicApi.interceptors.response.use((response) => normalizeApiResponse(response));

export default publicApi;
