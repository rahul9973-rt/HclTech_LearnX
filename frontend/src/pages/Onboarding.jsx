import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';

const SKILLS_LIST = ['Python', 'JavaScript', 'Java', 'C++', 'SQL', 'Excel', 'Statistics', 'Mathematics', 'Machine Learning', 'Deep Learning', 'NLP', 'Cloud', 'Data Analysis', 'React', 'Node.js', 'Docker'];
const LEVELS = ['None', 'Beginner', 'Intermediate', 'Advanced'];
const LEARNING_STYLES = [
  { id: 'projects', label: 'Building projects' },
  { id: 'videos', label: 'Watching videos' },
  { id: 'reading', label: 'Reading articles/books' },
  { id: 'exercises', label: 'Doing exercises' },
  { id: 'interactive', label: 'Interactive platforms' },
];

function Onboarding() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 0: Basic info
  const [preferredName, setPreferredName] = useState('');
  const [educationOrRole, setEducationOrRole] = useState('');

  // Step 1: Goal
  const [goal, setGoal] = useState('');
  const [motivation, setMotivation] = useState('');
  const [timeline, setTimeline] = useState('');

  // Step 2: Skills
  const [selectedSkills, setSelectedSkills] = useState({}); // { Python: 'Intermediate', ... }

  // Step 3: Preferences
  const [hoursPerWeek, setHoursPerWeek] = useState('');
  const [learningStyle, setLearningStyle] = useState([]);

  const { userId, setUserProfile, greetUser } = useAppContext();
  const navigate = useNavigate();

  const steps = ['About You', 'Your Goal', 'Your Skills', 'How You Learn'];

  const toggleSkill = (skill) => {
    setSelectedSkills(prev => {
      if (prev[skill]) {
        const updated = { ...prev };
        delete updated[skill];
        return updated;
      }
      return { ...prev, [skill]: 'Beginner' };
    });
  };

  const setSkillLevel = (skill, level) => {
    setSelectedSkills(prev => ({ ...prev, [skill]: level }));
  };

  const toggleStyle = (id) => {
    setLearningStyle(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const canProceed = () => {
    if (step === 0) return preferredName.trim().length > 0;
    if (step === 1) return goal.trim().length > 0;
    if (step === 2) return true; // Skills optional
    if (step === 3) return true;
    return false;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      if (!userId) throw new Error('User ID not found. Please log in again.');

      const skills = Object.entries(selectedSkills).map(([name, level]) => ({ name, level }));

      const response = await fetch('http://localhost:5000/api/user/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          preferredName: preferredName.trim(),
          educationOrRole: educationOrRole.trim(),
          goal: goal.trim(),
          motivation: motivation.trim(),
          timeline: timeline.trim(),
          skills,
          hoursPerWeek: hoursPerWeek ? parseInt(hoursPerWeek) : null,
          learningStyle
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to complete onboarding');

      const profile = {
        name: data.user.name,
        activeGoal: data.user.activeGoal,
        skills: data.user.skills,
        preferences: data.user.preferences,
        goals: data.user.activeGoal?.title || ''
      };
      setUserProfile(profile);

      // First-time greeting by name
      const firstName = profile.name?.split(' ')[0] || profile.name;
      const goalTitle = profile.activeGoal?.title;
      const firstTimeMsg = goalTitle
        ? `Hey ${firstName}! I'm Buddy, your personal learning mentor. I've set up your profile — your goal is to become a ${goalTitle}. Let's build a path that gets you there. What do you want to start with?`
        : `Hey ${firstName}! I'm Buddy, your personal learning mentor. Your profile is all set. What do you want to work on first?`;
      greetUser.__override = firstTimeMsg; // pass the custom message
      // Use setChatHistory directly via a slight workaround
      greetUser(firstName, goalTitle, firstTimeMsg);

      navigate('/assistant');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '0.875rem 1.25rem', fontSize: '1rem',
    border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)',
    background: 'var(--bg-color)', color: 'var(--text-primary)', outline: 'none',
    transition: 'border-color 0.2s', boxSizing: 'border-box',
    fontFamily: 'var(--font-body)'
  };

  const labelStyle = {
    display: 'block', marginBottom: '0.5rem', fontWeight: 600,
    fontSize: '0.9rem', color: 'var(--text-primary)'
  };

  return (
    <div className="scrollable-area" style={{
      display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
      minHeight: '100%', padding: '3rem 1rem'
    }}>
      <div style={{ width: '100%', maxWidth: '580px' }}>

        {/* Progress bar */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            {steps.map((s, i) => (
              <span key={i} style={{
                fontSize: '0.75rem', fontWeight: 600,
                color: i <= step ? 'var(--text-primary)' : 'var(--text-muted)'
              }}>{s}</span>
            ))}
          </div>
          <div style={{ height: '4px', background: 'var(--accent-bg)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{
              height: '100%', background: 'var(--text-primary)',
              width: `${((step) / (steps.length - 1)) * 100}%`,
              transition: 'width 0.4s ease', borderRadius: '999px'
            }} />
          </div>
        </div>

        <div className="card" style={{ padding: '2.5rem' }}>

          {error && (
            <div style={{ color: 'var(--danger)', marginBottom: '1.5rem', padding: '0.75rem 1rem', background: '#fef2f2', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          {/* STEP 0 — About You */}
          {step === 0 && (
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>Let's get started</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
                Just the basics — the AI will learn the rest through conversation.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label style={labelStyle}>What should I call you? *</label>
                  <input style={inputStyle} type="text" placeholder="Your preferred name" value={preferredName} onChange={e => setPreferredName(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>What's your current background? <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                  <input style={inputStyle} type="text" placeholder="e.g. Final year CS student, Backend developer, Career switcher" value={educationOrRole} onChange={e => setEducationOrRole(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* STEP 1 — Goal */}
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>What are you aiming for?</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
                Be as specific or as exploratory as you like — we can refine it later.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label style={labelStyle}>What's your main goal? *</label>
                  <input style={inputStyle} type="text" placeholder="e.g. Become an AI engineer, Get a data science job, Learn web development" value={goal} onChange={e => setGoal(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Why do you want this? <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional but very helpful)</span></label>
                  <input style={inputStyle} type="text" placeholder="e.g. Career change, passion project, promotion, research" value={motivation} onChange={e => setMotivation(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Target timeline <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                  <input style={inputStyle} type="text" placeholder="e.g. 6 months, 1 year, no rush" value={timeline} onChange={e => setTimeline(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 — Skills */}
          {step === 2 && (
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>What do you already know?</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
                Select skills you have and rate your level. The AI will verify these through conversation.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {SKILLS_LIST.map(skill => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    style={{
                      padding: '0.4rem 0.9rem', borderRadius: '999px', fontSize: '0.85rem', cursor: 'pointer',
                      border: selectedSkills[skill] ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                      background: selectedSkills[skill] ? 'var(--text-primary)' : 'transparent',
                      color: selectedSkills[skill] ? 'var(--bg-color)' : 'var(--text-secondary)',
                      fontWeight: 500, transition: 'all 0.15s ease'
                    }}
                  >
                    {skill}
                  </button>
                ))}
              </div>

              {Object.keys(selectedSkills).length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Rate your level</p>
                  {Object.entries(selectedSkills).map(([skill, level]) => (
                    <div key={skill} style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      <span style={{ minWidth: '120px', fontSize: '0.9rem', fontWeight: 600 }}>{skill}</span>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        {LEVELS.map(l => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => setSkillLevel(skill, l)}
                            style={{
                              padding: '0.25rem 0.6rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', cursor: 'pointer',
                              border: level === l ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                              background: level === l ? 'var(--text-primary)' : 'transparent',
                              color: level === l ? 'var(--bg-color)' : 'var(--text-muted)',
                              fontWeight: level === l ? 700 : 400
                            }}
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 3 — How You Learn */}
          {step === 3 && (
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>How do you learn best?</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
                This shapes recommendations and how I explain things to you.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label style={labelStyle}>Preferred learning style <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(pick all that apply)</span></label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {LEARNING_STYLES.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleStyle(s.id)}
                        style={{
                          padding: '0.5rem 1rem', borderRadius: '999px', fontSize: '0.875rem', cursor: 'pointer',
                          border: learningStyle.includes(s.id) ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                          background: learningStyle.includes(s.id) ? 'var(--text-primary)' : 'transparent',
                          color: learningStyle.includes(s.id) ? 'var(--bg-color)' : 'var(--text-secondary)',
                          display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 500
                        }}
                      >
                        {learningStyle.includes(s.id) && <CheckCircle size={14} />}
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>How many hours per week can you realistically study?</label>
                  <input
                    style={{ ...inputStyle, width: '160px' }}
                    type="number"
                    min="1" max="80"
                    placeholder="e.g. 7"
                    value={hoursPerWeek}
                    onChange={e => setHoursPerWeek(e.target.value)}
                  />
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                    Be realistic — this helps avoid overloaded roadmaps.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem', justifyContent: 'space-between' }}>
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                className="btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <ChevronLeft size={16} /> Back
              </button>
            ) : <div />}

            {step < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep(s => s + 1)}
                className="btn-primary"
                disabled={!canProceed()}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                Continue <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="btn-primary"
                disabled={loading}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                {loading ? 'Setting up...' : 'Start Learning →'}
              </button>
            )}
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1.5rem' }}>
          You can update all of this anytime from your Profile page.
        </p>
      </div>
    </div>
  );
}

export default Onboarding;
