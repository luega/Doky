import type { components } from "./api-types";

export type Health = components["schemas"]["Health"];

const DEVICE_TOKEN_KEY = "doky.deviceToken";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const token = localStorage.getItem(DEVICE_TOKEN_KEY);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(path, { ...init, headers });
  if (!response.ok) throw new Error(`${init?.method ?? "GET"} ${path} failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export const getHealth = () => request<Health>("/api/health");
