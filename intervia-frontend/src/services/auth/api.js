import api from "../api.js";

export async function login(credentials) {
  const response = await api.post("/auth/login", credentials);
  return response.data;
}

export async function getMe(token, signal) {
  const response = await api.get("/auth/me", {
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.user;
}
