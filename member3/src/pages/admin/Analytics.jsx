
import React from "react";

function Analytics() {
  const analytics = [
    { title: "Total Donations", value: 248, icon: "🍱" },
    { title: "Meals Distributed", value: 1850, icon: "🍽️" },
    { title: "Partner Restaurants", value: 36, icon: "🏪" },
    { title: "Registered NGOs", value: 24, icon: "🤝" }
  ];

  return (
    <div className="analytics">
      <h2>Analytics & Reports</h2>
      <p>View the overall performance of the food waste management system.</p>

      <div className="analytics-cards">
        {analytics.map((item, index) => (
          <div className="analytics-card" key={index}>
            <h2>{item.icon}</h2>
            <h3>{item.value}</h3>
            <p>{item.title}</p>
          </div>
        ))}
      </div>

      <div className="analytics-report">
        <h3>Donation Performance</h3>

        <p>Food Donations</p>
        <progress value="85" max="100"></progress>

        <p>Food Distribution</p>
        <progress value="70" max="100"></progress>

        <p>NGO Participation</p>
        <progress value="90" max="100"></progress>

        <p>Restaurant Participation</p>
        <progress value="75" max="100"></progress>
      </div>
    </div>
  );
}

export default Analytics;
