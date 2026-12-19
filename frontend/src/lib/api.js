const BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const TOKEN_KEY = "inventra_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

const request = async (path, options = {}) => {
  const { method = "GET", body, authenticated = true, signal } = options;
  const headers = { "Content-Type": "application/json" };
  const token = getToken();

  if (authenticated && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
    throw new Error("Cannot reach the server. Check your connection and try again.", { cause: error });
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && authenticated) {
      setToken(null);
    }
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
};

export const api = {
  health: (options) => request("/health", { authenticated: false, ...options }),
  login: (credentials) => request("/auth/login", { method: "POST", body: credentials, authenticated: false }),
  register: (details) => request("/auth/register", { method: "POST", body: details, authenticated: false }),
  me: (options) => request("/auth/me", options),
  listItems: (search = "", options) =>
    request(`/items${search ? `?search=${encodeURIComponent(search)}` : ""}`, options),
  createItem: (item) => request("/items", { method: "POST", body: item }),
  updateItem: (id, changes) => request(`/items/${id}`, { method: "PATCH", body: changes }),
  updateStock: (id, changes) => request(`/items/${id}/stock`, { method: "PATCH", body: changes }),
  deleteItem: (id) => request(`/items/${id}`, { method: "DELETE" }),
};
