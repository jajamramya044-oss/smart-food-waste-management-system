
import React, { useState } from "react";

function FoodCenters() {
  const [search, setSearch] = useState("");

  const centers = [
    {
      id: 1,
      name: "Helping Hands Food Center",
      location: "Vijayawada",
      contact: "9876543210",
      available: "Yes"
    },
    {
      id: 2,
      name: "Hope Welfare Center",
      location: "Guntur",
      contact: "9876501234",
      available: "Yes"
    },
    {
      id: 3,
      name: "Food For All Center",
      location: "Tenali",
      contact: "9876512340",
      available: "No"
    },
    {
      id: 4,
      name: "Green Future NGO",
      location: "Vijayawada",
      contact: "9876523450",
      available: "Yes"
    }
  ];

  const filteredCenters = centers.filter(center =>
    center.name.toLowerCase().includes(search.toLowerCase()) ||
    center.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="food-centers">
      <h2>Food Centers</h2>
      <p>Find nearby food donation centers and their contact details.</p>

      <input
        type="text"
        placeholder="Search by center name or location..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="center-list">
        {filteredCenters.map(center => (
          <div className="center-card" key={center.id}>
            <h3>{center.name}</h3>
            <p><strong>Location:</strong> {center.location}</p>
            <p><strong>Contact:</strong> {center.contact}</p>
            <p>
              <strong>Food Availability:</strong> {center.available}
            </p>
            <span>
              {center.available === "Yes" ? "Available" : "Currently Unavailable"}
            </span>
          </div>
        ))}

        {filteredCenters.length === 0 && <p>No food centers found.</p>}
      </div>
    </div>
  );
}

export default FoodCenters;
