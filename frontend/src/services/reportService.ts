import { GenerateReportRequest, Report } from '../types/report';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export class ReportsService {
  constructor(
    private fetchWithAuth: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
  ) {}

  async getReports(): Promise<Report[]> {
    const response = await this.fetchWithAuth(`${API_BASE}/reports/`);
    if (!response.ok) throw new Error('Failed to fetch reports');
    return response.json();
  }

  async getReport(id: number): Promise<Report> {
    const response = await this.fetchWithAuth(`${API_BASE}/reports/${id}/`);
    if (!response.ok) throw new Error('Failed to fetch report');
    return response.json();
  }

  async generateReport(data: GenerateReportRequest): Promise<Report> {
    const response = await this.fetchWithAuth(`${API_BASE}/reports/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.detail || 'Failed to generate report');
    }
    return response.json();
  }

  async sendEmail(id: number, email?: string): Promise<void> {
    const response = await this.fetchWithAuth(`${API_BASE}/reports/${id}/email/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error('Failed to send email');
  }

  async deleteReport(id: number): Promise<void> {
    const response = await this.fetchWithAuth(`${API_BASE}/reports/${id}/`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete report');
  }
}
