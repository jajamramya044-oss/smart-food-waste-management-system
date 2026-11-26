
import React, { useState } from "react";

function FoodAvailability() {
  const [search, setSearch] = useState("");

  const foodItems = [
    {
      id: 1,
      name: "Vegetable Rice",
      restaurant: "Spice Garden",
      quantity: "25 Meals",
      location: "Vijayawada",
      expiry: "Today, 8:00 PM",
      status: "Available"
    },
    {
      id: 2,
      name: "Chapati and Curry",
      restaurant: "Green Leaf",
      quantity: "40 Meals",
      location: "Guntur",
      expiry: "Today, 9:00 PM",
      status: "Available"
    },
    {
      id: 3,
      name: "Idli and Sambar",
      restaurant: "Food Corner",
      quantity: "20 Meals",
      location: "Tenali",
      expiry: "Today, 7:00 PM",
      status: "Available"
    },
    {
      id: 4,
      name: "Meals Package",
      restaurant: "Fresh Bites",
      quantity: "30 Meals",
      location: "Vijayawada",
      expiry: "Today, 8:30 PM",
      status: "Requested"
    }
  ];

  const filteredFood = foodItems.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="food-availability">
      <h2>Available Food</h2>
      <p>Explore available food donations from nearby restaurants.</p>

      <input
        type="text"
        placeholder="Search food or location..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="food-list">
        {filteredFood.map(item => (
          <div className="food-card" key={item.id}>
            <h3>{item.name}</h3>
            <p><strong>Restaurant:</strong> {item.restaurant}</p>
            <p><strong>Quantity:</strong> {item.quantity}</p>
            <p><strong>Location:</strong> {item.location}</p>
            <p><strong>Collection Deadline:</strong> {item.expiry}</p>
            <p><strong>Status:</strong> {item.status}</p>
          </div>
        ))}

        {filteredFood.length === 0 && <p>No food items found.</p>}
      </div>
    </div>
  );
}

export default FoodAvailability;
