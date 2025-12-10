import React, { useState, useEffect, useCallback } from 'react';
import type { Definition } from '../../types/api';
import { recordGamificationEvent } from '../../types/api';
import { useAuth } from '../../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search, Heart } from 'lucide-react';

export default function Definitions() {
  const [definitions, setDefinitions] = useState<Definition[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [moduleMarked, setModuleMarked] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const { fetchWithAuth } = useAuth();

  const loadDefinitions = useCallback(async () => {
    try {
      const res = await fetchWithAuth('/api/definitions/');
      if (!res.ok) {
        const errorData = await res.text();
        throw new Error(`HTTP error! status: ${res.status}, message: ${errorData}`);
      }
      const data: Definition[] = await res.json();
      setDefinitions(data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [fetchWithAuth]);

  useEffect(() => {
    void loadDefinitions();
  }, [loadDefinitions]);

  const registerModuleCompletion = useCallback(
    async (term: string) => {
      if (moduleMarked) return;
      setActionError(null);
      try {
        setModuleMarked(true);
        await recordGamificationEvent('module_completed', { term });
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Erro ao registar leitura';
        setActionError(msg);
        setModuleMarked(false);
      }
    },
    [moduleMarked],
  );

  const toggleFavorite = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setActionError(null);
    try {
      const res = await fetchWithAuth(`/api/definitions/${id}/bookmark/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ message: 'An unknown error occurred' }));
        throw new Error(errorData.message || 'Failed to toggle bookmark');
      }

      const { bookmarked } = await res.json();

      setDefinitions((prev) =>
        prev.map((def) => (def.id === id ? { ...def, is_bookmarked: bookmarked } : def)),
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred';
      setActionError(msg);
    }
  };

  const filteredDefinitions = definitions
    .filter((def) => def.term.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter((def) => !showFavorites || def.is_bookmarked);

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
        <AlertDescription>Erro ao obter definições: {error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Termos sobre diabetes</CardTitle>
        <CardDescription>
          Expanda qualquer termo para o marcar como lido e ganhar progresso no módulo educativo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {actionError && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{actionError}</AlertDescription>
          </Alert>
        )}

        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md py-4 mb-4 border-b border-gray-100">
          <div className="flex gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Pesquisar termos..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button
              variant={showFavorites ? 'default' : 'outline'}
              onClick={() => setShowFavorites((prev) => !prev)}
            >
              Ver Favoritos
            </Button>
          </div>
        </div>

        {filteredDefinitions.length > 0 ? (
          <Accordion type="single" collapsible className="w-full flex flex-col gap-4">
            {filteredDefinitions.map((def) => (
              <AccordionItem
                key={def.id}
                value={`item-${def.id}`}
                className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-md"
              >
                <AccordionTrigger
                  className="p-5"
                  onClick={() => {
                    void registerModuleCompletion(def.term);
                  }}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-semibold text-lg">{def.term}</span>
                    <div className="relative">
                      <Heart
                        className={`h-6 w-6 cursor-pointer transition-colors duration-300 ${
                          def.is_bookmarked
                            ? 'text-red-500 fill-current animate-heart-pop'
                            : 'text-gray-400'
                        }`}
                        onClick={(e) => toggleFavorite(e, def.id)}
                      />
                      {def.is_bookmarked && (
                        <>
                          <div className="sparkle sparkle-1"></div>
                          <div className="sparkle sparkle-2"></div>
                          <div className="sparkle sparkle-3"></div>
                          <div className="sparkle sparkle-4"></div>
                          <div className="sparkle sparkle-5"></div>
                          <div className="sparkle sparkle-6"></div>
                        </>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground px-5 pb-5">
                  {def.explanation}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="text-center py-10">
            <Search className="mx-auto h-16 w-16 text-gray-300" />
            <p className="mt-4 font-medium text-gray-500">Ups! Não encontrámos esse termo.</p>
            <p className="mt-2 text-sm text-gray-400">Tenta pesquisar por outra palavra.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
