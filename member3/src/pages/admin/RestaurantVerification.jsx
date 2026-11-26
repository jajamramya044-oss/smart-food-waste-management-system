
import React, { useState } from "react";

function RestaurantVerification() {
  const [restaurants, setRestaurants] = useState([
    {
      id: 1,
      name: "Spice Garden",
      email: "spice@gmail.com",
      location: "Vijayawada",
      status: "Pending"
    },
    {
      id: 2,
      name: "Green Leaf Restaurant",
      email: "greenleaf@gmail.com",
      location: "Guntur",
      status: "Approved"
    },
    {
      id: 3,
      name: "Fresh Bites",
      email: "freshbites@gmail.com",
      location: "Tenali",
      status: "Pending"
    }
  ]);

  const updateStatus = (id, status) => {
    setRestaurants(restaurants.map(restaurant =>
      restaurant.id === id
        ? { ...restaurant, status }
        : restaurant
    ));
  };

  return (
    <div className="restaurant-verification">
      <h2>Restaurant Verification</h2>
      <p>Review and manage restaurant registration requests.</p>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Restaurant Name</th>
            <th>Email</th>
            <th>Location</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {restaurants.map(restaurant => (
            <tr key={restaurant.id}>
              <td>{restaurant.id}</td>
              <td>{restaurant.name}</td>
              <td>{restaurant.email}</td>
              <td>{restaurant.location}</td>
              <td>{restaurant.status}</td>
              <td>
                <button
                  onClick={() => updateStatus(restaurant.id, "Approved")}
                >
                  Approve
                </button>

                {" "}

                <button
                  onClick={() => updateStatus(restaurant.id, "Rejected")}
                >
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

export default RestaurantVerification;
