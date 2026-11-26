
import React from "react";

function DonationMonitoring() {
  const donations = [
    {
      id: 1,
      restaurant: "Spice Garden",
      food: "Vegetable Rice",
      quantity: "25 Meals",
      location: "Vijayawada",
      status: "Available"
    },
    {
      id: 2,
      restaurant: "Green Leaf",
      food: "Chapati and Curry",
      quantity: "40 Meals",
      location: "Guntur",
      status: "Collected"
    },
    {
      id: 3,
      restaurant: "Fresh Bites",
      food: "Meals Package",
      quantity: "30 Meals",
      location: "Tenali",
      status: "Requested"
    },
    {
      id: 4,
      restaurant: "Food Corner",
      food: "Idli and Sambar",
      quantity: "20 Meals",
      location: "Vijayawada",
      status: "Available"
    }
  ];

  return (
    <div className="donation-monitoring">
      <h2>Donation Monitoring</h2>
      <p>Monitor food donations and their current status.</p>

      <div className="donation-summary">
        <div>
          <h3>{donations.length}</h3>
          <p>Total Donations</p>
        </div>

        <div>
          <h3>{donations.filter(d => d.status === "Available").length}</h3>
          <p>Available</p>
        </div>

        <div>
          <h3>{donations.filter(d => d.status === "Collected").length}</h3>
          <p>Collected</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Restaurant</th>
            <th>Food Item</th>
            <th>Quantity</th>
            <th>Location</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {donations.map(donation => (
            <tr key={donation.id}>
              <td>{donation.id}</td>
              <td>{donation.restaurant}</td>
              <td>{donation.food}</td>
              <td>{donation.quantity}</td>
              <td>{donation.location}</td>
              <td>{donation.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DonationMonitoring;
