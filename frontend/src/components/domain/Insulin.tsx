import React, { useState, useEffect } from 'react';
import { insulinService } from '../../services/insulinService';
import type { InsulinLog, InsulinType } from '../../types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trash2, Edit2, CheckCircle2 } from 'lucide-react';
import InsulinChart from './InsulinChart';

const INSULIN_TYPE_OPTIONS: { value: InsulinType; label: string; examples?: string }[] = [
  { value: 'rapid_acting', label: 'Rápida', examples: 'Humalog, Novolog' },
  { value: 'short_acting', label: 'Curta', examples: 'Regular' },
  { value: 'intermediate_acting', label: 'Intermediária', examples: 'NPH' },
  { value: 'long_acting', label: 'Longa', examples: 'Lantus, Levemir' },
  { value: 'ultra_long_acting', label: 'Ultra Longa', examples: 'Tresiba' },
  { value: 'premixed', label: 'Pré-misturada' },
  { value: 'other', label: 'Outro' },
];


const getInsulinTypeLabel = (insulinType: InsulinType): string => {
  const option = INSULIN_TYPE_OPTIONS.find((opt) => opt.value === insulinType);
  return option?.label || insulinType;
};

export default function Insulin() {
  const [logs, setLogs] = useState<InsulinLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);


  const [insulinType, setInsulinType] = useState<InsulinType>('rapid_acting');
  const [insulinTypeOther, setInsulinTypeOther] = useState('');
  const [dosage, setDosage] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('log');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const logsData = await insulinService.getInsulinLogs();
      setLogs(logsData);
    } catch (error) {
      console.error('Erro ao obter dados:', error);
      setError('Não foi possível obter dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setInsulinType('rapid_acting');
    setInsulinTypeOther('');
    setDosage('');
    setTimestamp('');
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const dosageValue = parseFloat(dosage);
    if (isNaN(dosageValue) || dosageValue < 0.1 || dosageValue > 200.0) {
      setError('A dosagem deve estar entre 0.1 e 200.0 unidades.');
      return;
    }

    if (insulinType === 'other' && !insulinTypeOther.trim()) {
      setError('Por favor, especifique o tipo de insulina quando selecionar "Outro".');
      return;
    }

    const logData: any = {
      insulin_type: insulinType,
      dosage: dosageValue,
    };

    if (timestamp) {
      logData.timestamp = timestamp;
    }

    if (insulinType === 'other') {
      logData.insulin_type_other = insulinTypeOther.trim();
    }

    try {
      if (editingId) {
        const response = await insulinService.updateInsulinLog(editingId, logData);
        setSuccessMessage('Registo de insulina atualizado com sucesso!');
        if (response.awarded && response.awarded.length > 0) {
          setSuccessMessage(
              `Registo atualizado! Ganhou ${response.awarded.length} troféu(s)!`,
        );
        }
      } else {
        const response = await insulinService.addInsulinLog(logData);
        setSuccessMessage('Registo de insulina guardado com sucesso!');
        if (response.awarded && response.awarded.length > 0) {
          setSuccessMessage(
              `Registo guardado! Ganhou ${response.awarded.length} troféu(s)!`,
        );
        }
      }
      resetForm();
      await fetchData();
      setActiveTab('history');

      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (error: any) {
      console.error('Error saving log:', error);
      setError(
          error.message || 'Não foi possível guardar o registo. Verifique os valores e tente novamente.',
      );
    }
  };

  const handleEdit = (log: InsulinLog) => {
    setActiveTab('log');
    setEditingId(log.id);
    setInsulinType(log.insulin_type);
    setInsulinTypeOther(log.insulin_type_other || '');
    setDosage(String(log.dosage));

    const date = new Date(log.timestamp);
    const formattedDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
    setTimestamp(formattedDate);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Tem a certeza de que quer eliminar este registo?')) {
      try {
        await insulinService.deleteInsulinLog(id);
        setSuccessMessage('Registo eliminado com sucesso!');
        fetchData();
        setTimeout(() => setSuccessMessage(null), 5000);
      } catch (error) {
        console.error('Erro ao eliminar registo:', error);
        setError('Não foi possível eliminar o registo. Tente novamente.');
      }
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-PT', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
        <div className="flex justify-center mt-4">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
    );
  }

  return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Insulina</h1>
        </div>

        {successMessage && (
            <Alert className="bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>{successMessage}</AlertDescription>
            </Alert>
        )}

        {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="log">{editingId ? 'Editar registo' : 'Novo registo'}</TabsTrigger>
            <TabsTrigger value="history">Histórico</TabsTrigger>
          </TabsList>

          <TabsContent value="log" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{editingId ? 'Editar Registo' : 'Adicionar Registo'}</CardTitle>
                <CardDescription>
                  Registe os detalhes da sua injeção de insulina, incluindo tipo, dosagem e hora
                  exata.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium leading-none">
                        Tipo de Insulina
                      </label>
                      <Select
                          value={insulinType}
                          onValueChange={(v: InsulinType) => {
                            setInsulinType(v);

                            if (v !== 'other') {
                              setInsulinTypeOther('');
                            }
                          }}
                      >
                        <SelectTrigger aria-label="Tipo de Insulina">
                          <SelectValue placeholder="Selecione...">
                            {insulinType
                                ? INSULIN_TYPE_OPTIONS.find((opt) => opt.value === insulinType)?.label
                                : null}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {INSULIN_TYPE_OPTIONS.map((option) => (
                              <SelectItem key={option.value} value={option.value} className="py-2.5 items-start">
                                <div className="flex flex-col gap-0.5 w-full">
                                  <span className="font-medium">{option.label}</span>
                                  {option.examples && (
                                      <span className="text-xs text-muted-foreground font-normal leading-tight">
                                  Ex: {option.examples}
                                </span>
                                  )}
                                </div>
                              </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {insulinType === 'other' && (
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-sm font-medium leading-none">
                            Especifique o tipo de insulina
                          </label>
                          <Input
                              type="text"
                              placeholder="Ex: Insulina personalizada, Novo tipo..."
                              value={insulinTypeOther}
                              onChange={(e) => setInsulinTypeOther(e.target.value)}
                              required
                              maxLength={200}
                          />
                        </div>
                    )}
                    <div className="space-y-2">
                      <label className="text-sm font-medium leading-none">
                        Dosagem (unidades)
                      </label>
                      <Input
                          type="number"
                          step="0.1"
                          placeholder="0.1 - 200.0"
                          value={dosage}
                          onChange={(e) => setDosage(e.target.value)}
                          required
                          min="0.1"
                          max="200.0"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">
                      Data e Hora da Injeção (opcional)
                    </label>
                    <Input
                        type="datetime-local"
                        value={timestamp}
                        onChange={(e) => setTimestamp(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Se não especificar, será usada a data e hora atual.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" className="w-full md:w-auto">
                      {editingId ? 'Atualizar registo' : 'Adicionar registo'}
                    </Button>
                    {editingId && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={resetForm}
                            className="w-full md:w-auto"
                        >
                          Cancelar
                        </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Histórico de Injeções</CardTitle>
                <CardDescription>
                  Veja todos os seus registos de insulina com detalhes de data, hora, tipo e dosagem.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {logs.map((log) => (
                      <div
                          key={log.id}
                          className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50"
                      >
                        <div className="grid gap-1 flex-1">
                          <div className="font-semibold">
                            {log.dosage} unidades -{' '}
                            {log.insulin_type === 'other' && log.insulin_type_other
                                ? log.insulin_type_other
                                : getInsulinTypeLabel(log.insulin_type)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatDateTime(log.timestamp)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(log)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(log.id)}
                              className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                  ))}
                  {logs.length === 0 && (
                      <p className="text-center text-sm text-muted-foreground py-4">
                        Sem registos. Adicione o seu primeiro registo de insulina!
                      </p>
                  )}
                </div>
              </CardContent>
            </Card>
            <InsulinChart logs={logs} title="Evolução da Dosagem de Insulina" />
          </TabsContent>
        </Tabs>
      </div>
  );
}