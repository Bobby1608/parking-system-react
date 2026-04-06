import React, { useState, useEffect } from 'react';

const Navbar = ({ theme, toggleTheme, connectionStatus }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString('en-US', { hour12: false });
  const dotClass = connectionStatus === 'connected' ? '' : connectionStatus === 'reconnecting' ? 'reconnecting' : 'disconnected';

  return (
    <div className="navbar-custom">
      <div className="logo-area">
        <img src={`${process.env.PUBLIC_URL}/assets/logo.png`} alt="logo" className="logo" />
        <span className="brand">SMART MOBILITY HUB</span>
      </div>
      <div className="live-clock">{formattedTime}</div>
      <div className="status-area">
        <div className={`connection-dot ${dotClass}`}></div>
        <button 
          onClick={toggleTheme} 
          style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>
    </div>
  );
};

export default Navbar;