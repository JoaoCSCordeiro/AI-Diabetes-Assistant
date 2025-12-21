import React, { useState } from 'react';
import { sendFriendRequest } from '../../services/friendService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

const SendFriendRequest: React.FC = () => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!username) {
      setError('Por favor, introduza um nome de utilizador.');
      return;
    }

    try {
      await sendFriendRequest(username);
      setSuccess(`Pedido de amizade enviado para ${username}.`);
      setUsername('');
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Falha ao enviar pedido de amizade.');
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Adicionar Amigo</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Introduza o nome de utilizador"
            />
            <Button type="submit">Enviar Pedido</Button>
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

export default SendFriendRequest;
