
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addRequest } from "./store/slices/requestSlice";
import "./App.css";
import "./pages/Modules.css";

// Admin modules
import UserManagement from "./pages/admin/UserManagement";
import NGOVerification from "./pages/admin/NGOVerification";
import RestaurantVerification from "./pages/admin/RestaurantVerification";
import DonationMonitoring from "./pages/admin/DonationMonitoring";
import Analytics from "./pages/admin/Analytics";

// Recipient modules
import FoodCenters from "./pages/recipient/FoodCenters";
import FoodAvailability from "./pages/recipient/FoodAvailability";
import MyRequests from "./pages/recipient/MyRequests";

const donations = [
  {
    id: 1,
    restaurant: "Green Leaf Restaurant",
    food: "Vegetable Meals",
    quantity: "50 Meals",
    location: "Vijayawada",
    status: "Available"
  },
  {
    id: 2,
    restaurant: "Food Paradise",
    food: "Fresh Rice & Curry",
    quantity: "30 Meals",
    location: "Guntur",
    status: "Available"
  },
  {
    id: 3,
    restaurant: "Urban Kitchen",
    food: "Bread & Snacks",
    quantity: "25 Packs",
    location: "Tenali",
    status: "Pending"
  },
  {
    id: 4,
    restaurant: "Spice Garden",
    food: "Veg Biryani",
    quantity: "40 Meals",
    location: "Vijayawada",
    status: "Available"
  }
];

