import { useState, useEffect } from 'react';
import { apiKeysAPI } from '../services/api';
import type { APIKey, APIKeyCreate } from '../types';

const PROVIDERS = [
  { value: 'ollama', label: 'Ollama' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'claude', label: 'Claude' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'gemini', label: 'Gemini' },
];

export const APIKeyManagement: React.FC = () => {
  const [apiKeys, setAPIKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<APIKeyCreate>({
    provider: 'ollama',
    api_key: '',
    base_url: '',
    model_name: '',
  });

  useEffect(() => {
    loadAPIKeys();
  }, []);

  const loadAPIKeys = async () => {
    try {
      const data = await apiKeysAPI.getAll();
      setAPIKeys(data);
    } catch (err) {
      console.error('Failed to load API keys:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiKeysAPI.create(formData);
      await loadAPIKeys();
      setFormData({
        provider: 'ollama',
        api_key: '',
        base_url: '',
        model_name: '',
      });
      setShowForm(false);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create API key');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this API key?')) return;

    try {
      await apiKeysAPI.delete(id);
      await loadAPIKeys();
    } catch (err) {
      console.error('Failed to delete API key:', err);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>API Keys</h2>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add API Key'}
        </button>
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

      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            padding: '1.5rem',
            marginBottom: '1.5rem',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <h3 style={{ marginBottom: '1rem' }}>Add New API Key</h3>
          
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Provider</label>
            <select
              value={formData.provider}
              onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
              required
              style={{ width: '100%' }}
            >
              {PROVIDERS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>API Key</label>
            <input
              type="password"
              value={formData.api_key}
              onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
              required
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              Base URL (optional, for Ollama or custom endpoints)
            </label>
            <input
              type="text"
              value={formData.base_url}
              onChange={(e) => setFormData({ ...formData, base_url: e.target.value })}
              placeholder="http://localhost:11434"
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              Default Model Name (optional)
            </label>
            <input
              type="text"
              value={formData.model_name}
              onChange={(e) => setFormData({ ...formData, model_name: e.target.value })}
              placeholder="llama3"
              style={{ width: '100%' }}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add API Key'}
          </button>
        </form>
      )}

      <div>
        {apiKeys.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '2rem' }}>
            No API keys configured. Add one to get started!
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {apiKeys.map((key) => (
              <div
                key={key.id}
                style={{
                  padding: '1rem',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>
                    {key.provider}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>
                    {key.base_url && `URL: ${key.base_url}`}
                    {key.model_name && ` • Model: ${key.model_name}`}
                    {` • Added: ${new Date(key.created_at).toLocaleDateString()}`}
                  </div>
                </div>
                <button onClick={() => handleDelete(key.id)}>Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

