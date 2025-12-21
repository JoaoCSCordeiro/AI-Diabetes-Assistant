import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import FriendList from './FriendList';
import FriendRequests from './FriendRequests';
import SendFriendRequest from './SendFriendRequest';

const FriendsPage: React.FC = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-4xl font-bold mb-8">Friends</h1>
      <Tabs defaultValue="friends">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="friends">My Friends</TabsTrigger>
          <TabsTrigger value="requests">Friend Requests</TabsTrigger>
          <TabsTrigger value="add">Add a Friend</TabsTrigger>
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
