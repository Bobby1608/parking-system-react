import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { findCar } from '../../api/parkingApi';

const FindCar = ({ onFound }) => {
  const [plate, setPlate] = useState('');
  const [loading, setLoading] = useState(false);
  const handleFind = async () => {
    if (!plate) return toast.error('Enter plate');
    setLoading(true);
    try {
      const data = await findCar(plate);
      if (data.success) { toast.info(`Found at Floor ${data.floor}, Slot ${data.slotId}`); onFound(data.slotId, data.floor); } 
      else toast.error(data.message || 'Not found');
    } catch (err) { toast.error(err.message); } finally { setLoading(false); }
  };
  return <div><input type="text" className="form-control-custom mb-2" placeholder="Plate Number" value={plate} onChange={e => setPlate(e.target.value.toUpperCase())} /><button className="btn-outline-neon w-100" onClick={handleFind} disabled={loading}>Find My Car</button></div>;
};
export default FindCar;