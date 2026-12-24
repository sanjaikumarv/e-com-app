export const AUTH_API_BASE_URL =
  process.env.NEXT_PUBLIC_AUTH_SERVICE_URL ?? "/api";
export const API_BASE_URL = AUTH_API_BASE_URL;
export const PRODUCT_API_BASE_URL =
  process.env.NEXT_PUBLIC_PRODUCT_SERVICE_URL ?? "/api";
export const LOGIN_LOCAL_STORAGE_KEY =
  process.env.NEXT_PUBLIC_LOGIN_LOCAL_STORAGE_KEY ?? "ecom-login";
export const NODE_ENV = process.env.NEXT_PUBLIC_NODE_ENV ?? "development";
