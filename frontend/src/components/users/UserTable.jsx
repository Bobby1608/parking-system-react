import React, { useState, useEffect } from 'react';
import { fetchUsers } from '../../api/parkingApi';

const UserTable = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  
  useEffect(() => { 
    fetchUsers()
      .then(data => setUsers(data.users || []))
      .catch(err => console.error("Failed to load users:", err)); 
  }, []);
  
  const filtered = users.filter(u => 
    u.plate.toLowerCase().includes(search.toLowerCase()) || 
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  const getAvatar = (type) => {
    const base = process.env.PUBLIC_URL + '/assets/';
    if (type === 'RESIDENT') return base + 'avatar-resident.png';
    if (type === 'HOTEL') return base + 'avatar-hotel.png';
    return base + 'avatar-guest.png';
  };
  
  const badgeClass = (type) => `user-badge ${type.toLowerCase()}`;
  
  return (
    <div className="user-table-wrapper">
      <div className="p-3">
        <input 
          type="text" 
          className="form-control-custom" 
          placeholder="Search plate or name..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
        />
      </div>
      <table className="user-table">
        <thead>
          <tr>
            <th>Avatar</th>
            <th>Plate</th>
            <th>Name</th>
            <th>Type</th>
            <th>Billing ID</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(u => (
            <tr key={u.plate}>
              <td>
                <img 
                  src={getAvatar(u.userType)} 
                  alt="avatar" 
                  style={{ 
                    width: '40px', 
                    height: '40px', 
                    minWidth: '40px', // Prevents shrinking in flex containers
                    borderRadius: '50%', 
                    objectFit: 'cover', // 'cover' usually looks better for avatars than 'contain'
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(0,245,255,0.2)'
                  }} 
                />
              </td>
              <td className="font-monospace fw-bold text-neon-cyan">{u.plate}</td>
              <td>{u.name || '-'}</td>
              <td><span className={badgeClass(u.userType)}>{u.userType}</span></td>
              <td>{u.billingId || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;