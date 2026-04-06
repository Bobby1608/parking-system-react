import React, { useState, useEffect } from 'react';
import { fetchQueue, parkVehicle } from '../../api/parkingApi';
import { toast } from 'react-toastify';

const WaitingQueuePanel = () => {
  const [queueEntries, setQueueEntries] = useState([]);
  const [assigningId, setAssigningId] = useState(null);
  const loadQueue = async () => { try { const data = await fetchQueue(); setQueueEntries(data.queue || []); } catch (err) { console.error(err); } };
  useEffect(() => { loadQueue(); const interval = setInterval(loadQueue, 5000); return () => clearInterval(interval); }, []);
  const assignVehicle = async (entry) => {
    if (assigningId) return;
    setAssigningId(entry.queueId);
    try {
      const result = await parkVehicle({ plate: entry.plate, type: entry.vehicleType, name: entry.driverName, duration: 1, valet: false, queueId: entry.queueId });
      if (result.success) { toast.success(`Assigned ${entry.plate} to slot ${result.slotId}`); await loadQueue(); window.dispatchEvent(new Event('refreshStatus')); } 
      else toast.error(result.message);
    } catch (err) { toast.error('Assignment failed'); } finally { setAssigningId(null); }
  };
  const grouped = queueEntries.reduce((acc, e) => { (acc[e.slotType] = acc[e.slotType] || []).push(e); return acc; }, {});
  const formatWait = (date) => { const minutes = Math.floor((new Date() - new Date(date)) / 60000); return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes/60)}h ${minutes%60}m`; };
  return (<div>{Object.entries(grouped).map(([type, entries]) => (<div key={type} className="mb-3"><div className="text-secondary small mb-1">{type} ({entries.length})</div>{entries.map(e => (<div key={e.queueId} className="d-flex justify-content-between align-items-center p-2 border-bottom"><div><div className="fw-bold">{e.plate}</div><div className="small text-secondary">{e.vehicleType} • {formatWait(e.queuedAt)}</div></div><button className="btn-outline-neon btn-sm" onClick={() => assignVehicle(e)} disabled={!!assigningId}>Assign</button></div>))}</div>))}</div>);
};
export default WaitingQueuePanel;