const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:3000";
const TOKEN_KEY = "ledger_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const error = new Error(data?.message || "Request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  register: (body) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),

  logout: () => request("/api/auth/logout", { method: "POST" }),

  createAccount: (body) =>
    request("/api/accounts", { method: "POST", body: JSON.stringify(body) }),

  getAccounts: () => request("/api/accounts"),

  getBalance: (accountId) => request(`/api/accounts/balance/${accountId}`),

  getLedgerEntries: () => request("/api/ledger"),

  createTransaction: (body) =>
    request("/api/transaction", { method: "POST", body: JSON.stringify(body) }),
};

/** Backend returns 0 or [{ balance: number }] */
export function parseBalance(raw) {
  if (typeof raw === "number") return raw;
  if (Array.isArray(raw) && raw[0]?.balance != null) return raw[0].balance;
  if (raw?.balance != null) return raw.balance;
  return 0;
}
