import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getFriendTrophies } from '../../services/friendService';
import { getAchievements } from '../../services/achievementService';

interface Trophy {
  name: string;
  description: string;
  awarded_at: string;
}

interface TrophyResponse {
  trophies: Trophy[];
}

const TrophyComparePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const [myTrophies, setMyTrophies] = useState<Trophy[]>([]);
  const [friendTrophies, setFriendTrophies] = useState<Trophy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrophies = async () => {
      try {
        if (username) {
          const friendData: TrophyResponse = await getFriendTrophies(username);
          setFriendTrophies(friendData.trophies);
        }
        const myData: TrophyResponse = await getAchievements();
        setMyTrophies(myData.trophies);
      } catch {
        setError('Falha ao obter troféus.');
      } finally {
        setLoading(false);
      }
    };

    fetchTrophies();
  }, [username]);

  if (loading) {
    return <div>A carregar...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  const allTrophyNames = Array.from(
    new Set([...myTrophies.map((t) => t.name), ...friendTrophies.map((t) => t.name)])
  );

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-4xl font-bold mb-8">Comparação de Troféus com {username}</h1>
      <div className="grid grid-cols-3 gap-4 text-center">
        <h2 className="text-2xl font-bold">Troféu</h2>
        <h2 className="text-2xl font-bold">Tu</h2>
        <h2 className="text-2xl font-bold">{username}</h2>
      </div>
      {allTrophyNames.map((name) => (
        <div key={name} className="grid grid-cols-3 gap-4 items-center text-center mt-4 p-2 border-b">
          <p>{name}</p>
          <div>{myTrophies.some((t) => t.name === name) ? '🏆' : '❌'}</div>
          <div>{friendTrophies.some((t) => t.name === name) ? '🏆' : '❌'}</div>
        </div>
      ))}
    </div>
  );
};

export default TrophyComparePage;
