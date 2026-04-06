import React, { useState, useEffect } from 'react';
import FloorTabView from './FloorTabView';
import ControlPanel from '../controlpanel/ControlPanel';

const DashboardPage = ({ slots, queues, activeFloor, setActiveFloor, onHighlightSlot }) => {
  const total = slots.length;
  const occupied = slots.filter(s => s.isOccupied).length;
  const available = total - occupied;
  const queueTotal = Object.values(queues).reduce((a,b) => a + (typeof b === 'number' ? b : 0), 0);
  const [prevOccupied, setPrevOccupied] = useState(occupied);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (prevOccupied !== occupied) { setAnimate(true); setTimeout(() => setAnimate(false), 300); }
    setPrevOccupied(occupied);
  }, [occupied, prevOccupied]);

  const metrics = [
    { label: 'Total Slots', value: total, accent: 'total-slots', key: total },
    { label: 'Occupied', value: occupied, accent: 'occupied', animate, key: occupied },
    { label: 'Available', value: available, accent: 'available', key: available },
    { label: 'In Queue', value: queueTotal, accent: 'queue', key: queueTotal },
  ];

  return (
    <div>
      <div className="metrics-grid">
        {metrics.map(m => (
          <div key={m.label} className={`metric-card ${m.accent}`}>
            <div className={`metric-number ${m.animate ? 'count-pop' : ''}`}>{m.value}</div>
            <div className="metric-label">{m.label}</div>
          </div>
        ))}
      </div>
      <div className="row">
        <div className="col-lg-8">
          <FloorTabView slots={slots} activeFloor={activeFloor} setActiveFloor={setActiveFloor} highlightSlotId={null} highlightFloor={null} onSlotClick={(id) => window.dispatchEvent(new CustomEvent('slotSelected', { detail: { slotId: id } }))} />
        </div>
        <div className="col-lg-4">
          <ControlPanel slots={slots} queues={queues} onHighlightSlot={onHighlightSlot} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;