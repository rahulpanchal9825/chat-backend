import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';

const PendingRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      const response = await userAPI.getPendingRequests();
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching pending requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (requestId, action) => {
    try {
      await userAPI.updateFriendRequest(requestId, action);
      fetchPendingRequests(); // Refresh list
    } catch (error) {
      console.error(`Error ${action}ing request:`, error);
    }
  };

  if (loading) return <div className="p-4">Loading requests...</div>;

  if (requests.length === 0) {
    return (
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">Pending Requests</h2>
        <p className="text-gray-600">No pending friend requests</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Pending Requests</h2>
      <div className="space-y-3">
        {requests.map(request => (
          <div key={request._id} className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <h3 className="font-semibold">{request.sender.name}</h3>
              <p className="text-gray-600 text-sm">{request.sender.email}</p>
            </div>
            <div className="space-x-2">
              <button
                onClick={() => handleRequest(request._id, 'accept')}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Accept
              </button>
              <button
                onClick={() => handleRequest(request._id, 'reject')}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PendingRequests;