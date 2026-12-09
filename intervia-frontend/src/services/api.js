import axios from "axios";

import { env } from "../config/env.js";

const api = axios.create({
  baseURL: env.apiBaseUrl,
});

export default api;
