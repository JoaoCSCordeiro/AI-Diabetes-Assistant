import { useCallback } from 'react';
import type { Definition } from '../types/api';
import { useAuth } from '../context/AuthContext';

export const useDefinitionService = () => {
  const { fetchWithAuth } = useAuth();


  const fetchDefinitions = useCallback(async (): Promise<Definition[]> => {
    const res = await fetchWithAuth('/api/definitions/');

    if (!res.ok) {
      const errorData = await res.text();
      throw new Error(`HTTP error! status: ${res.status}, message: ${errorData}`);
    }

    return res.json();
  }, [fetchWithAuth]);


  const toggleBookmarkApi = useCallback(async (id: number): Promise<{ bookmarked: boolean }> => {
    const res = await fetchWithAuth(`/api/definitions/${id}/bookmark/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {

      let errorMessage = 'Failed to toggle bookmark';
      try {
        const errorData = await res.json();
        if (errorData && errorData.message) errorMessage = errorData.message;
      } catch {
            // Ignore JSON parse errors if response is empty
      }
      throw new Error(errorMessage);
    }

    return res.json();
  }, [fetchWithAuth]);

  return { fetchDefinitions, toggleBookmarkApi };
};