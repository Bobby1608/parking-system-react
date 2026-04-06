import React from 'react';
import { NavLink } from 'react-router-dom';

const BottomNav = () => {
  return (
    <nav className="d-md-none fixed-bottom glass" style={{ display: 'flex', justifyContent: 'space-around', padding: '0.5rem 0', zIndex: 1100, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <NavLink to="/" className={({isActive}) => `text-center text-decoration-none ${isActive ? 'text-neon-cyan' : 'text-secondary'}`} style={{ fontSize: '0.7rem' }}><div>🏠</div><div>Dashboard</div></NavLink>
      <NavLink to="/analytics" className={({isActive}) => `text-center text-decoration-none ${isActive ? 'text-neon-cyan' : 'text-secondary'}`} style={{ fontSize: '0.7rem' }}><div>📊</div><div>Analytics</div></NavLink>
      <NavLink to="/users" className={({isActive}) => `text-center text-decoration-none ${isActive ? 'text-neon-cyan' : 'text-secondary'}`} style={{ fontSize: '0.7rem' }}><div>👥</div><div>Users</div></NavLink>
    </nav>
  );
};
export default BottomNav;