export const setToken = (token) => {
  if (typeof document === "undefined") return;
  document.cookie = `token=${token}; path=/; max-age=604800; SameSite=Lax`;
};

export const clearToken = () => {
  if (typeof document === "undefined") return;
  document.cookie = "token=; path=/; max-age=0";
};

export const getToken = () => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )token=([^;]*)/);
  return match ? match[1] : null;
};
