import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import FriendList from './FriendList';
import FriendRequests from './FriendRequests';
import SendFriendRequest from './SendFriendRequest';

const FriendsPage: React.FC = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-4xl font-bold mb-8">Amigos</h1>
      <Tabs defaultValue="friends">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="friends">Meus Amigos</TabsTrigger>
          <TabsTrigger value="requests">Pedidos de Amizade</TabsTrigger>
          <TabsTrigger value="add">Adicionar Amigo</TabsTrigger>
        </TabsList>
        <TabsContent value="friends">
          <FriendList />
        </TabsContent>
        <TabsContent value="requests">
          <FriendRequests />
        </TabsContent>
        <TabsContent value="add">
          <SendFriendRequest />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FriendsPage;
