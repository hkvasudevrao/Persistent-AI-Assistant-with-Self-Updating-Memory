const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || `Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  getMemories: () => request('/memories'),
  updateMemory: (id, input) =>
    request(`/memories/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  deleteMemory: (id) => request(`/memories/${id}`, { method: 'DELETE' }),
  getConversations: () => request('/conversations'),
  sendMessage: (message) =>
    request('/chat', { method: 'POST', body: JSON.stringify({ message }) }),
};
