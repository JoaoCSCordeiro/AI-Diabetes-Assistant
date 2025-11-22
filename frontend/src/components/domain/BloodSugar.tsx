import React, { useState, useEffect } from 'react';
import { getBloodSugarLogs, addBloodSugarLog, updateBloodSugarLog, deleteBloodSugarLog, getBloodSugarPatterns } from '../../types/api';
import type { BloodSugarLog, BloodSugarPattern } from '../../types/api';
import PatternChart from './PatternChart';
import AlertNotification from './AlertNotification';
import { useAuth } from '../../context/AuthContext';

type Tab = 'log' | 'history' | 'patterns';

const BloodSugar = () => {
  const { profile } = useAuth();
  const [logs, setLogs] = useState<BloodSugarLog[]>([]);
  const [patterns, setPatterns] = useState<BloodSugarPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('log');
  const [selectedPattern, setSelectedPattern] = useState<BloodSugarPattern | null>(null);
  const [alert, setAlert] = useState<{ message: string; type: 'high' | 'low' } | null>(null);

  // Form state
  const [value, setValue] = useState('');
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [mealTime, setMealTime] = useState<'before' | 'after'>('before');
  const [editingId, setEditingId] = useState<number | null>(null);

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
      await fetchData(); // Refresh data
      setActiveTab('history'); // Switch to history view after submitting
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
        fetchData(); // Refresh data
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
      .filter(log => log.meal_type === selectedPattern.meal_type && log.meal_time === selectedPattern.meal_time)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  };

  const getLogItemClass = (logValue: number) => {
    const highThreshold = profile?.critical_high_threshold || 240;
    const lowThreshold = profile?.critical_low_threshold || 70;

    if (logValue > highThreshold) return 'bg-red-50 border-red-200';
    if (logValue < lowThreshold) return 'bg-yellow-50 border-yellow-200';
    return 'border-slate-200';
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center mt-4">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
        </div>
      );
    }

    switch (activeTab) {
      case 'log':
        return (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
              <input
                type="number"
                placeholder="Glicemia (20-600 mg/dL)"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full rounded-md border px-3 py-2"
                required
                min="20"
                max="600"
              />
              <select value={mealType} onChange={(e) => setMealType(e.target.value as any)} className="w-full rounded-md border px-3 py-2">
                <option value="breakfast">Pequeno-almoço</option>
                <option value="lunch">Almoço</option>
                <option value="dinner">Jantar</option>
                <option value="snack">Lanche</option>
              </select>
              <select value={mealTime} onChange={(e) => setMealTime(e.target.value as any)} className="w-full rounded-md border px-3 py-2">
                <option value="before">Antes da refeição</option>
                <option value="after">Após refeição</option>
              </select>
            </div>
            <div className="flex space-x-4">
              <button type="submit" className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50">
                {editingId ? 'Atualizar registo' : 'Adicionar registo'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="w-full rounded-md bg-slate-200 px-4 py-2 text-slate-800 hover:bg-slate-300">
                  Cancelar edição
                </button>
              )}
            </div>
          </form>
        );
      case 'history':
        return (
          <ul className="space-y-3">
            {logs.map((log) => (
              <li key={log.id} className={`flex items-center justify-between rounded-md border p-3 ${getLogItemClass(log.value)}`}>
                <div className="text-sm">
                  <span className="font-bold">{log.value} mg/dL</span> - {log.meal_type} ({log.meal_time})
                  <div className="text-xs text-slate-500">{new Date(log.timestamp).toLocaleString()}</div>
                </div>
                <div className="space-x-2">
                  <button onClick={() => handleEdit(log)} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200">Editar</button>
                  <button onClick={() => handleDelete(log.id)} className="rounded-md bg-red-100 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-200">Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
        );
      case 'patterns':
        return (
          <div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Refeição</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Momento</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Média</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Mín</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Máx</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {patterns.map((p, i) => (
                    <tr key={i} onClick={() => handlePatternClick(p)} className="cursor-pointer hover:bg-slate-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">{p.meal_type}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{p.meal_time}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{p.avg_value.toFixed(1)}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{p.min_value}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{p.max_value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {selectedPattern && (
              <div className="mt-6">
                <PatternChart
                  logs={getChartData()}
                  title={`Registos para ${selectedPattern.meal_type} (${selectedPattern.meal_time})`}
                />
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const getTabClass = (tab: Tab) => {
    return activeTab === tab
      ? 'border-slate-900 text-slate-900'
      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300';
  };

  return (
    <div className="space-y-6">
      {alert && <AlertNotification message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}
      <h1 className="text-3xl font-bold">Glicemia</h1>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</div>
      )}

      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-6">
          <button onClick={() => setActiveTab('log')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${getTabClass('log')}`}>
            {editingId ? 'Editar registo' : 'Novo registo'}
          </button>
          <button onClick={() => setActiveTab('history')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${getTabClass('history')}`}>
            Histórico
          </button>
          <button onClick={() => setActiveTab('patterns')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${getTabClass('patterns')}`}>
            Padrões
          </button>
        </nav>
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        {renderContent()}
      </div>
    </div>
  );
};

export default BloodSugar;
