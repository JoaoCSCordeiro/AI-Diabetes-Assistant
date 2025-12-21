import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReportsService } from '../../services/reportService';
import { Report } from '../../types/report';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { GenerateReportDialog } from '../../features/reports/components/GenerateReportDialog';
import { ReportDetailDialog } from '../../features/reports/components/ReportDetailDialog';
import { ShareReportDialog } from '../../features/reports/components/ShareReportDialog';
import { ArrowLeft, Mail, Eye, Plus, Trash } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export default function ReportsPage() {
  const navigate = useNavigate();
  const { fetchWithAuth } = useAuth();

  const reportsService = useMemo(() => new ReportsService(fetchWithAuth), [fetchWithAuth]);

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareReportId, setShareReportId] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      const data = await reportsService.getReports();
      setReports(data);
    } catch (e) {
      console.error(e);
      toast.error('Não foi possível carregar os relatórios.');
    } finally {
      setLoading(false);
    }
  }, [reportsService]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleEmail = async (id: number, email: string) => {
    setSharing(true);
    try {
      await reportsService.sendEmail(id, email);
      toast.success('Email enviado com sucesso!');
    } catch (_) {
      toast.error('Erro ao enviar email.');
    } finally {
      setSharing(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja apagar este relatório?')) return;
    try {
      await reportsService.deleteReport(id);
      setReports(reports.filter((r) => r.id !== id));
      toast.success('Relatório apagado com sucesso!');
    } catch (_) {
      toast.error('Erro ao apagar relatório.');
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Meus Relatórios</h1>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-muted-foreground">Consulte e partilhe o seu histórico de saúde.</p>
        <GenerateReportDialog
          onReportGenerated={(report) => setReports([report, ...reports])}
          service={reportsService}
        >
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Gerar Novo
          </Button>
        </GenerateReportDialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico</CardTitle>
          <CardDescription>Lista dos relatórios gerados anteriormente.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center p-4">A carregar...</div>
          ) : reports.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground">
              Nenhum relatório encontrado.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Período</TableHead>
                  <TableHead>Início</TableHead>
                  <TableHead>Fim</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">
                      {report.period_type === 'WEEKLY' ? 'Semanal' : 'Mensal'}
                    </TableCell>
                    <TableCell>{new Date(report.start_date).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(report.end_date).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(report.created_at).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedReport(report);
                          setDetailOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setShareReportId(report.id);
                          setShareOpen(true);
                        }}
                      >
                        <Mail className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(report.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ReportDetailDialog report={selectedReport} open={detailOpen} onOpenChange={setDetailOpen} />

      <ShareReportDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        onShare={(email) => handleEmail(shareReportId!, email)}
        loading={sharing}
      />
    </div>
  );
}
