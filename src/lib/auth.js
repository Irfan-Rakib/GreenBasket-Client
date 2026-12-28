export const setToken = (token) => {
  if (typeof document === "undefined" || !token) return;
  document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=lax`;
};

export const getToken = () => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
};

export const clearToken = () => {
  if (typeof document === "undefined") return;
  document.cookie = "token=; path=/; max-age=0; samesite=lax";
};
