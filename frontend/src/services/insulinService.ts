import type { InsulinLog, InsulinLogInput, InsulinLogResponse } from '../types/api';

const API_BASE_URL = '/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('accessToken');
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
};

export class InsulinService {

    async getInsulinLogs(): Promise<InsulinLog[]> {
        const response = await fetch(`${API_BASE_URL}/insulin-logs/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            throw new Error('Failed to fetch insulin logs');
        }
        return response.json();
    }

    async addInsulinLog(log: InsulinLogInput): Promise<InsulinLogResponse> {
        const response = await fetch(`${API_BASE_URL}/insulin-logs/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(log),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Failed to add insulin log' }));
            throw new Error(errorData.error || 'Failed to add insulin log');
        }
        return response.json();
    }

    async updateInsulinLog(id: number, log: Partial<InsulinLogInput>): Promise<InsulinLogResponse> {
        const response = await fetch(`${API_BASE_URL}/insulin-logs/${id}/`, {
        method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(log),
    });
    if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to update insulin log' }));
    throw new Error(errorData.error || 'Failed to update insulin log');
}
return response.json();
}

async deleteInsulinLog(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/insulin-logs/${id}/`, {
method: 'DELETE',
    headers: getAuthHeaders(),
});
if (!response.ok) {
    throw new Error('Failed to delete insulin log');
}
}
}

// Export a singleton instance for convenience
export const insulinService = new InsulinService();