export const getAuthToken = (): string | null => {
  const tokenKey = import.meta.env.VITE_TOKENKEY;
  const token = localStorage.getItem(tokenKey);
  const tempToken = localStorage.getItem('tempToken');
  if (token && token !== 'null' && token !== 'undefined') {
    return token;
  }
  if (tempToken && tempToken !== 'null' && tempToken !== 'undefined') {
    return tempToken;
  }
  return null;
};
