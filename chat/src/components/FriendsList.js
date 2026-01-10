import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';

const FriendsList = () => {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    try {
      const response = await userAPI.getFriends();
      setFriends(response.data);
    } catch (error) {
      console.error('Error fetching friends:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-4">Loading friends...</div>;

  if (friends.length === 0) {
    return (
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">Friends</h2>
        <p className="text-gray-600">No friends yet</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Friends ({friends.length})</h2>
      <div className="space-y-3">
        {friends.map(friend => (
          <div key={friend._id} className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-semibold">{friend.name}</h3>
              <p className="text-gray-600 text-sm">{friend.email}</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-600 text-sm">✓ Friends</span>
              <button className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                Chat
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FriendsList;