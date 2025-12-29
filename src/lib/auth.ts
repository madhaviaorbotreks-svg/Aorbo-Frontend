export const getAuthToken = (): string | null => {
  const token = localStorage.getItem('aorboToken');
  const tempToken = localStorage.getItem('tempToken');
  if (token && token !== 'null' && token !== 'undefined') {
    return token;
  }
  if (tempToken && tempToken !== 'null' && tempToken !== 'undefined') {
    return tempToken;
  }
  return null;
};
