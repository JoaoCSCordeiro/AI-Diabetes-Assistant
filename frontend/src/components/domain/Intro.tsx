import React from 'react';
import { Link } from 'react-router-dom';
import type { User } from '../../types/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BlurFade } from '@/components/ui/blur-fade';
import { TextAnimate } from '@/components/ui/text-animate';

interface IntroProps {
  user: User;
}

export default function Intro({ user }: IntroProps) {
  return (
    <div className="space-y-8">
      <BlurFade delay={0.1} inView>
        <Card className="border-none shadow-none bg-transparent">
          <CardContent className="p-0 space-y-4">
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
              Assistente de Literacia em Diabetes
            </p>
            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
              <TextAnimate animation="blurInUp" by="character" once>
                {`Olá, ${user.username}!`}
              </TextAnimate>
            </h1>
            <BlurFade delay={0.3} inView>
              <p className="text-xl text-muted-foreground max-w-[600px]">
                Continue a aprendizagem, acompanhe a glicemia, e mantenha o seu perfil atualizado
                para receber dicas personalizadas.
              </p>
            </BlurFade>
            <BlurFade delay={0.5} inView>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg">
                  <Link to="/blood-sugar">Registar glicemia</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/achievements">Badges e progresso</Link>
                </Button>
              </div>
            </BlurFade>
          </CardContent>
        </Card>
      </BlurFade>

      <div className="grid gap-6 md:grid-cols-2">
        <BlurFade delay={0.7} inView>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Explorar conhecimento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Consulte definições rápidas ou fale com o assistente para esclarecer dúvidas.
              </p>
              <div className="flex gap-2">
                <Button asChild variant="secondary">
                  <Link to="/definitions">Dicionário</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/chat">Chat</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </BlurFade>

        <BlurFade delay={0.9} inView>
          <Card className="h-full bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900">
            <CardHeader>
              <CardTitle className="text-green-700 dark:text-green-400">
                Auto‑cuidado rápido
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-green-800 dark:text-green-300">
                Mantenha as metas e registos em dia para receber recomendações ajustadas ao seu
                perfil.
              </p>
              <ul className="space-y-2 text-sm text-green-700 dark:text-green-400">
                <li>• Registe medições diárias para ver padrões.</li>
                <li>• Atualize saúde e hábitos no perfil.</li>
                <li>• Acompanhe os troféus e progresso pessoal.</li>
              </ul>
            </CardContent>
          </Card>
        </BlurFade>
      </div>
    </div>
  );
}
