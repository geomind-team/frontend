import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, toData } from "@/shared/api/client";
import { meKey } from "@/shared/api/me";
import { session } from "@/shared/api/session";
import type { Credentials } from "@/shared/api/types";

/** Mutation that signs in, keeps the token pair and seeds the signed-in user in the cache. */
export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Credentials) =>
      toData(await api.POST("/identity/authn/login", { body: input })),
    onSuccess: (response) => {
      queryClient.clear();
      window.sessionStorage.removeItem("geomind.model-later");
      session.set({ accessToken: response.access_token, refreshToken: response.refresh_token });
      queryClient.setQueryData(meKey, response.user);
    },
  });
}

type SignUp = { name: string; email: string; password: string };

/** Mutation that creates a member account and signs it in. */
export function useSignUp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SignUp) =>
      toData(await api.POST("/identity/authn/signup", { body: input })),
    onSuccess: (response) => {
      queryClient.clear();
      window.sessionStorage.removeItem("geomind.model-later");
      session.set({ accessToken: response.access_token, refreshToken: response.refresh_token });
      queryClient.setQueryData(meKey, response.user);
    },
  });
}
