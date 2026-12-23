"use client";

import { useMutation } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/src/constants";
import { mutator } from "@/src/lib";
import type {
  ApiResponse,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
} from "@/src/types";

export function useForgotPassword() {
  return useMutation<
    ApiResponse<ForgotPasswordResponse>,
    Error,
    ForgotPasswordPayload
  >({
    mutationFn: (payload) =>
      mutator<ForgotPasswordPayload, ForgotPasswordResponse>(
        API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        payload,
      ),
  });
}
