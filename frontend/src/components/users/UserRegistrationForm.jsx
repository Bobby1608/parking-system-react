import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { registerUser } from '../../api/parkingApi';

const UserRegistrationForm = ({ onUserRegistered }) => {
  const [plate, setPlate] = useState('');
  const [name, setName] = useState('');
  const [userType, setUserType] = useState('GUEST');
  const [billingId, setBillingId] = useState('');
  const [loading, setLoading] = useState(false);
  
  // FIX: Relaxed Regex to allow 3-15 alphanumeric characters
  const plateRegex = /^[A-Z0-9]{3,15}$/i;
  const isPlateValid = plateRegex.test(plate);
  const isNameValid = name.trim().length >= 2;
  const isBillingRequired = userType === 'RESIDENT' || userType === 'HOTEL';
  const canSubmit = isPlateValid && isNameValid && (!isBillingRequired || billingId.trim()) && !loading;
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      const res = await registerUser({ plate, name, userType, billingId: billingId || null });
      if (res.success) { 
        toast.success('User registered'); 
        setPlate(''); setName(''); setUserType('GUEST'); setBillingId(''); 
        if (onUserRegistered) onUserRegistered(); 
      }
      else toast.error(res.message);
    } catch (err) { toast.error(err.message); } finally { setLoading(false); }
  };
  
  return (
    <form onSubmit={handleSubmit} className="glass p-3 rounded-3">
      <h6 className="mb-3" style={{ color: 'var(--neon-cyan)' }}>Register New User</h6>
      <input type="text" className="form-control-custom mb-2" placeholder="Plate Number" value={plate} onChange={e => setPlate(e.target.value.toUpperCase())} required />
      <input type="text" className="form-control-custom mb-2" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
      <select className="form-control-custom mb-2" value={userType} onChange={e => setUserType(e.target.value)}>
        <option>GUEST</option><option>RESIDENT</option><option>HOTEL</option><option>STAFF</option>
      </select>
      {isBillingRequired && <input type="text" className="form-control-custom mb-2" placeholder="Billing ID" value={billingId} onChange={e => setBillingId(e.target.value)} />}
      <button type="submit" className="btn-primary-neon w-100" disabled={!canSubmit}>{loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}Register</button>
    </form>
  );
};
export default UserRegistrationForm;