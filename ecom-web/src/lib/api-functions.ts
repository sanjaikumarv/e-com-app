import type { AxiosRequestConfig } from "axios";
import type { ApiResponse } from "@/src/types";
import { axiosInstance } from "./axios-client";

export async function fetcher<TResponse>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<TResponse>> {
  const response = await axiosInstance.get<ApiResponse<TResponse>>(url, config);
  return response.data;
}

export async function mutator<TPayload, TResponse>(
  url: string,
  payload?: TPayload,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<TResponse>> {
  const response = await axiosInstance.post<ApiResponse<TResponse>>(
    url,
    payload,
    config,
  );
  return response.data;
}

export async function updater<TPayload, TResponse>(
  url: string,
  payload?: TPayload,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<TResponse>> {
  const response = await axiosInstance.patch<ApiResponse<TResponse>>(
    url,
    payload,
    config,
  );
  return response.data;
}

export async function deleter<TResponse>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<TResponse>> {
  const response = await axiosInstance.delete<ApiResponse<TResponse>>(
    url,
    config,
  );
  return response.data;
}
