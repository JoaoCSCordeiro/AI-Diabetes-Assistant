import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFriends } from '../../services/friendService';
import { useAuth } from '../../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface FriendData {
  username: string;
  trophy_count: number;
}

const FriendList: React.FC = () => {
  const { user } = useAuth();
  const [friends, setFriends] = useState<FriendData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const data = await getFriends();
        // Sort by trophy count descending
        data.sort((a: FriendData, b: FriendData) => b.trophy_count - a.trophy_count);
        setFriends(data);
      } catch {
        setError('Falha ao obter lista de amigos.');
      } finally {
        setLoading(false);
      }
    };

    fetchFriends();
  }, []);

  if (loading) {
    return <div>A carregar...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Classificação</CardTitle>
      </CardHeader>
      <CardContent>
        {friends.length > 0 ? (
          <ul className="space-y-4">
            {friends.map((friend) => (
              <li
                key={friend.username}
                className={`flex justify-between items-center p-4 rounded-lg ${
                  friend.username === user?.username ? 'bg-blue-100' : 'bg-gray-50'
                }`}
              >
                <div className="font-bold text-lg">{friend.username}</div>
                <div className="flex items-center gap-4">
                  <div className="text-lg">
                    🏆 <span className="font-semibold">{friend.trophy_count}</span>
                  </div>
                  {friend.username !== user?.username && (
                    <Button asChild>
                      <Link to={`/friends/compare/${friend.username}`}>Comparar</Link>
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>Ainda não tem amigos para comparar.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default FriendList;
