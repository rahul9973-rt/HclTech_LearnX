import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Save, LogOut, Trash2, Brain, User, Target, BookOpen, Clock, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_COLORS = {
  goal: '#3b82f6', skill: '#8b5cf6', preference: '#f59e0b',
  history: '#22c55e', struggle: '#ef4444', constraint: '#6b7280',
  project: '#06b6d4', feedback: '#f97316', behavior: '#ec4899', personal: '#14b8a6'
};

const Profile = () => {
  const { userProfile, setUserProfile, setUserId, userId } = useAppContext();
  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [memories, setMemories] = useState([]);
  const [memoryProfile, setMemoryProfile] = useState(null);
  const [loadingMemory, setLoadingMemory] = useState(false);
  const [serverProfile, setServerProfile] = useState(null); // fresh from DB
  const navigate = useNavigate();

  const handleLogout = () => {
    setUserId(null);
    navigate('/login');
  };

  const fetchMemories = async () => {
    if (!userId) return;
    setLoadingMemory(true);
    try {
      const res = await fetch(`http://localhost:5000/api/memory/${userId}`);
      const data = await res.json();
      setMemories(data.memories || []);
      setMemoryProfile(data.profile || null);
      // Also update server profile for Profile tab
      if (data.profile) setServerProfile(data.profile);
    } catch (e) {
      console.error('Failed to fetch memories', e);
    } finally {
      setLoadingMemory(false);
    }
  };

  // Fetch on mount to get fresh data from the server
  useEffect(() => {
    fetchMemories();
  }, [userId]);

  useEffect(() => {
    if (activeTab === 'memory') fetchMemories();
  }, [activeTab]);

  const handleDeleteMemory = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/memory/${id}`, { method: 'DELETE' });
      setMemories(prev => prev.filter(m => m.id !== id));
    } catch (e) {
      console.error('Delete failed', e);
    }
  };

  const tabStyle = (tab) => ({
    padding: '0.625rem 1.25rem',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.875rem',
    border: 'none',
    background: activeTab === tab ? 'var(--text-primary)' : 'transparent',
    color: activeTab === tab ? 'var(--bg-color)' : 'var(--text-muted)',
    transition: 'all 0.2s ease'
  });

  return (
    <div className="scrollable-area animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      <header style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>Your Profile</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', fontSize: '0.95rem' }}>Manage your preferences and see what the AI knows about you.</p>
        </div>
        <button onClick={handleLogout} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}>
          <LogOut size={16} /> Logout
        </button>
      </header>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--accent-bg)', padding: '0.25rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', width: 'fit-content' }}>
        <button style={tabStyle('profile')} onClick={() => setActiveTab('profile')}>
          <User size={14} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />Profile
        </button>
        <button style={tabStyle('memory')} onClick={() => setActiveTab('memory')}>
          <Brain size={14} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />What AI Knows
        </button>
      </div>

      {/* ─── PROFILE TAB ─── */}
      {activeTab === 'profile' && (
        <div className="card" style={{ padding: '2rem' }}>
          {loadingMemory && !serverProfile ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading profile...</div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.875rem' }}>Preferred Name</label>
                  <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{serverProfile?.name || userProfile.name || '—'}</p>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.875rem' }}>Active Goal</label>
                  <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{serverProfile?.activeGoal?.title || userProfile.activeGoal?.title || userProfile.goals || '—'}</p>
                </div>
                {(serverProfile?.activeGoal?.timeline || userProfile.activeGoal?.timeline) && (
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.875rem' }}>Timeline</label>
                    <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{serverProfile?.activeGoal?.timeline || userProfile.activeGoal?.timeline}</p>
                  </div>
                )}
                {(serverProfile?.activeGoal?.motivation || userProfile.activeGoal?.motivation) && (
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.875rem' }}>Motivation</label>
                    <p style={{ color: 'var(--text-secondary)', fontWeight: 500, fontStyle: 'italic' }}>"{serverProfile?.activeGoal?.motivation || userProfile.activeGoal?.motivation}"</p>
                  </div>
                )}
                {serverProfile?.educationOrRole && (
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.875rem' }}>Background</label>
                    <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{serverProfile.educationOrRole}</p>
                  </div>
                )}
              </div>
            </>
          )}

          <div style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'var(--accent-bg)', borderRadius: 'var(--radius-md)' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.75rem' }}>
              To update your profile, simply tell Buddy.
            </p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>
              For example: <em>"I changed my goal to machine learning engineer"</em> or <em>"I now have 10 hours per week to study"</em>.
              The AI will update your profile automatically.
            </p>
          </div>

          {/* Skills from server or context */}
          {((serverProfile?.skills?.length > 0) || (userProfile.skills?.length > 0)) && (
            <div style={{ marginTop: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '1rem', fontWeight: 600, fontSize: '0.875rem' }}>Skills</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {(serverProfile?.skills || userProfile.skills || []).map((s, i) => (
                  <span key={i} style={{
                    padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem',
                    border: '1px solid var(--border-color)', background: 'var(--bg-color)',
                    color: 'var(--text-secondary)', fontWeight: 500
                  }}>
                    {s.name} · {s.level}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(serverProfile?.preferences?.hoursPerWeek || userProfile.preferences?.hoursPerWeek) && (
            <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Clock size={16} color="var(--text-muted)" />
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <strong>{serverProfile?.preferences?.hoursPerWeek || userProfile.preferences?.hoursPerWeek} hours/week</strong> available for learning
              </span>
            </div>
          )}

          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <button
              onClick={handleLogout}
              className="btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      )}

      {/* ─── MEMORY TAB ─── */}
      {activeTab === 'memory' && (
        <div>
          {loadingMemory ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading...</div>
          ) : (
            <>
              {/* Quick profile summary */}
              {memoryProfile && (
                <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Brain size={16} /> What I know about you
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.875rem' }}>
                    {memoryProfile.activeGoal?.title && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Target size={14} color="var(--text-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
                        <div><strong>Goal:</strong> {memoryProfile.activeGoal.title}</div>
                      </div>
                    )}
                    {memoryProfile.educationOrRole && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <User size={14} color="var(--text-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
                        <div><strong>Background:</strong> {memoryProfile.educationOrRole}</div>
                      </div>
                    )}
                    {memoryProfile.preferences?.hoursPerWeek && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Clock size={14} color="var(--text-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
                        <div><strong>Available:</strong> {memoryProfile.preferences.hoursPerWeek} hrs/week</div>
                      </div>
                    )}
                    {memoryProfile.preferences?.learningStyle?.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Zap size={14} color="var(--text-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
                        <div><strong>Style:</strong> {memoryProfile.preferences.learningStyle.join(', ')}</div>
                      </div>
                    )}
                  </div>

                  {memoryProfile.skills?.length > 0 && (
                    <div style={{ marginTop: '1rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <BookOpen size={14} color="var(--text-muted)" />
                        <strong style={{ fontSize: '0.875rem' }}>Skills</strong>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {memoryProfile.skills.map((s, i) => (
                          <span key={i} style={{ fontSize: '0.78rem', padding: '0.2rem 0.6rem', borderRadius: '999px', background: 'var(--accent-bg)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}>
                            {s.name} ({s.level}) {s.source === 'self-reported' && '·'}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Memories list */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Conversation memories ({memories.length})
                </h3>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>Delete any fact you want the AI to forget</p>
              </div>

              {memories.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  <Brain size={40} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                  <p>No memories yet. Have a conversation with Buddy to build your profile.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {memories.map(m => (
                    <div key={m.id} className="card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                      <span style={{
                        fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                        padding: '0.2rem 0.6rem', borderRadius: '999px', whiteSpace: 'nowrap',
                        background: `${CATEGORY_COLORS[m.category] || '#888'}20`,
                        color: CATEGORY_COLORS[m.category] || 'var(--text-muted)',
                        border: `1px solid ${CATEGORY_COLORS[m.category] || '#888'}40`,
                        flexShrink: 0
                      }}>
                        {m.category}
                      </span>
                      <p style={{ margin: 0, flex: 1, fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{m.fact}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{m.confidence}</span>
                        <button
                          onClick={() => handleDeleteMemory(m.id)}
                          title="Forget this"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.2rem', display: 'flex', borderRadius: '4px', transition: 'color 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;
