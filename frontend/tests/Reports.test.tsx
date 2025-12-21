import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { vi, expect, describe, it, beforeEach } from 'vitest';
import ReportsPage from '../src/components/domain/ReportsPage';
import { ReportsService } from '../src/services/reportService';
import type { Report } from '../src/types/report';

// Mock dependencies
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({
    fetchWithAuth: vi.fn(),
  }),
}));

vi.mock('../src/services/reportService', () => {
  return {
    ReportsService: vi.fn().mockImplementation(() => ({
      getReports: vi.fn(),
      deleteReport: vi.fn(),
      sendEmail: vi.fn(),
      generateReport: vi.fn(),
    })),
  };
});

vi.mock('../src/features/reports/components/GenerateReportDialog', () => ({
  GenerateReportDialog: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../src/features/reports/components/ShareReportDialog', () => ({
  ShareReportDialog: ({ open, onShare }: { open: boolean; onShare: (email: string) => void }) =>
    open ? <button onClick={() => onShare('test@example.com')}>Confirm Share</button> : null,
}));

const mockReports: Report[] = [
  {
    id: 1,
    user_id: 1,
    start_date: '2023-01-01',
    end_date: '2023-01-07',
    created_at: '2023-01-08T10:00:00Z',
    period_type: 'WEEKLY',
    summary_data: {
      avg_glucose: 120,
      total_injections: 5,
      definitions_learned: 2,
      glucose_history: [],
    },
  },
  {
    id: 2,
    user_id: 1,
    start_date: '2023-02-01',
    end_date: '2023-02-28',
    created_at: '2023-03-01T10:00:00Z',
    period_type: 'MONTHLY',
    summary_data: {
      avg_glucose: 110,
      total_injections: 20,
      definitions_learned: 5,
      glucose_history: [],
    },
  },
];

describe('ReportsPage', () => {
  let mockGetReports: any;
  let mockDeleteReport: any;

  beforeEach(() => {
    vi.clearAllMocks();

    // Setup Service Mocks
    mockGetReports = vi.fn().mockResolvedValue(mockReports);
    mockDeleteReport = vi.fn().mockResolvedValue(undefined);

    (ReportsService as any).mockImplementation(() => ({
      getReports: mockGetReports,
      deleteReport: mockDeleteReport,
      sendEmail: vi.fn().mockResolvedValue(undefined),
    }));

    window.confirm = vi.fn().mockReturnValue(true);
  });

  it('renders and loads reports', async () => {
    render(<ReportsPage />);

    await waitFor(() => expect(mockGetReports).toHaveBeenCalled());

    expect(screen.getByText('WEEKLY' === 'WEEKLY' ? 'Semanal' : 'Mensal')).toBeInTheDocument();
    expect(screen.getByText('Mensal')).toBeInTheDocument();

    expect(screen.getAllByText(/\d{1,2}\/\d{1,2}\/\d{4}/)).toHaveLength(6);
  });

  it('handles delete report', async () => {
    render(<ReportsPage />);
    await waitFor(() => expect(mockGetReports).toHaveBeenCalled());

    const deleteButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.querySelector('.lucide-trash'));
    expect(deleteButtons.length).toBeGreaterThan(0);

    // Click delete on the first report
    fireEvent.click(deleteButtons[0]);

    expect(window.confirm).toHaveBeenCalled();
    expect(mockDeleteReport).toHaveBeenCalledWith(1);

    await waitFor(() => {
      expect(screen.queryByText('Semanal')).not.toBeInTheDocument();
    });
  });

  it('opens share dialog when mail icon is clicked', async () => {
    render(<ReportsPage />);
    await waitFor(() => expect(mockGetReports).toHaveBeenCalled());

    const mailButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.querySelector('.lucide-mail'));
    fireEvent.click(mailButtons[0]);

    expect(screen.getByText('Confirm Share')).toBeInTheDocument();
  });
});
