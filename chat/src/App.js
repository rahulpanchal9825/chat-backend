import React, { useState } from 'react';
import UserList from './components/UserList';
import PendingRequests from './components/PendingRequests';
import FriendsList from './components/FriendsList';

const App = () => {
  const [activeTab, setActiveTab] = useState('users');

  const tabs = [
    { id: 'users', label: 'All Users', component: UserList },
    { id: 'pending', label: 'Pending Requests', component: PendingRequests },
    { id: 'friends', label: 'Friends', component: FriendsList }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || UserList;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex space-x-8">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-4xl mx-auto">
        <ActiveComponent />
      </main>
    </div>
  );
};

export default App;