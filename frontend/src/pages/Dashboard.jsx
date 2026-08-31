import { Trophy, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { userProfile, learningPath, learningPaths, userId, stats, simulateStudySession } = useAppContext();
  const { progress, timeSpent, streak, milestonesCompleted } = stats;

  if (!userId) {
    return (
      <div className="scrollable-area animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingTop: '10vh' }}>
        <h1 className="heading-lg" style={{ fontSize: '4rem', marginBottom: '1.5rem', border: 'none' }}>
          Master Your Path
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.5rem', maxWidth: '700px', marginBottom: '3rem', lineHeight: '1.6' }}>
          LearnX is your personal AI learning assistant. It analyzes your goals, current experience, and interests to generate a highly customized learning curriculum.
        </p>
        
        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '4rem' }}>
          <Link to="/login" className="btn-primary" style={{ padding: '1rem 3rem', fontSize: '1.25rem' }}>
            Get Started
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', width: '100%' }}>
          <div className="card" style={{ padding: '2rem', textAlign: 'left' }}>
            <div style={{ padding: '0.75rem', background: 'var(--accent-bg)', borderRadius: '50%', display: 'inline-block', marginBottom: '1rem', color: 'var(--text-primary)' }}>
              <TrendingUp size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Personalized Paths</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Dynamic curriculums generated instantly based on what you actually want to learn.</p>
          </div>
          
          <div className="card" style={{ padding: '2rem', textAlign: 'left' }}>
            <div style={{ padding: '0.75rem', background: 'var(--accent-bg)', borderRadius: '50%', display: 'inline-block', marginBottom: '1rem', color: 'var(--text-primary)' }}>
              <Trophy size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Track Progress</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Complete milestones, track your time, and level up your skills systematically.</p>
          </div>
          
          <div className="card" style={{ padding: '2rem', textAlign: 'left' }}>
            <div style={{ padding: '0.75rem', background: 'var(--accent-bg)', borderRadius: '50%', display: 'inline-block', marginBottom: '1rem', color: 'var(--text-primary)' }}>
              <Clock size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>24/7 AI Tutor</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Stuck on a concept? Chat directly with Buddy to get clear, personalized explanations.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="scrollable-area animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <header style={{ marginBottom: '3rem', borderBottom: '4px solid var(--border-color)', paddingBottom: '1.5rem' }}>
        <h1 className="heading-lg" style={{ borderBottom: 'none', marginBottom: '0.5rem', paddingBottom: 0 }}>DASHBOARD</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', fontWeight: 500 }}>Welcome back, {userProfile.name}. Track your progress.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', border: '2px solid var(--border-color)', color: 'var(--text-primary)' }}>
            <Trophy size={32} />
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase' }}>Milestones</p>
            <h3 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{milestonesCompleted} / {learningPath ? learningPath.milestones.length : 0}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Steps completed in your AI learning path.</p>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', background: 'var(--accent-bg)' }}>
            <TrendingUp size={32} />
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase' }}>Current Streak</p>
            <h3 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{streak} Days</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Consecutive days you have studied.</p>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', background: 'var(--accent-bg)' }}>
            <Clock size={32} />
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase' }}>Time Spent</p>
            <h3 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{timeSpent} hrs</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total hours spent actively learning.</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '3rem' }}>
        <section>
          <h2 style={{ marginBottom: '1.5rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem' }}>NEXT ACTIONS</h2>
          {learningPath ? (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{learningPath.milestones[0].courses[0].name}</h3>
                <span style={{ padding: '0.25rem 0.75rem', background: 'var(--text-primary)', color: 'var(--bg-color)', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.8rem', border: '2px solid var(--border-color)' }}>In Progress</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.1rem' }}>
                {learningPath.milestones[0].courses[0].reason}
              </p>
              <div style={{ border: '1px solid var(--border-color)', height: '12px', marginBottom: '1rem', width: '100%', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                <div style={{ background: 'var(--text-primary)', height: '100%', width: `${progress}%`, transition: 'width 0.5s ease' }}></div>
              </div>
              <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '0.9rem', marginBottom: '2rem' }}>{progress}% COMPLETED</p>
              
              <button onClick={simulateStudySession} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Simulate Study Session <ArrowRight size={20} />
              </button>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>Clicking this simulates completing a module.</p>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>NO ACTIVE PATH</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.1rem' }}>Chat with Buddy to generate a personalized learning path based on your goals and skills.</p>
              <Link to="/assistant" className="btn-primary animate-pulse-glow" style={{ justifyContent: 'center' }}>Chat with AI <ArrowRight size={20} /></Link>
            </div>
          )}
        </section>

        <section>
          <h2 style={{ marginBottom: '1.5rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem' }}>YOUR GOALS</h2>
          <div className="card" style={{ padding: '2rem' }}>
            {userProfile.goals ? (
              <p style={{ fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>"{userProfile.goals}"</p>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No goals set yet.</p>
            )}
            <Link to="/profile" className="btn-secondary" style={{ marginTop: '2rem', width: '100%' }}>Edit Profile</Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
