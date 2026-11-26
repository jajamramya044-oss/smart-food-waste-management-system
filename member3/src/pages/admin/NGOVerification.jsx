
import React, { useState } from "react";

function NGOVerification() {
  const [ngos, setNgos] = useState([
    { id: 1, name: "Helping Hands Foundation", email: "helping@gmail.com", location: "Vijayawada", status: "Pending" },
    { id: 2, name: "Food For All NGO", email: "foodforall@gmail.com", location: "Guntur", status: "Approved" },
    { id: 3, name: "Hope Welfare Society", email: "hope@gmail.com", location: "Tenali", status: "Pending" }
  ]);

  const updateStatus = (id, status) => {
    setNgos(ngos.map(ngo =>
      ngo.id === id ? { ...ngo, status } : ngo
    ));
  };

  return (
    <div className="ngo-verification">
      <h2>NGO Verification</h2>
      <p>Review and verify NGO registration requests.</p>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>NGO Name</th>
            <th>Email</th>
            <th>Location</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {ngos.map(ngo => (
            <tr key={ngo.id}>
              <td>{ngo.id}</td>
              <td>{ngo.name}</td>
              <td>{ngo.email}</td>
              <td>{ngo.location}</td>
              <td>{ngo.status}</td>
              <td>
                <button onClick={() => updateStatus(ngo.id, "Approved")}>
                  Approve
                </button>
                {" "}
                <button onClick={() => updateStatus(ngo.id, "Rejected")}>
                  Reject
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default NGOVerification;
