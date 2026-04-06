import React from 'react';
import UserRegistrationForm from './UserRegistrationForm';
import UserTable from './UserTable';

const UserManagementPage = () => {
  return (
    <div className="container-fluid">
      <div className="row g-4">
        <div className="col-md-5">
          <UserRegistrationForm />
        </div>
        <div className="col-md-7">
          <UserTable />
        </div>
      </div>
    </div>
  );
};

export default UserManagementPage;