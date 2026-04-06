import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { parkVehicle } from '../../api/parkingApi';

const EntryGate = () => {
  const [plate, setPlate] = useState('');
  const [driverName, setDriverName] = useState('');
  const [vehicleType, setVehicleType] = useState('CAR');
  const [duration, setDuration] = useState(1);
  const [valet, setValet] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  // FIX: Relaxed Regex to allow 3-15 alphanumeric characters
  const plateRegex = /^[A-Z0-9]{3,15}$/i;
  const isPlateValid = plateRegex.test(plate);
  const canSubmit = isPlateValid && !loading;

  const generateRandomPlate = () => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const randChar = () => letters[Math.floor(Math.random() * letters.length)];
    const randNum = () => Math.floor(Math.random() * 10);
    setPlate(`MH${randNum()}${randNum()}${randChar()}${randChar()}${randNum()}${randNum()}${randNum()}${randNum()}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      const data = await parkVehicle({ plate, type: vehicleType, name: driverName, duration: valet ? null : duration, valet });
      if (data.success) {
        toast.success(`Parked at slot ${data.slotId}, Floor ${data.floor}`);
        setResult({ slotId: data.slotId, floor: data.floor });
        setPlate(''); setDriverName(''); setVehicleType('CAR'); setDuration(1); setValet(false);
      } else toast.error(data.message || 'Parking failed');
    } catch (err) { toast.error(err.message || 'Error'); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <input type="text" className="form-control-custom" placeholder="Plate Number" value={plate} onChange={e => setPlate(e.target.value.toUpperCase())} required />
        <button type="button" className="lpr-sim mt-2" onClick={generateRandomPlate}>SIMULATE LPR SCAN</button>
      </div>
      <div className="mb-3"><input type="text" className="form-control-custom" placeholder="Driver Name (optional)" value={driverName} onChange={e => setDriverName(e.target.value)} /></div>
      <div className="mb-3">
        <select className="form-control-custom" value={vehicleType} onChange={e => setVehicleType(e.target.value)}>
          <option>BIKE</option><option>CAR</option><option>TRUCK</option>
        </select>
      </div>
      {vehicleType !== 'BIKE' && !valet && <div className="mb-3"><label className="text-secondary small">Prepaid Duration: {duration}h</label><input type="range" min="1" max="24" className="form-range" value={duration} onChange={e => setDuration(parseInt(e.target.value))} /></div>}
      <div className="mb-3 form-check"><input type="checkbox" className="form-check-input" checked={valet} onChange={e => setValet(e.target.checked)} /><label className="form-check-label text-secondary small">Valet Service (+₹150)</label></div>
      <button type="submit" className="btn-primary-neon w-100" disabled={!canSubmit}>{loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}Park Vehicle</button>
      {result && <div className="mt-3 p-2 text-center text-success border border-success rounded">Parked at Slot {result.slotId}, Floor {result.floor}</div>}
    </form>
  );
};
export default EntryGate;