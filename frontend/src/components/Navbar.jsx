import { BookOpen, User, LogOut, LogIn } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const Navbar = () => {
  const { userId, setUserId } = useAppContext();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', path: '/' },
    ...(userId ? [
      { label: 'Buddy', path: '/assistant' },
      { label: 'Learning Path', path: '/path' },
      { label: 'Profile', path: '/profile' }
    ] : [])
  ];

  const handleLogout = () => {
    setUserId(null);
    navigate('/');
  };

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1.5rem 3rem',
      background: 'var(--bg-color)',
      borderBottom: '4px solid var(--border-color)',
      zIndex: 10
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ padding: '0.25rem', border: '2px solid var(--border-color)' }}>
          <BookOpen size={28} />
        </div>
        <h1 style={{ fontSize: '1.75rem', margin: 0, letterSpacing: '-1px' }}>LearnX</h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        {navItems.map((item, index) => (
          <NavLink 
            key={index}
            to={item.path}
            style={({ isActive }) => ({
              textDecoration: 'none',
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: isActive ? 'var(--bg-color)' : 'var(--text-primary)',
              background: isActive ? 'var(--accent-primary)' : 'transparent',
              padding: '0.5rem 1rem',
              border: isActive ? '2px solid var(--border-color)' : '2px solid transparent',
              transition: 'all var(--transition-fast)'
            })}
          >
            {item.label}
          </NavLink>
        ))}

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem', paddingLeft: '2rem', borderLeft: '1px solid var(--border-color)' }}>
          {userId ? (
            <>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={20} />
              </div>
              <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <button onClick={() => navigate('/login')} className="btn-primary" style={{ padding: '0.5rem 1.5rem' }}>
              <LogIn size={16} /> Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
