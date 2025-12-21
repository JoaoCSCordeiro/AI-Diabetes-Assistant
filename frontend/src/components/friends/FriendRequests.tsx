import React, { useState, useEffect } from 'react';
import { getReceivedFriendRequests, respondToFriendRequest } from '../../services/friendService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const FriendRequests: React.FC = () => {
  const [requests, setRequests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await getReceivedFriendRequests();
      setRequests(data);
    } catch {
      setError('Falha ao obter pedidos de amizade.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleResponse = async (username: string, action: 'accept' | 'decline') => {
    try {
      await respondToFriendRequest(username, action);
      // Refresh the list after responding
      fetchRequests();
    } catch {
      setError(`Falha ao ${action === 'accept' ? 'aceitar' : 'rejeitar'} o pedido de amizade.`);
    }
  };

  if (loading) {
    return <div>A carregar...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pedidos Pendentes</CardTitle>
      </CardHeader>
      <CardContent>
        {requests.length > 0 ? (
          <ul className="space-y-4">
            {requests.map((request) => (
              <li key={request} className="flex justify-between items-center p-4 rounded-lg bg-gray-50">
                <span className="font-semibold">{request}</span>
                <div className="flex gap-2">
                  <Button onClick={() => handleResponse(request, 'accept')} variant="default">
                    Aceitar
                  </Button>
                  <Button onClick={() => handleResponse(request, 'decline')} variant="destructive">
                    Rejeitar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>Não tem pedidos de amizade pendentes.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default FriendRequests;
