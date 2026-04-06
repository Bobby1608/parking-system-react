import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ slots, activeFloor, setActiveFloor }) => {
  const floors = [1,2,3,4,5,6];
  
  const getFloorOccupancy = () => {
    return floors.map(floor => {
      const floorSlots = slots.filter(s => s.floor === floor);
      const occupied = floorSlots.filter(s => s.isOccupied).length;
      const total = floorSlots.length;
      const percent = total ? (occupied / total) * 100 : 0;
      return { floor, occupied, total, percent };
    });
  };

  const occupancyData = getFloorOccupancy();

  return (
    <div className="sidebar">
      <div className="nav-section-label" style={{ fontSize: '10px', color: 'var(--text-secondary)', padding: '0 20px', letterSpacing: '2px', marginBottom: '10px' }}>
        NAVIGATION
      </div>
      
      <NavLink to="/" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '20px', height: '20px', marginRight: '12px' }}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <span>Dashboard</span>
      </NavLink>
      
      <NavLink to="/analytics" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '20px', height: '20px', marginRight: '12px' }}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <span>Analytics</span>
      </NavLink>
      
      <NavLink to="/users" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '20px', height: '20px', marginRight: '12px' }}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <span>Users</span>
      </NavLink>

      <div className="divider" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', margin: '20px 0' }}></div>
      
      <div className="nav-section-label" style={{ fontSize: '10px', color: 'var(--text-secondary)', padding: '0 20px', letterSpacing: '2px', marginBottom: '15px' }}>
        FLOOR OCCUPANCY
      </div>
      
      <div className="floor-occupancy-summary" style={{ padding: '0 20px' }}>
        {occupancyData.map(f => (
          <div key={f.floor} className="floor-item" style={{ marginBottom: '12px' }}>
            <div className="floor-label" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
              <span>Floor {f.floor}</span>
              <span>{f.occupied} / {f.total}</span>
            </div>
            <div className="progress-bar-bg" style={{ background: 'rgba(255,255,255,0.1)', height: '4px', borderRadius: '2px' }}>
              <div className="progress-fill" style={{ background: 'var(--neon-cyan)', height: '100%', width: `${f.percent}%`, borderRadius: '2px', boxShadow: '0 0 8px var(--neon-cyan)' }}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;