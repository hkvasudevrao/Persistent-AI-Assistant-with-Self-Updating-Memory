import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Brain, Check, Loader2, PenLine, Send, Trash2, User, X } from 'lucide-react';
import { api } from './api.js';

const starterMessage = {
  role: 'assistant',
  content: 'Hello. Tell me what you are working on, what you prefer, or ask me anything.',
};

export function App() {
  const [messages, setMessages] = useState([starterMessage]);
  const [memories, setMemories] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const messageEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    void loadInitialData();
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadInitialData() {
    try {
      const [memoryData, conversationData] = await Promise.all([
        api.getMemories(),
        api.getConversations(),
      ]);

      setMemories(memoryData);
      if (conversationData.length > 0) {
        setMessages([
          starterMessage,
          ...conversationData.flatMap((conversation) => [
            { role: 'user', content: conversation.userMessage },
            { role: 'assistant', content: conversation.assistantResponse },
          ]),
        ]);
      }
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setError('');
    setInput('');
    setIsSending(true);
    setMessages((current) => [...current, { role: 'user', content: trimmed }]);

    try {
      const result = await api.sendMessage(trimmed);
      setMessages((current) => [...current, { role: 'assistant', content: result.message }]);
      const nextMemories = await api.getMemories();
      setMemories(nextMemories);
    } catch (sendError) {
      setError(sendError.message);
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: 'I could not reach the local AI service. Check the backend and Ollama.' },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  async function handleMemorySave(id, updates) {
    const updated = await api.updateMemory(id, updates);
    setMemories((current) => current.map((memory) => (memory._id === id ? updated : memory)));
  }

  async function handleMemoryDelete(id) {
    await api.deleteMemory(id);
    setMemories((current) => current.filter((memory) => memory._id !== id));
  }

  const groupedMemories = useMemo(() => {
    return memories.reduce((groups, memory) => {
      groups[memory.category] ||= [];
      groups[memory.category].push(memory);
      return groups;
    }, {});
  }, [memories]);

  return (
    <main className="shell">
      <section className="chat-panel" aria-label="Conversation">
        <header className="topbar">
          <div>
            <h1>AI Memory Assistant</h1>
            <p>Local Ollama chat with persistent MongoDB memory</p>
          </div>
          <div className="status-pill">
            <Brain size={16} />
            {memories.length} memories
          </div>
        </header>

        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}

        <div className="message-list">
          {messages.map((message, index) => (
            <ChatBubble key={`${message.role}-${index}`} message={message} />
          ))}
          {isSending && (
            <div className="message assistant">
              <div className="avatar">
                <Loader2 size={17} className="spin" />
              </div>
              <div className="bubble">Thinking locally...</div>
            </div>
          )}
          <div ref={messageEndRef} />
        </div>

        <form className="composer" onSubmit={handleSubmit} onClick={() => inputRef.current?.focus()}>
          <textarea
            ref={inputRef}
            aria-label="Message"
            autoFocus
            name="message"
            spellCheck="true"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void handleSubmit(event);
              }
            }}
            placeholder="Ask a question or say: My favorite editor is VS Code"
            rows={2}
          />
          <button type="submit" disabled={isSending || !input.trim()} aria-label="Send message">
            {isSending ? <Loader2 className="spin" size={20} /> : <Send size={20} />}
          </button>
        </form>
      </section>

      <aside className="memory-panel" aria-label="Stored memories">
        <div className="memory-header">
          <div>
            <h2>Stored Memories</h2>
            <p>View, edit, or remove active memories.</p>
          </div>
        </div>

        <div className="memory-list">
          {memories.length === 0 && (
            <div className="empty-state">
              <Brain size={24} />
              Memories appear when trigger phrases match.
            </div>
          )}

          {Object.entries(groupedMemories).map(([category, items]) => (
            <section className="memory-group" key={category}>
              <h3>{category}</h3>
              {items.map((memory) => (
                <MemoryCard
                  key={memory._id}
                  memory={memory}
                  onSave={handleMemorySave}
                  onDelete={handleMemoryDelete}
                />
              ))}
            </section>
          ))}
        </div>
      </aside>
    </main>
  );
}

function ChatBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`message ${isUser ? 'user' : 'assistant'}`}>
      <div className="avatar">{isUser ? <User size={17} /> : <Bot size={17} />}</div>
      <div className="bubble">{message.content}</div>
    </div>
  );
}

function MemoryCard({ memory, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(memory.value);
  const [isBusy, setIsBusy] = useState(false);

  async function save() {
    setIsBusy(true);
    try {
      await onSave(memory._id, { value: draft });
      setIsEditing(false);
    } finally {
      setIsBusy(false);
    }
  }

  async function remove() {
    setIsBusy(true);
    try {
      await onDelete(memory._id);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <article className="memory-card">
      <div className="memory-meta">
        <span>{memory.key}</span>
        <span>{Math.round(memory.confidence * 100)}%</span>
      </div>

      {isEditing ? (
        <input value={draft} onChange={(event) => setDraft(event.target.value)} autoFocus />
      ) : (
        <p>{memory.value}</p>
      )}

      <div className="memory-actions">
        {isEditing ? (
          <>
            <button type="button" onClick={save} disabled={isBusy || !draft.trim()} aria-label="Save memory">
              <Check size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(memory.value);
                setIsEditing(false);
              }}
              disabled={isBusy}
              aria-label="Cancel edit"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setIsEditing(true)} disabled={isBusy} aria-label="Edit memory">
              <PenLine size={16} />
            </button>
            <button type="button" onClick={remove} disabled={isBusy} aria-label="Delete memory">
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
