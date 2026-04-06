import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import BottomNav from './components/layout/BottomNav';
import DashboardPage from './components/dashboard/DashboardPage';
import AnalyticsPage from './components/analytics/AnalyticsPage';
import UserManagementPage from './components/users/UserManagementPage';
import { fetchStatus } from './api/parkingApi';
import './styles/parking.css';

function App() {
  const [slots, setSlots] = useState([]);
  const [queues, setQueues] = useState({});
  const [theme, setTheme] = useState(localStorage.getItem('parkingTheme') || 'dark');
  const [connectionStatus, setConnectionStatus] = useState('connected');
  const [activeFloor, setActiveFloor] = useState(1);
  const failureCount = useRef(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
    if (theme === 'dark') document.body.classList.add('dark-mode');
    else document.body.classList.remove('dark-mode');
    localStorage.setItem('parkingTheme', theme);

    // Apply master background here to bypass CSS Webpack errors
    document.body.style.backgroundImage = `url(${process.env.PUBLIC_URL}/assets/bg-master.jpg)`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundPosition = 'center';
  }, [theme]);

  const loadStatus = async () => {
    try {
      const data = await fetchStatus();
      setSlots(data.slots || []);
      setQueues(data.queues || {});
      failureCount.current = 0;
      setConnectionStatus('connected');
    } catch (err) {
      failureCount.current++;
      setConnectionStatus(failureCount.current >= 3 ? 'disconnected' : 'reconnecting');
    }
  };

  useEffect(() => { 
    loadStatus(); 
    const interval = setInterval(loadStatus, 5000); 
    return () => clearInterval(interval); 
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const handleHighlight = (slotId, floor) => setActiveFloor(floor);

  return (
    <div className="app-wrapper">
      <Navbar theme={theme} toggleTheme={toggleTheme} connectionStatus={connectionStatus} />
      <Sidebar slots={slots} activeFloor={activeFloor} setActiveFloor={setActiveFloor} />
      <div className="main-content" style={{ marginLeft: '260px', marginTop: '64px', padding: '1.5rem' }}>
        <Routes>
          <Route path="/" element={<DashboardPage slots={slots} queues={queues} activeFloor={activeFloor} setActiveFloor={setActiveFloor} onHighlightSlot={handleHighlight} />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/users" element={<UserManagementPage />} />
        </Routes>
      </div>
      <BottomNav />
      <ToastContainer position="bottom-right" autoClose={3000} theme={theme} />
    </div>
  );
}

export default App;