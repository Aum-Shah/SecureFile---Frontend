import { useState, useCallback } from 'react';

const STORAGE_KEY = 'securefile_api_url';
const DEFAULT_URL = 'http://localhost:8000';

export function useApiConfig() {
  const [apiUrl, setApiUrlState] = useState(
    () => localStorage.getItem(STORAGE_KEY) || DEFAULT_URL
  );

  const setApiUrl = useCallback((url) => {
    const trimmed = url.trim().replace(/\/$/, ''); // strip trailing slash
    localStorage.setItem(STORAGE_KEY, trimmed);
    setApiUrlState(trimmed);
  }, []);

  const resetApiUrl = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setApiUrlState(DEFAULT_URL);
  }, []);

  return { apiUrl, setApiUrl, resetApiUrl, DEFAULT_URL };
}