function App() {
  const [role, setRole] = useState("Admin");
  const [page, setPage] = useState("Dashboard");
  const [search, setSearch] = useState("");

  const dispatch = useDispatch();

  const requests = useSelector(
    state => state.requests.requests
  );

  const adminMenu = [
    "Dashboard",
    "User Management",
    "NGO Verification",
    "Restaurant Verification",
    "Donation Monitoring",
    "Analytics"
  ];

  const recipientMenu = [
    "Dashboard",
    "Food Centers",
    "Food Availability",
    "My Requests"
  ];

  const menu = role === "Admin" ? adminMenu : recipientMenu;

  const filteredDonations = donations.filter(item =>
    `${item.restaurant} ${item.food} ${item.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function changeRole(value) {
    setRole(value);
    setPage("Dashboard");
    setSearch("");
  }

  function createRequest(donation) {
    dispatch(
      addRequest({
        recipient: "My Organization",
        foodName: donation.food,
        restaurant: donation.restaurant,
        quantity: donation.quantity
      })
    );

    setRole("Recipient");
    setPage("My Requests");
    setSearch("");
  }

  function renderDashboard() {
    return (
      <>
        <div className="welcome-banner">
          <div>
            <span className="eyebrow">OVERVIEW</span>
            <h2>Welcome back, {role}!</h2>
            <p>
              Manage food resources and make a meaningful difference.
            </p>
          </div>

          <div className="banner-icon">♻</div>
        </div>

        <div className="stats-grid">
          <StatCard
            icon="🍱"
            label="Food Donations"
            value="248"
            note="+12% this month"
          />

          <StatCard
            icon="🤝"
            label="Active Requests"
            value={requests.filter(r => r.status === "Pending").length}
            note="Pending requests"
          />

          <StatCard
            icon="🏢"
            label="Partner Organizations"
            value="36"
            note="Community partners"
          />

          <StatCard
            icon="🌱"
            label="Meals Saved"
            value="1,850"
            note="Food waste reduced"
          />
        </div>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>
                {role === "Admin"
                  ? "Recent Food Donations"
                  : "Available Food Donations"}
              </h3>

              <p>
                Latest updates from our food donation network.
              </p>
            </div>

            <button
              className="outline-btn"
              onClick={() =>
                setPage(
                  role === "Admin"
                    ? "Donation Monitoring"
                    : "Food Availability"
                )
              }
            >
              View All
            </button>
          </div>

          <DonationTable
            items={donations.slice(0, 3)}
            recipient={role === "Recipient"}
            onRequest={createRequest}
          />
        </section>
      </>
    );
  }

  function renderContent() {
    if (page === "Dashboard") {
      return renderDashboard();
    }

    // Admin modules
    if (page === "User Management") {
      return <UserManagement />;
    }

    if (page === "NGO Verification") {
      return <NGOVerification />;
    }

    if (page === "Restaurant Verification") {
      return <RestaurantVerification />;
    }

    if (page === "Donation Monitoring") {
      return <DonationMonitoring />;
    }

    if (page === "Analytics") {
      return <Analytics />;
    }

    // Recipient modules
    if (page === "Food Centers") {
      return <FoodCenters />;
    }

    if (page === "Food Availability") {
      return <FoodAvailability />;
    }

    if (page === "My Requests") {
      return <MyRequests />;
    }

    return renderDashboard();
  }

  return (
    <div className="app-layout">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-logo">♻</div>

          <div>
            <h2>FoodBridge</h2>
            <span>SMART FOOD NETWORK</span>
          </div>
        </div>

        <div className="role-switch">
          <label>WORKSPACE</label>

          <select
            value={role}
            onChange={event => changeRole(event.target.value)}
          >
            <option value="Admin">Admin Portal</option>
            <option value="Recipient">Recipient Portal</option>
          </select>
        </div>

        <div className="menu-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {menu.map(item => (
            <button
              key={item}
              className={
                page === item
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setPage(item)}
            >
              <span className="nav-dot"></span>

              {item}

              {item === "My Requests" &&
                role === "Recipient" && (
                  <span className="nav-count">
                    {requests.length}
                  </span>
                )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="help-card">
            <span>Need assistance?</span>

            <p>
              Contact your project support team.
            </p>

            <button
              onClick={() =>
                alert(
                  "Please contact the project administrator."
                )
              }
            >
              Get Help →
            </button>
          </div>

          <div className="profile">
            <div className="avatar">
              {role === "Admin" ? "A" : "R"}
            </div>

            <div>
              <strong>{role} User</strong>
              <span>{role} Account</span>
            </div>

            <span className="online-dot"></span>
          </div>

        </div>
      </aside>

      <main className="main-area">

        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Workspace /
            </span>

            <strong>{page}</strong>
          </div>

          <div className="topbar-right">
            <span className="live-indicator">
              ● System Online
            </span>

            <div className="top-avatar">
              {role.charAt(0)}
            </div>
          </div>
        </header>

        <div className="content-area">

          <div className="page-heading">
            <div>
              <h1>{page}</h1>

              <p>
                Smart Food Waste Management System
              </p>
            </div>

            <span className="date-label">
              Community Impact Platform
            </span>
          </div>

          {renderContent()}

          <footer>
            © 2026 FoodBridge · Smart Food Waste Management System
          </footer>

        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>

      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}

function DonationTable({ items, recipient, onRequest }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>FOOD PROVIDER</th>
            <th>FOOD ITEM</th>
            <th>QUANTITY</th>
            <th>LOCATION</th>
            <th>STATUS</th>

            {recipient && <th>ACTION</th>}
          </tr>
        </thead>

        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>
                <strong>{item.restaurant}</strong>
              </td>

              <td>{item.food}</td>
              <td>{item.quantity}</td>
              <td>{item.location}</td>

              <td>
                <span
                  className={`status ${item.status.toLowerCase()}`}
                >
                  {item.status}
                </span>
              </td>

              {recipient && (
                <td>
                  <button
                    className="small-btn"
                    disabled={item.status !== "Available"}
                    onClick={() => onRequest(item)}
                  >
                    Request
                  </button>
                </td>
              )}
            </tr>
          ))}

          {items.length === 0 && (
            <tr>
              <td
                colSpan={recipient ? 6 : 5}
                className="no-data"
              >
                No matching food donations found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;
