import React, { useState, useEffect } from 'react';
import {
  getBloodSugarLogs,
  addBloodSugarLog,
  updateBloodSugarLog,
  deleteBloodSugarLog,
  getBloodSugarPatterns,
} from '../../types/api';
import type { BloodSugarLog, BloodSugarPattern } from '../../types/api';
import PatternChart from './PatternChart';
import { useAuth } from '../../context/AuthContext';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Trash2, Edit2 } from 'lucide-react';

export default function BloodSugar() {
  const { profile } = useAuth();
  const [logs, setLogs] = useState<BloodSugarLog[]>([]);
  const [patterns, setPatterns] = useState<BloodSugarPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<BloodSugarPattern | null>(null);
  const [alert, setAlert] = useState<{ message: string; type: 'high' | 'low' } | null>(null);

  // Form state
  const [value, setValue] = useState('');
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [mealTime, setMealTime] = useState<'before' | 'after'>('before');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('log');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [logsData, patternsData] = await Promise.all([
        getBloodSugarLogs(),
        getBloodSugarPatterns(),
      ]);
      setLogs(logsData);
      setPatterns(patternsData);
    } catch (error) {
      console.error('Erro ao obter dados:', error);
      setError('Não foi possível obter dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setValue('');
    setMealType('breakfast');
    setMealTime('before');
    setEditingId(null);
  };

  const checkForAlerts = (logValue: number) => {
    const highThreshold = profile?.critical_high_threshold || 240;
    const lowThreshold = profile?.critical_low_threshold || 70;

    if (logValue > highThreshold) {
      setAlert({
        type: 'high',
        message: `Leitura de ${logValue} mg/dL está acima do limite alto crítico (${highThreshold} mg/dL).`,
      });
    } else if (logValue < lowThreshold) {
      setAlert({
        type: 'low',
        message: `Leitura de ${logValue} mg/dL está abaixo do limite baixo crítico (${lowThreshold} mg/dL).`,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const logValue = parseInt(value, 10);
    const logData = {
      value: logValue,
      meal_type: mealType,
      meal_time: mealTime,
    };

    try {
      if (editingId) {
        await updateBloodSugarLog(editingId, logData);
      } else {
        await addBloodSugarLog(logData);
      }
      checkForAlerts(logValue);
      resetForm();
      await fetchData();
      setActiveTab('history');
    } catch (error) {
      console.error('Error saving log:', error);
      setError('Não foi possível guardar o registo. Verifique os valores e tente novamente.');
    }
  };

  const handleEdit = (log: BloodSugarLog) => {
    setActiveTab('log');
    setEditingId(log.id);
    setValue(String(log.value));
    setMealType(log.meal_type);
    setMealTime(log.meal_time);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Tem a certeza de que quer eliminar este registo?')) {
      try {
        await deleteBloodSugarLog(id);
        fetchData();
      } catch (error) {
        console.error('Erro ao eliminar registo:', error);
        setError('Não foi possível eliminar o registo. Tente novamente.');
      }
    }
  };

  const handlePatternClick = (pattern: BloodSugarPattern) => {
    setSelectedPattern(pattern);
  };

  const getChartData = () => {
    if (!selectedPattern) return [];
    return logs
      .filter(
        (log) =>
          log.meal_type === selectedPattern.meal_type &&
          log.meal_time === selectedPattern.meal_time,
      )
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  };

  const getLogItemClass = (logValue: number) => {
    const highThreshold = profile?.critical_high_threshold || 240;
    const lowThreshold = profile?.critical_low_threshold || 70;

    if (logValue > highThreshold)
      return 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800';
    if (logValue < lowThreshold)
      return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800';
    return '';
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
      {alert && (
        <Alert
          variant={alert.type === 'high' ? 'destructive' : 'default'}
          className={alert.type === 'low' ? 'border-yellow-500 text-yellow-700 bg-yellow-50' : ''}
        >
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Alerta de Glicemia</AlertTitle>
          <AlertDescription>{alert.message}</AlertDescription>
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-2 top-2"
            onClick={() => setAlert(null)}
          >
            Fechar
          </Button>
        </Alert>
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Glicemia</h1>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="log">{editingId ? 'Editar registo' : 'Novo registo'}</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
          <TabsTrigger value="patterns">Padrões</TabsTrigger>
        </TabsList>

        <TabsContent value="log" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? 'Editar Registo' : 'Adicionar Registo'}</CardTitle>
              <CardDescription>
                Registe os seus níveis de glicemia para acompanhar o seu progresso.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Glicemia (mg/dL)
                    </label>
                    <Input
                      type="number"
                      placeholder="20-600"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      required
                      min="20"
                      max="600"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Refeição
                    </label>
                    <Select value={mealType} onValueChange={(v: any) => setMealType(v)}>
                      <SelectTrigger aria-label="Refeição">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="breakfast">Pequeno-almoço</SelectItem>
                        <SelectItem value="lunch">Almoço</SelectItem>
                        <SelectItem value="dinner">Jantar</SelectItem>
                        <SelectItem value="snack">Lanche</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Momento
                    </label>
                    <Select value={mealTime} onValueChange={(v: any) => setMealTime(v)}>
                      <SelectTrigger aria-label="Momento">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="before">Antes da refeição</SelectItem>
                        <SelectItem value="after">Após refeição</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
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
              <CardTitle>Histórico de Registos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className={`flex items-center justify-between rounded-lg border p-3 ${getLogItemClass(log.value)}`}
                  >
                    <div className="grid gap-1">
                      <div className="font-semibold">
                        {log.value} mg/dL
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                          {log.meal_type === 'breakfast' && 'Pequeno-almoço'}
                          {log.meal_type === 'lunch' && 'Almoço'}
                          {log.meal_type === 'dinner' && 'Jantar'}
                          {log.meal_type === 'snack' && 'Lanche'} (
                          {log.meal_time === 'before' ? 'Antes' : 'Depois'})
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString()}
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
                    Sem registos. Adicione o seu primeiro registo!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Padrões de Glicemia</CardTitle>
              <CardDescription>
                Analise as suas médias por refeição para identificar tendências.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Refeição</TableHead>
                    <TableHead>Momento</TableHead>
                    <TableHead>Média</TableHead>
                    <TableHead>Mín</TableHead>
                    <TableHead>Máx</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patterns.map((p, i) => (
                    <TableRow
                      key={i}
                      onClick={() => handlePatternClick(p)}
                      className="cursor-pointer hover:bg-muted/50"
                    >
                      <TableCell className="font-medium">{p.meal_type}</TableCell>
                      <TableCell>{p.meal_time}</TableCell>
                      <TableCell>{p.avg_value.toFixed(1)}</TableCell>
                      <TableCell>{p.min_value}</TableCell>
                      <TableCell>{p.max_value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {patterns.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-4">
                  Ainda não há dados suficientes para identificar padrões.
                </p>
              )}
            </CardContent>
          </Card>

          {selectedPattern && (
            <Card>
              <CardHeader>
                <CardTitle>
                  Registos para {selectedPattern.meal_type} ({selectedPattern.meal_time})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <PatternChart logs={getChartData()} title="" />
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
