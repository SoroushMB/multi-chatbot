import { useState, useEffect, useRef } from 'react';
import { chatsAPI } from '../services/api';
import type { Chat } from '../types';

const PROVIDERS = [
  { value: 'ollama', label: 'Ollama' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'claude', label: 'Claude' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'gemini', label: 'Gemini' },
];

const DEFAULT_MODELS: Record<string, string> = {
  ollama: 'llama3',
  openai: 'gpt-4',
  claude: 'claude-3-5-sonnet-20241022',
  openrouter: 'openai/gpt-4',
  gemini: 'gemini-pro',
};

export const ChatInterface: React.FC = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [question, setQuestion] = useState('');
  const [provider, setProvider] = useState('ollama');
  const [model, setModel] = useState(DEFAULT_MODELS.ollama);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats]);

  const loadChats = async () => {
    try {
      const data = await chatsAPI.getAll();
      setChats(data);
    } catch (err) {
      console.error('Failed to load chats:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;

    setError('');
    setLoading(true);

    try {
      const newChat = await chatsAPI.create({
        provider,
        model_name: model,
        question: question.trim(),
      });
      setChats((prev) => [newChat, ...prev]);
      setQuestion('');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await chatsAPI.exportCSV();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chats_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export chats:', err);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>Chat</h2>
        <button onClick={handleExport}>Export CSV</button>
      </div>

      {error && (
        <div style={{
          padding: '0.75rem',
          marginBottom: '1rem',
          backgroundColor: 'var(--bg-tertiary)',
          border: '1px solid var(--error)',
          color: 'var(--error)',
        }}>
          {error}
        </div>
      )}

      <div style={{
        marginBottom: '1rem',
        display: 'flex',
        gap: '1rem',
        flexWrap: 'wrap',
      }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>Provider</label>
          <select
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value);
              setModel(DEFAULT_MODELS[e.target.value] || '');
            }}
          >
            {PROVIDERS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>Model</label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="Model name"
            style={{ minWidth: '200px' }}
          />
        </div>
      </div>

      <div style={{
        height: '60vh',
        overflowY: 'auto',
        border: '1px solid var(--border-color)',
        padding: '1rem',
        marginBottom: '1rem',
        backgroundColor: 'var(--bg-secondary)',
      }}>
        {chats.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '2rem' }}>
            No chats yet. Start a conversation!
          </div>
        ) : (
          chats.map((chat) => (
            <div
              key={chat.id}
              style={{
                marginBottom: '1.5rem',
                padding: '1rem',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-tertiary)',
              }}
            >
              <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-tertiary)',
                marginBottom: '0.5rem',
              }}>
                {chat.provider} / {chat.model_name} • {new Date(chat.created_at).toLocaleString()}
              </div>
              <div style={{ marginBottom: '0.75rem', fontWeight: 'bold' }}>
                Q: {chat.question}
              </div>
              <div style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                A: {chat.answer}
              </div>
            </div>
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question..."
            rows={3}
            style={{
              flex: 1,
              resize: 'vertical',
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleSubmit(e);
              }
            }}
          />
          <button type="submit" disabled={loading || !question.trim()}>
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
};

