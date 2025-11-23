import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ProfileService } from '../../services/ProfileService';
import type { HealthGoal } from '../../types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Check, X } from 'lucide-react';

export default function ProfileSettings() {
  const { token, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];

  const [diabetesType, setDiabetesType] = useState<string>('');
  const [insulinRoutine, setInsulinRoutine] = useState<string>('');
  const [healthGoals, setHealthGoals] = useState<HealthGoal[]>([]);
  const [birthDate, setBirthDate] = useState<string>('');
  const [gender, setGender] = useState<string>('');
  const [weightKg, setWeightKg] = useState<string>('');
  const [heightCm, setHeightCm] = useState<string>('');
  const [dateOfDiagnosis, setDateOfDiagnosis] = useState<string>('');
  const [activityLevel, setActivityLevel] = useState<string>('');
  const [otherMedications, setOtherMedications] = useState<string>('');
  const [otherHealthConditions, setOtherHealthConditions] = useState<string>('');
  const [criticalHighThreshold, setCriticalHighThreshold] = useState<string>('240');
  const [criticalLowThreshold, setCriticalLowThreshold] = useState<string>('70');

  const [showTipPopup, setShowTipPopup] = useState<boolean>(false);
  const [diabetesTip, setDiabetesTip] = useState<string>('');

  const profileService = useMemo(() => (token ? new ProfileService(token) : null), [token]);

  useEffect(() => {
    async function fetchProfile() {
      if (!profileService) {
        setLoading(false);
        return;
      }

      try {
        const data = await profileService.getProfile();
        setDiabetesType(data.diabetes_type || '');
        setInsulinRoutine(data.insulin_routine || '');
        setHealthGoals(data.health_goals || []);
        setBirthDate(data.birth_date || '');
        setGender(data.gender || '');
        setWeightKg(data.weight_kg?.toString() || '');
        setHeightCm(data.height_cm?.toString() || '');
        setDateOfDiagnosis(data.date_of_diagnosis || '');
        setActivityLevel(data.activity_level || '');
        setOtherMedications(data.other_medications || '');
        setOtherHealthConditions(data.other_health_conditions || '');
        setCriticalHighThreshold(data.critical_high_threshold?.toString() || '240');
        setCriticalLowThreshold(data.critical_low_threshold?.toString() || '70');
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error';
        setError(msg);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [profileService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    setShowTipPopup(false);

    if (!profileService) {
      setError('Authentication required');
      setSaving(false);
      return;
    }

    const profileDataToSend: any = {
      diabetes_type: diabetesType || '',
      insulin_routine: insulinRoutine || '',
      health_goals: healthGoals,
      birth_date: birthDate || '',
      gender: gender || '',
      weight_kg: weightKg ? parseFloat(weightKg) : null,
      height_cm: heightCm ? parseFloat(heightCm) : null,
      date_of_diagnosis: dateOfDiagnosis || '',
      activity_level: activityLevel || '',
      other_medications: otherMedications || '',
      other_health_conditions: otherHealthConditions || '',
      critical_high_threshold: criticalHighThreshold ? parseInt(criticalHighThreshold, 10) : null,
      critical_low_threshold: criticalLowThreshold ? parseInt(criticalLowThreshold, 10) : null,
    };

    try {
      const data = await profileService.updateProfile(profileDataToSend);
      setSuccess('Perfil atualizado com sucesso!');
      await refreshProfile();

      if (data.diabetes_tip) {
        setDiabetesTip(data.diabetes_tip);
        setShowTipPopup(true);
        setTimeout(() => {
          setShowTipPopup(false);
          navigate('/profile');
        }, 3000); // Reduced time to redirect faster
      } else {
        setTimeout(() => {
          navigate('/profile');
        }, 1500);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erro desconhecido';
      setError(msg);
    } finally {
      setSaving(false);
    }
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
      <Card>
        <CardHeader>
          <CardTitle>Configurações de Perfil</CardTitle>
          <CardDescription>
            Complete o perfil para receber recomendações personalizadas. Toda a informação é mantida
            privada e segura.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form id="profile-form" onSubmit={handleSubmit}>
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="personal">Pessoal</TabsTrigger>
                <TabsTrigger value="diabetes">Diabetes</TabsTrigger>
                <TabsTrigger value="alerts">Alertas</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-4 mt-4">
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="birthDate">Data de nascimento</Label>
                    <Input
                      type="date"
                      id="birthDate"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      max={today}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="gender">Género</Label>
                    <Select value={gender} onValueChange={setGender}>
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="Selecionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Masculino</SelectItem>
                        <SelectItem value="female">Feminino</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                        <SelectItem value="prefer_not_to_say">Prefiro não dizer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="weightKg">Peso (kg)</Label>
                      <Input
                        type="number"
                        id="weightKg"
                        value={weightKg}
                        onChange={(e) => setWeightKg(e.target.value)}
                        placeholder="ex.: 70"
                        min="0"
                        max="500"
                        step="0.1"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="heightCm">Altura (cm)</Label>
                      <Input
                        type="number"
                        id="heightCm"
                        value={heightCm}
                        onChange={(e) => setHeightCm(e.target.value)}
                        placeholder="ex.: 175"
                        min="0"
                        max="230"
                        step="0.1"
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="diabetes" className="space-y-4 mt-4">
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="diabetesType">Tipo de diabetes</Label>
                    <Select value={diabetesType} onValueChange={setDiabetesType}>
                      <SelectTrigger id="diabetesType">
                        <SelectValue placeholder="Selecionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="type1">Diabetes Tipo 1</SelectItem>
                        <SelectItem value="type2">Diabetes Tipo 2</SelectItem>
                        <SelectItem value="gestational">Diabetes gestacional</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="dateOfDiagnosis">Data de diagnóstico</Label>
                    <Input
                      type="date"
                      id="dateOfDiagnosis"
                      value={dateOfDiagnosis}
                      onChange={(e) => setDateOfDiagnosis(e.target.value)}
                      min={birthDate || undefined}
                      max={today}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="insulinRoutine">Rotina de insulina</Label>
                    <Textarea
                      id="insulinRoutine"
                      value={insulinRoutine}
                      onChange={(e) => setInsulinRoutine(e.target.value)}
                      placeholder="Descreva a rotina e horários..."
                      rows={4}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="activityLevel">Nível de atividade</Label>
                    <Select value={activityLevel} onValueChange={setActivityLevel}>
                      <SelectTrigger id="activityLevel">
                        <SelectValue placeholder="Selecionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sedentary">Sedentário</SelectItem>
                        <SelectItem value="light">Leve (1-3 dias/semana)</SelectItem>
                        <SelectItem value="moderate">Moderado (3-5 dias/semana)</SelectItem>
                        <SelectItem value="active">Ativo (6-7 dias/semana)</SelectItem>
                        <SelectItem value="very_active">Muito ativo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="otherMedications">Outros medicamentos</Label>
                    <Textarea
                      id="otherMedications"
                      value={otherMedications}
                      onChange={(e) => setOtherMedications(e.target.value)}
                      placeholder="Liste outros medicamentos..."
                      rows={3}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="otherHealthConditions">Outras condições de saúde</Label>
                    <Textarea
                      id="otherHealthConditions"
                      value={otherHealthConditions}
                      onChange={(e) => setOtherHealthConditions(e.target.value)}
                      placeholder="Liste outras condições..."
                      rows={3}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>Objetivos de saúde</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        { value: 'blood_sugar_control', label: 'Controlo da glicemia' },
                        { value: 'weight_management', label: 'Gestão de peso' },
                        { value: 'medication_adherence', label: 'Adesão à medicação' },
                        { value: 'lifestyle_improvement', label: 'Melhorar estilo de vida' },
                        { value: 'other', label: 'Outro' },
                      ].map((option) => {
                        const isSelected = healthGoals.some(
                          (goal) => goal.category === option.value,
                        );
                        return (
                          <Button
                            key={option.value}
                            type="button"
                            variant={isSelected ? 'default' : 'outline'}
                            className="justify-start h-auto py-3 px-4"
                            onClick={() => {
                              if (isSelected) {
                                setHealthGoals(
                                  healthGoals.filter((goal) => goal.category !== option.value),
                                );
                              } else {
                                setHealthGoals([
                                  ...healthGoals,
                                  { category: option.value, other_text: null },
                                ]);
                              }
                            }}
                          >
                            <div
                              className={`mr-2 flex h-4 w-4 items-center justify-center rounded-sm border ${isSelected ? 'border-primary-foreground' : 'border-primary'}`}
                            >
                              {isSelected && <Check className="h-3 w-3" />}
                            </div>
                            {option.label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {healthGoals.some((goal) => goal.category === 'other') && (
                    <div className="grid gap-2">
                      <Label htmlFor="healthGoalOtherText">Descreva o objetivo "Outro"</Label>
                      <Textarea
                        id="healthGoalOtherText"
                        value={
                          healthGoals.find((goal) => goal.category === 'other')?.other_text || ''
                        }
                        onChange={(e) => {
                          const otherGoalIndex = healthGoals.findIndex(
                            (goal) => goal.category === 'other',
                          );
                          if (otherGoalIndex !== -1) {
                            const newGoals = [...healthGoals];
                            newGoals[otherGoalIndex] = {
                              category: 'other',
                              other_text: e.target.value,
                            };
                            setHealthGoals(newGoals);
                          } else {
                            setHealthGoals([
                              ...healthGoals,
                              { category: 'other', other_text: e.target.value },
                            ]);
                          }
                        }}
                        placeholder="Descreva o objetivo..."
                        rows={3}
                      />
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="alerts" className="space-y-4 mt-4">
                <div className="grid gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="criticalLowThreshold">Limite crítico baixo (mg/dL)</Label>
                      <Input
                        type="number"
                        id="criticalLowThreshold"
                        value={criticalLowThreshold}
                        onChange={(e) => setCriticalLowThreshold(e.target.value)}
                        placeholder="ex.: 70"
                        min="50"
                        max="100"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="criticalHighThreshold">Limite crítico alto (mg/dL)</Label>
                      <Input
                        type="number"
                        id="criticalHighThreshold"
                        value={criticalHighThreshold}
                        onChange={(e) => setCriticalHighThreshold(e.target.value)}
                        placeholder="ex.: 240"
                        min="150"
                        max="400"
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          {error && (
            <Alert variant="destructive" className="w-full">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="w-full border-green-500 text-green-700 bg-green-50">
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
          <div className="flex gap-4 w-full">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => navigate('/profile')}
            >
              Cancelar
            </Button>
            <Button type="submit" form="profile-form" className="w-full" disabled={saving}>
              {saving ? 'A guardar...' : 'Guardar perfil'}
            </Button>
          </div>
        </CardFooter>
      </Card>

      {showTipPopup && (
        <div className="fixed top-4 right-4 z-50 w-80 animate-in slide-in-from-top-2 fade-in duration-300">
          <Alert className="border-green-500 bg-green-50 shadow-lg">
            <div className="flex items-start gap-3">
              <Check className="h-5 w-5 text-green-600 mt-0.5" />
              <div className="flex-1">
                <h5 className="font-medium text-green-800 mb-1">Dica personalizada!</h5>
                <AlertDescription className="text-green-700">{diabetesTip}</AlertDescription>
              </div>
              <button
                onClick={() => setShowTipPopup(false)}
                className="text-green-500 hover:text-green-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </Alert>
        </div>
      )}
    </div>
  );
}
