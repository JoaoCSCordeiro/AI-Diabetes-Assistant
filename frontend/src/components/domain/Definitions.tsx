import React, { useState, useEffect, useCallback } from 'react';
import type { Definition } from '../../types/api';
import { recordGamificationEvent } from '../../types/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search } from 'lucide-react';

export default function Definitions() {
  const [definitions, setDefinitions] = useState<Definition[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [moduleMarked, setModuleMarked] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/definitions');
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
    }

    load();
  }, []);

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

  const filteredDefinitions = definitions.filter((def) =>
    def.term.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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
      <CardContent className="space-y-4">
        {actionError && (
          <Alert variant="destructive">
            <AlertDescription>{actionError}</AlertDescription>
          </Alert>
        )}

        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Pesquisar termos..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredDefinitions.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {filteredDefinitions.map((def, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger
                  onClick={() => {
                    // Only register if we are opening it (ShadCN trigger click handles toggle,
                    // but we can just try to register every time they click to open)
                    // Ideally we check state, but this is a simple approximation
                    void registerModuleCompletion(def.term);
                  }}
                >
                  {def.term}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {def.explanation}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-4">
            Não foram encontradas definições.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
