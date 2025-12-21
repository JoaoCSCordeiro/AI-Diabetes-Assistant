export interface ReportSummary {
  avg_glucose: number;
  total_injections: number;
  definitions_learned: number;
  glucose_history: { date: string; value: number }[];
}

export interface Report {
  id: number;
  user_id: number;
  start_date: string;
  end_date: string;
  created_at: string;
  period_type: 'WEEKLY' | 'MONTHLY';
  summary_data: ReportSummary;
}

export interface GenerateReportRequest {
  type: 'WEEKLY' | 'MONTHLY';
  date?: string; // Start date
}
