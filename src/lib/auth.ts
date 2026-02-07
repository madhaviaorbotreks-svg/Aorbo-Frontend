export const getAuthToken = (): string | null => {
  const tokenKey = process.env.VITE_TOKENKEY || "aorboToken";
  const token = localStorage.getItem(tokenKey);
  if (token && token !== 'null' && token !== 'undefined') {
    return token;
  }
  return null;
};
