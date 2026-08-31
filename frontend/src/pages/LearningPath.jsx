import { useAppContext } from '../context/AppContext';
import { CheckCircle, Circle, Lock, ArrowRight, BrainCircuit, Trash2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const LearningPath = () => {
  const { learningPath, setLearningPath, learningPaths, deleteLearningPath } = useAppContext();

  if (learningPaths.length === 0) {
    return (
      <div className="scrollable-area animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', height: '100%', maxWidth: '1000px', margin: '0 auto' }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          <BrainCircuit size={100} strokeWidth={1.5} />
        </div>
        <h1 className="heading-lg" style={{ borderBottom: 'none', fontSize: '2rem' }}>No Path Generated Yet</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 3rem', fontSize: '1.1rem' }}>
          Your personalized roadmap is waiting. Chat with Buddy to establish your goals and we'll generate a custom path just for you.
        </p>
        <Link to="/assistant" className="btn-primary animate-pulse-glow" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>Generate Path with AI <ArrowRight size={24} /></Link>
      </div>
    );
  }

  return (
    <div className="scrollable-area animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '0', height: '100%' }}>

      {/* LEFT: Path History Sidebar */}
      <div style={{ borderRight: '1px solid var(--border-color)', padding: '2rem 1.5rem', overflowY: 'auto', background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 700 }}>Saved Paths</h3>
          <span style={{ background: 'var(--accent-bg)', color: 'var(--text-secondary)', borderRadius: '999px', fontSize: '0.75rem', padding: '0.15rem 0.6rem', fontWeight: 600 }}>{learningPaths.length}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {learningPaths.map(path => (
            <div
              key={path.id}
              onClick={() => setLearningPath(path)}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                border: learningPath?.id === path.id ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                background: learningPath?.id === path.id ? 'var(--accent-bg)' : 'transparent',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
            >
              <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>{path.title}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                <Clock size={12} />
                <span>{path.createdAt}</span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); deleteLearningPath(path.id); }}
                title="Delete this path"
                style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.2rem', borderRadius: '4px', display: 'flex', alignItems: 'center', transition: 'color 0.2s ease' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <Link to="/assistant" className="btn-secondary" style={{ marginTop: '2rem', width: '100%', justifyContent: 'center', fontSize: '0.875rem' }}>
          + Generate New Path
        </Link>
      </div>

      {/* RIGHT: Active Path Detail */}
      {learningPath && (
        <div style={{ overflowY: 'auto', padding: '3rem' }}>
          <header style={{ marginBottom: '3rem', paddingBottom: '2rem', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
              <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: 700 }}>{learningPath.title}</h1>
              <span style={{ padding: '0.2rem 0.75rem', background: 'var(--text-primary)', color: 'var(--bg-color)', fontWeight: 600, borderRadius: 'var(--radius-sm)', fontSize: '0.75rem' }}>AI Generated</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: 0 }}>{learningPath.description}</p>
          </header>

          <div style={{ position: 'relative', paddingLeft: '2rem' }}>
            <div style={{ position: 'absolute', left: '0.75rem', top: '1rem', bottom: '1rem', width: '2px', background: 'var(--border-color)', zIndex: 0 }}></div>

            {learningPath.milestones.map((milestone, idx) => (
              <div key={milestone.id || idx} style={{ position: 'relative', zIndex: 1, marginBottom: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginLeft: '-1.25rem',
                    color: milestone.status === 'completed' ? '#fff' : milestone.status === 'in-progress' ? '#fff' : 'var(--text-muted)',
                    background: milestone.status === 'completed' ? '#22c55e' : milestone.status === 'in-progress' ? 'var(--text-primary)' : 'var(--accent-bg)',
                    border: '2px solid var(--border-color)',
                  }}>
                    {milestone.status === 'completed' ? <CheckCircle size={20} /> : milestone.status === 'in-progress' ? <Circle size={20} /> : <Lock size={16} />}
                  </div>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Step {idx + 1}: {milestone.title}</h2>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0.2rem 0.6rem', borderRadius: '999px', background: milestone.status === 'in-progress' ? 'rgba(0,0,0,0.1)' : 'var(--accent-bg)', color: 'var(--text-secondary)' }}>
                    {milestone.status}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem', paddingLeft: '1rem' }}>
                  {milestone.courses.map((course, cIdx) => (
                    <div key={course.id || cIdx} className="card" style={{ opacity: milestone.status === 'locked' ? 0.55 : 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>{course.name}</h3>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-sm)', whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>{course.duration}</span>
                      </div>

                      <div style={{ background: 'var(--bg-sidebar)', padding: '1rem', marginBottom: '1.25rem', borderLeft: '3px solid var(--border-color)', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0' }}>
                        <p style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem', color: 'var(--text-muted)' }}>AI Reasoning</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>{course.reason}</p>
                      </div>

                      <button className="btn-secondary" style={{ width: '100%' }} disabled={milestone.status === 'locked'}>
                        {milestone.status === 'locked' ? '🔒 Locked' : 'View Course →'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningPath;

