import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getAllUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendFriendRequest = async (receiverId) => {
    try {
      await userAPI.sendFriendRequest(receiverId);
      fetchUsers(); // Refresh list
    } catch (error) {
      console.error('Error sending friend request:', error);
    }
  };

  const getButtonText = (status) => {
    switch (status) {
      case 'none': return 'Send Request';
      case 'sent': return 'Request Sent';
      case 'received': return 'Accept Request';
      case 'friends': return 'Friends';
      default: return 'Send Request';
    }
  };

  const getButtonColor = (status) => {
    switch (status) {
      case 'none': return 'bg-blue-500 hover:bg-blue-600';
      case 'sent': return 'bg-gray-400 cursor-not-allowed';
      case 'received': return 'bg-green-500 hover:bg-green-600';
      case 'friends': return 'bg-gray-400 cursor-not-allowed';
      default: return 'bg-blue-500 hover:bg-blue-600';
    }
  };

  if (loading) return <div className="p-4">Loading users...</div>;

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">All Users</h2>
      <div className="space-y-3">
        {users.map(user => (
          <div key={user._id} className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-semibold">{user.name}</h3>
              <p className="text-gray-600 text-sm">{user.email}</p>
            </div>
            <button
              onClick={() => user.status === 'none' && sendFriendRequest(user._id)}
              disabled={user.status !== 'none'}
              className={`px-4 py-2 text-white rounded ${getButtonColor(user.status)}`}
            >
              {getButtonText(user.status)} 
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserList;