import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { chatsAPI } from '../services/api';
import type { Chat } from '../types';
import { ChatInterface } from '../components/ChatInterface';
import { APIKeyManagement } from '../components/APIKeyManagement';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'chat' | 'api-keys'>('chat');

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <header style={{
        borderBottom: '1px solid var(--border-color)',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'var(--bg-secondary)',
      }}>
        <h1 style={{ fontSize: '1.5rem' }}>LLM Chat App</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: 'var(--text-tertiary)' }}>{user?.username}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <nav style={{
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        backgroundColor: 'var(--bg-secondary)',
      }}>
        <button
          onClick={() => setActiveTab('chat')}
          style={{
            padding: '1rem 2rem',
            border: 'none',
            borderBottom: activeTab === 'chat' ? '2px solid var(--text-primary)' : '2px solid transparent',
            backgroundColor: activeTab === 'chat' ? 'var(--bg-tertiary)' : 'transparent',
          }}
        >
          Chat
        </button>
        <button
          onClick={() => setActiveTab('api-keys')}
          style={{
            padding: '1rem 2rem',
            border: 'none',
            borderBottom: activeTab === 'api-keys' ? '2px solid var(--text-primary)' : '2px solid transparent',
            backgroundColor: activeTab === 'api-keys' ? 'var(--bg-tertiary)' : 'transparent',
          }}
        >
          API Keys
        </button>
      </nav>

      <main style={{ padding: '2rem' }}>
        {activeTab === 'chat' && <ChatInterface />}
        {activeTab === 'api-keys' && <APIKeyManagement />}
      </main>
    </div>
  );
};

