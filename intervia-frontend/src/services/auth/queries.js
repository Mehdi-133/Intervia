import { useQuery } from "@tanstack/react-query";
import { getMe } from "./api.js";

export const useGetMeQuery = (token) => {
  return useQuery({
    queryKey: ["me"],
    queryFn: ({ signal }) => getMe(token, signal),
    enabled: Boolean(token),
    retry: false,
  });
};
