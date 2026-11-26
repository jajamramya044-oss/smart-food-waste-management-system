
import React, { useState } from "react";

function UserManagement() {
  const [users, setUsers] = useState([
    { id: 1, name: "Rahul Kumar", email: "rahul@gmail.com", role: "Restaurant", status: "Active" },
    { id: 2, name: "Priya Sharma", email: "priya@gmail.com", role: "NGO", status: "Active" },
    { id: 3, name: "Arjun Reddy", email: "arjun@gmail.com", role: "Recipient", status: "Pending" },
    { id: 4, name: "Sneha Rao", email: "sneha@gmail.com", role: "Restaurant", status: "Active" }
  ]);

  const [search, setSearch] = useState("");

  const toggleStatus = (id) => {
    setUsers(users.map(user =>
      user.id === id
        ? { ...user, status: user.status === "Active" ? "Pending" : "Active" }
        : user
    ));
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="user-management">
      <h2>User Management</h2>
      <p>Manage and monitor registered users.</p>

      <input
        type="text"
        placeholder="Search users by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map(user => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.status}</td>
              <td>
                <button onClick={() => toggleStatus(user.id)}>
                  Change Status
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredUsers.length === 0 && <p>No users found.</p>}
    </div>
  );
}

export default UserManagement;
