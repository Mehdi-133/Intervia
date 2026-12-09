import { useMutation } from "@tanstack/react-query";
import { login } from "./api.js";

export const useLoginMutation = (onLogin) => {
  return useMutation({
    mutationFn: login,
    onSuccess: onLogin,
  });
};
