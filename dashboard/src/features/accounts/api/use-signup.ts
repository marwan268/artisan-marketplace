import { useMutation } from "@tanstack/react-query";

import { signup } from "@/services/api/auth";

export const useSignup = () =>
  useMutation({
    mutationFn: signup,
  });
