import React, { useState, useEffect } from 'react';
import { fetchAnalytics } from '../../api/parkingApi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const AnalyticsPage = () => {
  const [data, setData] = useState({ peakHours: {}, occupancy: {}, totalRevenue: 0, todayRevenue: 0, revenueByDay: [] });
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetchAnalytics();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const peakHoursArray = Object.entries(data.peakHours)
    .map(([hour, count]) => {
      let hourNum = parseInt(hour);
      let hourLabel = hourNum % 12 === 0 ? 12 : hourNum % 12;
      let ampm = hourNum < 12 ? 'AM' : 'PM';
      return { hour: `${hourLabel} ${ampm}`, count, rawHour: hourNum };
    })
    .sort((a, b) => a.rawHour - b.rawHour);

  const occupancyArray = Object.entries(data.occupancy).map(([type, count]) => ({
    name: type,
    value: count
  }));

  const COLORS = {
    GUEST: '#3d7eff',
    RESIDENT: '#00ff9d',
    HOTEL: '#ffb627',
    STAFF: '#8b5cf6'
  };

  const totalOccupancy = occupancyArray.reduce((sum, item) => sum + item.value, 0);

  const revenueArray = data.revenueByDay.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    revenue: item.revenue
  }));

  const peakHourEntry = peakHoursArray.reduce((max, item) => item.count > max.count ? item : max, { count: 0, hour: 'N/A' });

  if (loading) {
    return (
      <div className="container-fluid">
        <div className="row mb-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="col-md-3"><div className="skeleton" style={{ height: '100px' }}></div></div>)}
        </div>
        <div className="skeleton" style={{ height: '300px', marginBottom: '1rem' }}></div>
        <div className="row">
          <div className="col-md-6"><div className="skeleton" style={{ height: '300px' }}></div></div>
          <div className="col-md-6"><div className="skeleton" style={{ height: '300px' }}></div></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {/* Updated Metric Cards with fallback logic */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="metric-card" style={{ borderLeftColor: 'var(--neon-blue)' }}>
            <div className="metric-number">₹{(data.todayRevenue || 0).toFixed(2)}</div>
            <div className="metric-label">Today's Revenue</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="metric-card" style={{ borderLeftColor: 'var(--neon-cyan)' }}>
            <div className="metric-number">₹{(data.totalRevenue || 0).toFixed(2)}</div>
            <div className="metric-label">Total Revenue</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="metric-card" style={{ borderLeftColor: 'var(--neon-amber)' }}>
            <div className="metric-number">{peakHourEntry.hour}</div>
            <div className="metric-label">Peak Hour</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="metric-card" style={{ borderLeftColor: 'var(--neon-green)' }}>
            <div className="metric-number">{totalOccupancy}</div>
            <div className="metric-label">Currently Parked</div>
          </div>
        </div>
      </div>

      <div className="chart-container mb-4">
        <h6 style={{ marginBottom: '1rem', color: 'var(--neon-cyan)' }}>Peak Hours (Vehicle Entries)</h6>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={peakHoursArray}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3d7eff" />
                <stop offset="100%" stopColor="rgba(0,245,255,0.3)" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.07)" strokeDasharray="3 3" />
            <XAxis dataKey="hour" tick={{ fill: 'rgba(200,210,230,0.7)', fontSize: 11 }} />
            <YAxis tick={{ fill: 'rgba(200,210,230,0.7)', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: 'rgba(5,8,20,0.85)', border: '1px solid rgba(0,245,255,0.3)', borderRadius: '8px', color: '#f0f4ff' }} />
            <Bar dataKey="count" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="chart-container" style={{ position: 'relative' }}>
            <h6 style={{ marginBottom: '1rem', color: 'var(--neon-cyan)' }}>Occupancy by User Type</h6>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={occupancyArray} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={68} outerRadius={100} stroke="rgba(5,8,20,0.8)" strokeWidth={2}>
                  {occupancyArray.map((entry, idx) => <Cell key={`cell-${idx}`} fill={COLORS[entry.name]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'rgba(5,8,20,0.85)', border: '1px solid rgba(0,245,255,0.3)' }} />
                <Legend wrapperStyle={{ color: 'var(--text-secondary)' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-center-label">{totalOccupancy}</div>
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <div className="chart-container">
            <h6 style={{ marginBottom: '1rem', color: 'var(--neon-cyan)' }}>Revenue Last 7 Days</h6>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueArray}>
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(0,245,255,0.35)" />
                    <stop offset="100%" stopColor="rgba(0,245,255,0)" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.07)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: 'rgba(200,210,230,0.7)', fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `₹${v}`} tick={{ fill: 'rgba(200,210,230,0.7)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'rgba(5,8,20,0.85)', border: '1px solid rgba(0,245,255,0.3)' }} formatter={(v) => [`₹${v}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="var(--neon-cyan)" strokeWidth={2.5} fill="url(#areaGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <button className="btn-primary-neon" style={{ padding: '0 24px', marginTop: '8px' }} onClick={loadAnalytics}>Refresh Data</button>
    </div>
  );
};

export default AnalyticsPage;