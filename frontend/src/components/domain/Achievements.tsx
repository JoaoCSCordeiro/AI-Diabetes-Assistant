import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { Trophy, UserTrophy, ProgressItem } from '../../types/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trophy as TrophyIcon, Lock, Unlock } from 'lucide-react';

export default function Achievements() {
  const { token } = useAuth();
  const [available, setAvailable] = useState<Trophy[]>([]);
  const [mine, setMine] = useState<UserTrophy[]>([]);
  const [progress, setProgress] = useState<ProgressItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAchievements = useCallback(
    async ({ silent } = { silent: false }) => {
      if (!token) return;
      if (!silent) {
        setLoading(true);
      }
      setError(null);
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [tRes, mRes, pRes] = await Promise.all([
          fetch('/api/gamification/trophies', { headers }),
          fetch('/api/gamification/my-trophies', { headers }),
          fetch('/api/gamification/progress', { headers }),
        ]);
        if (!tRes.ok || !mRes.ok || !pRes.ok) {
          throw new Error('Erro ao carregar dados de gamificação');
        }
        const tData = await tRes.json();
        const mData = await mRes.json();
        const pData = await pRes.json();
        setAvailable(tData.trophies);
        setMine(mData.trophies);
        setProgress(pData.progress);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro desconhecido');
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [token],
  );

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const ownedCodes = new Set(mine.map((m) => m.code));
  const allUnlocked = available.length > 0 && available.every((t) => ownedCodes.has(t.code));

  if (loading) {
    return (
      <div className="flex justify-center mt-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Troféus e Progresso</h1>
        <p className="text-muted-foreground">
          Registe hábitos saudáveis para desbloquear novos badges.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>O meu progresso</CardTitle>
        </CardHeader>
        <CardContent>
          {progress.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ainda sem atividades registadas. Explore uma funcionalidade para começar.
            </p>
          ) : (
            <div className="space-y-6">
              {progress.map((p) => {
                const currentValue = Math.min(p.current, p.threshold);
                const pct = p.threshold > 0 ? Math.min((currentValue / p.threshold) * 100, 100) : 0;
                return (
                  <div key={p.code} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-sm text-muted-foreground">{p.description}</div>
                      </div>
                      <div className="text-sm text-right">
                        <span className="font-mono font-medium">
                          {currentValue} / {p.threshold}
                        </span>
                        {p.completed && (
                          <Badge
                            variant="secondary"
                            className="ml-2 bg-green-100 text-green-800 hover:bg-green-100"
                          >
                            Concluído
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Troféus</CardTitle>
          <CardDescription>Colecione troféus ao completar objetivos.</CardDescription>
        </CardHeader>
        <CardContent>
          {available.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ainda não existem troféus configurados.</p>
          ) : (
            <>
              {allUnlocked && (
                <Alert className="mb-6 border-green-500 bg-green-50 text-green-900">
                  <TrophyIcon className="h-4 w-4" />
                  <AlertDescription>
                    Parabéns! Desbloqueou todos os troféus disponíveis.
                  </AlertDescription>
                </Alert>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {available.map((t) => {
                  const unlocked = ownedCodes.has(t.code);
                  return (
                    <div
                      key={t.code}
                      className={`rounded-lg border p-4 flex items-start gap-4 transition-colors ${
                        unlocked ? 'bg-green-50/50 border-green-200' : 'bg-card'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-full ${unlocked ? 'bg-green-100 text-green-600' : 'bg-muted text-muted-foreground'}`}
                      >
                        {unlocked ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{t.name}</h3>
                          {unlocked && (
                            <Badge
                              variant="outline"
                              className="border-green-200 text-green-700 bg-green-50"
                            >
                              Desbloqueado
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{t.description}</p>
                        <p className="text-xs text-muted-foreground mt-2 font-medium">
                          Meta: {t.threshold} {t.requirement}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
