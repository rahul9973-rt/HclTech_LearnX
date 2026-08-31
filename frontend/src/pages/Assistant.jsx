import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Plus, Trash2, Edit2, Check, X, MessageSquare } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const API = 'http://localhost:5000/api';

const Assistant = () => {
  const { userId, userProfile, addLearningPath } = useAppContext();

  // Local state
  const [isTyping, setIsTyping] = useState(false);

  // Conversation list
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]); // messages for active conversation

  // Input
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  // Rename state
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  // Hover state for conversation items
  const [hoveredId, setHoveredId] = useState(null);

  const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); };
  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  // Load conversation list on mount / user change
  useEffect(() => {
    if (userId) loadConversations();
  }, [userId]);

  const loadConversations = async () => {
    try {
      const res = await fetch(`${API}/conversations/${userId}`);
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch (e) { console.error(e); }
  };

  // Load a specific conversation's messages
  const openConversation = async (id) => {
    if (id === activeConversationId) return;
    setActiveConversationId(id);
    try {
      const res = await fetch(`${API}/conversation/${id}`);
      const data = await res.json();
      setMessages(data.conversation.messages || []);
    } catch (e) { console.error(e); }
  };

  // Start a fresh conversation
  const newChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    // Show the greeting as first message
    const name = userProfile?.name?.split(' ')[0] || userProfile?.name || '';
    const goal = userProfile?.activeGoal?.title || userProfile?.goals || '';
    const greetMsg = name
      ? `Hey ${name}! What do you want to work on today?`
      : `Hey! What do you want to work on today?`;
    setMessages([{ role: 'ai', text: greetMsg }]);
  };

  // Send a message
  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    const text = input.trim();
    setInput('');
    setIsTyping(true);

    // Optimistically add user message to UI
    setMessages(prev => [...prev, { role: 'user', text }]);

    try {
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, message: text, conversationId: activeConversationId }),
      });
      const data = await res.json();

      // Add AI reply
      setMessages(prev => [...prev, { role: 'ai', text: data.reply }]);

      // Update active conversation ID (new chat gets assigned an ID)
      if (data.conversationId && data.conversationId !== activeConversationId) {
        setActiveConversationId(data.conversationId);
      }

      // Refresh conversation list (title may have been auto-set)
      loadConversations();

      // Handle learning path if returned
      if (data.learningPath) {
        addLearningPath(data.learningPath);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "I'm having trouble connecting. Make sure the backend is running on port 5000." }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Rename handlers
  const startRename = (id, currentTitle) => {
    setRenamingId(id);
    setRenameValue(currentTitle);
  };

  const confirmRename = async (id) => {
    if (!renameValue.trim()) return cancelRename();
    try {
      await fetch(`${API}/conversation/${id}/rename`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: renameValue.trim() })
      });
      setConversations(prev => prev.map(c => c.id === id ? { ...c, title: renameValue.trim() } : c));
    } catch (e) { console.error(e); }
    cancelRename();
  };

  const cancelRename = () => { setRenamingId(null); setRenameValue(''); };

  const deleteConversation = async (id) => {
    try {
      await fetch(`${API}/conversation/${id}`, { method: 'DELETE' });
      setConversations(prev => prev.filter(c => c.id !== id));
      if (id === activeConversationId) newChat();
    } catch (e) { console.error(e); }
  };

  // Show greeting message if no conversation is open yet
  useEffect(() => {
    if (!activeConversationId && messages.length === 0 && userId) {
      newChat();
    }
  }, [userId, activeConversationId]);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) return 'Today';
    if (diff < 172800000) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Group conversations by date
  const groupedConvos = conversations.reduce((groups, c) => {
    const label = formatDate(c.updatedAt);
    if (!groups[label]) groups[label] = [];
    groups[label].push(c);
    return groups;
  }, {});

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', overflow: 'hidden', position: 'relative' }}>

      {/* ─── LEFT SIDEBAR: Conversation List ─── */}
      <div style={{
        width: '260px', flexShrink: 0, borderRight: '1px solid var(--border-color)',
        background: 'var(--bg-card)', display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        {/* New Chat Button */}
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
          <button
            onClick={newChat}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.625rem 0.875rem', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)', background: 'transparent',
              cursor: 'pointer', color: 'var(--text-primary)', fontSize: '0.875rem',
              fontWeight: 600, fontFamily: 'var(--font-body)', transition: 'background 0.15s'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-bg)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <Plus size={16} /> New Chat
          </button>
        </div>

        {/* Conversation List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
          {conversations.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <MessageSquare size={28} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
              <p>No chats yet. Start a conversation!</p>
            </div>
          ) : (
            Object.entries(groupedConvos).map(([label, convos]) => (
              <div key={label}>
                <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', padding: '0.75rem 0.5rem 0.25rem' }}>
                  {label}
                </p>
                {convos.map(c => (
                  <div
                    key={c.id}
                    onMouseEnter={() => setHoveredId(c.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => renamingId !== c.id && openConversation(c.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.5rem',
                      padding: '0.5rem 0.625rem', borderRadius: 'var(--radius-md)',
                      cursor: 'pointer', transition: 'background 0.1s',
                      background: c.id === activeConversationId ? 'var(--accent-bg)' : 'transparent',
                      border: c.id === activeConversationId ? '1px solid var(--border-color)' : '1px solid transparent',
                      marginBottom: '1px'
                    }}
                  >
                    {renamingId === c.id ? (
                      // Inline rename input
                      <div style={{ display: 'flex', flex: 1, gap: '0.25rem', alignItems: 'center' }} onClick={e => e.stopPropagation()}>
                        <input
                          autoFocus
                          value={renameValue}
                          onChange={e => setRenameValue(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') confirmRename(c.id); if (e.key === 'Escape') cancelRename(); }}
                          style={{
                            flex: 1, fontSize: '0.8rem', padding: '0.2rem 0.4rem',
                            border: '1px solid var(--border-color)', borderRadius: '4px',
                            background: 'var(--bg-color)', color: 'var(--text-primary)',
                            outline: 'none', fontFamily: 'var(--font-body)'
                          }}
                        />
                        <button onClick={() => confirmRename(c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', padding: '0.1rem' }}><Check size={13} /></button>
                        <button onClick={cancelRename} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.1rem' }}><X size={13} /></button>
                      </div>
                    ) : (
                      <>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.title}
                          </p>
                          {c.preview && (
                            <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '1px' }}>
                              {c.preview}
                            </p>
                          )}
                        </div>
                        {/* Action buttons on hover */}
                        {(hoveredId === c.id || c.id === activeConversationId) && (
                          <div style={{ display: 'flex', gap: '0.2rem', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                            <button
                              onClick={() => startRename(c.id, c.title)}
                              title="Rename"
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.2rem', borderRadius: '3px', display: 'flex', transition: 'color 0.15s' }}
                              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={() => deleteConversation(c.id)}
                              title="Delete"
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.2rem', borderRadius: '3px', display: 'flex', transition: 'color 0.15s' }}
                              onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      {/* ─── RIGHT: Chat Area ─── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg-color)' }}>

        {/* Header */}
        <header style={{ padding: '1.25rem 2rem', borderBottom: '1px solid var(--border-color)', flexShrink: 0 }}>
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Buddy</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.1rem 0 0' }}>Your personal AI learning mentor</p>
        </header>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {messages.map((msg, idx) => (
            <div key={idx} className="animate-fade-in" style={{
              display: 'flex', gap: '1rem', alignItems: 'flex-start',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
            }}>
              <div style={{
                width: '36px', height: '36px', flexShrink: 0, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: msg.role === 'user' ? 'var(--text-primary)' : 'var(--accent-bg)',
                color: msg.role === 'user' ? 'var(--bg-color)' : 'var(--text-primary)',
                border: msg.role === 'user' ? 'none' : '1px solid var(--border-color)',
              }}>
                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              <div style={{
                maxWidth: '72%', padding: '0.875rem 1.25rem',
                borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: msg.role === 'user' ? 'var(--text-primary)' : 'var(--bg-card)',
                color: msg.role === 'user' ? 'var(--bg-color)' : 'var(--text-primary)',
                border: msg.role === 'user' ? 'none' : '1px solid var(--border-color)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
              }}>
                <p style={{ margin: 0, lineHeight: 1.65, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{msg.text}</p>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="animate-fade-in" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid var(--border-color)', background: 'var(--accent-bg)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={18} />
              </div>
              <div style={{ padding: '1rem 1.25rem', borderRadius: '18px 18px 18px 4px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--text-muted)', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--text-muted)', display: 'inline-block', animation: 'pulse 1.5s infinite 0.2s' }} />
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--text-muted)', display: 'inline-block', animation: 'pulse 1.5s infinite 0.4s' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '1rem 2rem 1.5rem', borderTop: '1px solid var(--border-color)', flexShrink: 0 }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Ask Buddy anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={isTyping}
              style={{ flex: 1, padding: '0.875rem 1.25rem', borderRadius: '9999px', fontSize: '0.9rem' }}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={isTyping || !input.trim()}
              style={{ padding: '0 1.5rem', borderRadius: '9999px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Send size={16} /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Assistant;
