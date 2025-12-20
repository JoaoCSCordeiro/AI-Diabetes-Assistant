import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ProfileService } from '../../services/ProfileService';
import type { Profile } from '../../types/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Activity,
  AlertTriangle,
  Calendar,
  Ruler,
  Weight,
  Pill,
  Stethoscope,
  Target,
  Edit2,
  HeartPulse,
  FileText,
} from 'lucide-react';

export default function ProfileView() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const profileService = useMemo(() => (token ? new ProfileService(token) : null), [token]);

  useEffect(() => {
    async function fetchProfile() {
      if (!profileService) {
        setLoading(false);
        return;
      }

      try {
        const data = await profileService.getProfile();
        setProfile(data);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error';
        setError(msg);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [profileService]);

  if (loading) {
    return (
      <div className="flex justify-center mt-10">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center mt-10 text-destructive">
        <AlertTriangle className="h-10 w-10 mb-2" />
        <p>Erro ao carregar perfil: {error}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center mt-10">
        <p className="text-muted-foreground">Perfil não encontrado.</p>
      </div>
    );
  }

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return 'Não definido';
    return new Date(dateString).toLocaleDateString('pt-PT');
  };

  const translateGender = (gender?: string | null) => {
    switch (gender) {
      case 'male':
        return 'Masculino';
      case 'female':
        return 'Feminino';
      case 'other':
        return 'Outro';
      case 'prefer_not_to_say':
        return 'Prefiro não dizer';
      default:
        return 'Não definido';
    }
  };

  const translateDiabetesType = (type?: string | null) => {
    switch (type) {
      case 'type1':
        return 'Tipo 1';
      case 'type2':
        return 'Tipo 2';
      case 'gestational':
        return 'Gestacional';
      case 'other':
        return 'Outro';
      default:
        return 'Não definido';
    }
  };

  const translateActivityLevel = (level?: string | null) => {
    switch (level) {
      case 'sedentary':
        return 'Sedentário';
      case 'light':
        return 'Leve';
      case 'moderate':
        return 'Moderado';
      case 'active':
        return 'Ativo';
      case 'very_active':
        return 'Muito Ativo';
      default:
        return 'Não definido';
    }
  };

  const translateGoal = (goalCategory: string) => {
    const goals: Record<string, string> = {
      blood_sugar_control: 'Controlo da glicemia',
      weight_management: 'Gestão de peso',
      medication_adherence: 'Adesão à medicação',
      lifestyle_improvement: 'Melhorar estilo de vida',
      other: 'Outro',
    };
    return goals[goalCategory] || goalCategory;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">O Meu Perfil</h1>
          <p className="text-muted-foreground mt-1">Consulte os seus dados pessoais e de saúde.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate('/profile/reports')} className="gap-2" variant="outline">
            <FileText className="h-4 w-4" />
            Relatórios
          </Button>
          <Button onClick={() => navigate('/profile/edit')} className="gap-2">
            <Edit2 className="h-4 w-4" />
            Editar Perfil
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Information */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <CardTitle>Informação Pessoal</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Data de Nascimento</p>
                <div className="flex items-center gap-2 font-medium">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  {formatDate(profile.birth_date)}
                </div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Género</p>
                <p className="font-medium">{translateGender(profile.gender)}</p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Altura</p>
                <div className="flex items-center gap-2 font-medium">
                  <Ruler className="h-4 w-4 text-muted-foreground" />
                  {profile.height_cm ? `${profile.height_cm} cm` : 'Não definido'}
                </div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Peso</p>
                <div className="flex items-center gap-2 font-medium">
                  <Weight className="h-4 w-4 text-muted-foreground" />
                  {profile.weight_kg ? `${profile.weight_kg} kg` : 'Não definido'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Diabetes Information */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              <CardTitle>Dados da Diabetes</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Tipo de Diabetes</p>
                <Badge variant="secondary" className="font-medium">
                  {translateDiabetesType(profile.diabetes_type)}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Data de Diagnóstico</p>
                <p className="font-medium">{formatDate(profile.date_of_diagnosis)}</p>
              </div>
            </div>
            <div className="text-sm">
              <p className="text-muted-foreground mb-1">Nível de Atividade</p>
              <p className="font-medium">{translateActivityLevel(profile.activity_level)}</p>
            </div>
            {profile.insulin_routine && (
              <div className="text-sm">
                <p className="text-muted-foreground mb-1">Rotina de Insulina</p>
                <p className="font-medium bg-muted/50 p-2 rounded-md text-xs sm:text-sm">
                  {profile.insulin_routine}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Health Goals */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              <CardTitle>Objetivos de Saúde</CardTitle>
            </div>
            <CardDescription>Os seus focos principais para uma vida saudável.</CardDescription>
          </CardHeader>
          <CardContent>
            {profile.health_goals && profile.health_goals.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.health_goals.map((goal, index) => (
                  <Badge key={index} variant="outline" className="text-sm py-1 px-3 gap-1">
                    <HeartPulse className="h-3 w-3" />
                    {translateGoal(goal.category)}
                    {goal.category === 'other' && goal.other_text && ` - ${goal.other_text}`}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">Nenhum objetivo definido.</p>
            )}
          </CardContent>
        </Card>

        {/* Alerts & Thresholds */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <CardTitle>Limites e Alertas</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-900/50">
                <p className="text-xs text-red-600 dark:text-red-400 font-semibold uppercase mb-1">
                  Hipo (Baixo)
                </p>
                <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                  {profile.critical_low_threshold || 70}{' '}
                  <span className="text-xs font-normal text-muted-foreground">mg/dL</span>
                </p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg border border-orange-100 dark:border-orange-900/50">
                <p className="text-xs text-orange-600 dark:text-orange-400 font-semibold uppercase mb-1">
                  Hiper (Alto)
                </p>
                <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                  {profile.critical_high_threshold || 240}{' '}
                  <span className="text-xs font-normal text-muted-foreground">mg/dL</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Medical History */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />
              <CardTitle>Histórico Médico</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Pill className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Outros Medicamentos</p>
              </div>
              <p className="text-sm text-muted-foreground pl-6">
                {profile.other_medications || 'Nenhum registado.'}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Outras Condições</p>
              </div>
              <p className="text-sm text-muted-foreground pl-6">
                {profile.other_health_conditions || 'Nenhuma registada.'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
