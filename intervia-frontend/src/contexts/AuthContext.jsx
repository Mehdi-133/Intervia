import { createContext, useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetMeQuery } from "../services/auth/queries.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  const queryClient = useQueryClient();
  const meQuery = useGetMeQuery(token);
  const sessionRejected = meQuery.error?.response?.status === 401;
  const user = token && !sessionRejected ? meQuery.data ?? null : null;

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    // Cancel pending requests and remove cached data from the previous session.
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    if (token && sessionRejected) {
      logout();
    }
  }, [token, sessionRejected, logout]);

  function onLogin(data) {
    queryClient.cancelQueries({ queryKey: ["me"] });
    localStorage.setItem("token", data.token);
    queryClient.setQueryData(["me"], data.user);
    setToken(data.token);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        onLogin,
        logout,
        isAuthenticated: Boolean(user),
        sessionError: token && !sessionRejected ? meQuery.error : null,
        retrySession: meQuery.refetch,
        isCheckingSession: Boolean(token) && meQuery.isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
