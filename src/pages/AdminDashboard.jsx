import { useState } from "react";
import Sidebar from "../components/Sidebar";
import UserManager from "../components/UserManager";
import DonationManager from "../components/DonationManager";
import { getList, getCurrentUser, formatTime, approvalOf } from "../utils/storage";
import { isExpired } from "../utils/recommendations";

const KG_PER_SERVING = 0.4; // rough estimate used only for the statistics

function AdminDashboard() {
  const user = getCurrentUser();
  const [tab, setTab] = useState("overview");
  // Counter used to reload the overview numbers when the admin opens it again
  const [, setRefresh] = useState(0);

  function changeTab(newTab) {
    setRefresh((n) => n + 1);
    setTab(newTab);
  }

  // Read the latest shared data
  const users = getList("users");
  const donations = getList("donations");
  const requests = getList("requests");
  const aidRequests = getList("aidRequests");
  const tasks = getList("tasks");

  const countRole = (r) => users.filter((u) => u.role === r).length;

  // ----- Food waste reduction statistics (simple counting) -----
  const counted = donations.filter((d) => d.status !== "Cancelled" && approvalOf(d) !== "Rejected");
  const sumServings = (list) => list.reduce((total, d) => total + Number(d.quantity), 0);
  const rescued = sumServings(counted.filter((d) => d.status === "Delivered"));
  const inProgress = sumServings(counted.filter((d) => d.status === "Reserved"));
  const waiting = sumServings(counted.filter((d) => d.status === "Available" && !isExpired(d)));
  const expiredUnrescued = sumServings(counted.filter((d) => d.status === "Available" && isExpired(d)));
  const totalServings = rescued + inProgress + waiting + expiredUnrescued;
  const rescueRate = totalServings === 0 ? 0 : Math.round((rescued / totalServings) * 100);

  const bars = [
    { label: "Rescued (delivered)", value: rescued, color: "#2e7d32" },
    { label: "In progress (accepted)", value: inProgress, color: "#f9a825" },
    { label: "Waiting for an NGO", value: waiting, color: "#1976d2" },
    { label: "Expired, not rescued", value: expiredUnrescued, color: "#c62828" },
  ];

  const stats = [
    { label: "Total Users", value: users.length },
    { label: "Restaurants", value: countRole("restaurant") },
    { label: "NGOs", value: countRole("ngo") },
    { label: "Volunteers", value: countRole("volunteer") },
    { label: "Beneficiaries", value: countRole("beneficiary") },
    { label: "Total Donations", value: donations.length },
    { label: "Total Food Requests", value: requests.length },
    { label: "Pending Requests", value: requests.filter((r) => r.status === "Pending").length },
    { label: "Completed Deliveries", value: tasks.filter((t) => t.status === "Delivered").length },
    { label: "Donations Awaiting Approval", value: donations.filter((d) => approvalOf(d) === "Pending").length },
  ];

  const menu = [
    { id: "overview", label: "Dashboard" },
    { id: "users", label: "User Management" },
    { id: "restaurants", label: "Restaurants" },
    { id: "ngos", label: "NGOs" },
    { id: "volunteers", label: "Volunteers" },
    { id: "beneficiaries", label: "Beneficiaries" },
    { id: "donations", label: "Food Donations" },
    { id: "requests", label: "Requests" },
    { id: "deliveries", label: "Deliveries" },
  ];

  return (
    <div className="dashboard">
      <Sidebar title="Admin" items={menu} active={tab} onChange={changeTab} />

      <main className="content">
        {tab === "overview" && (
          <div>
            <h2>Admin Dashboard</h2>
            <div className="stats">
              {stats.map((s) => (
                <div className="stat" key={s.label}><h3>{s.value}</h3><p>{s.label}</p></div>
              ))}
            </div>

            <div className="card">
              <h3>Food Waste Reduction</h3>
              <div className="stats">
                <div className="stat"><h3>{rescued}</h3><p>Servings rescued</p></div>
                <div className="stat"><h3>{rescueRate}%</h3><p>Rescue rate</p></div>
                <div className="stat"><h3>{(rescued * KG_PER_SERVING).toFixed(1)} kg</h3><p>Food saved (estimate)</p></div>
                <div className="stat"><h3>{expiredUnrescued}</h3><p>Servings expired</p></div>
              </div>

              {totalServings === 0 ? (
                <p className="empty">No donation data yet.</p>
              ) : (
                bars.map((b) => (
                  <div className="bar-row" key={b.label}>
                    <span className="bar-label">{b.label}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: (b.value / totalServings) * 100 + "%", background: b.color }}></div>
                    </div>
                    <span className="bar-value">{b.value}</span>
                  </div>
                ))
              )}
              <p className="small">
                Counted in servings (cancelled and rejected donations are left out). The kg value is only an
                estimate of {KG_PER_SERVING} kg per serving.
              </p>
            </div>
          </div>
        )}

        {tab === "users" && <UserManager key="users" role={null} title="All Users" currentUser={user} />}
        {tab === "restaurants" && <UserManager key="restaurant" role="restaurant" title="Restaurants" currentUser={user} />}
        {tab === "ngos" && <UserManager key="ngo" role="ngo" title="NGOs" currentUser={user} />}
        {tab === "volunteers" && <UserManager key="volunteer" role="volunteer" title="Volunteers" currentUser={user} />}
        {tab === "beneficiaries" && <UserManager key="beneficiary" role="beneficiary" title="Beneficiaries" currentUser={user} />}
        {tab === "donations" && <DonationManager />}

        {tab === "requests" && (
          <div>
            <h2>NGO Food Requests ({requests.length})</h2>
            {requests.length === 0 ? (
              <p className="empty">No requests yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Food</th><th>Restaurant</th><th>NGO</th><th>Qty</th><th>Status</th></tr></thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r.id}>
                        <td>{r.donationName}</td><td>{r.restaurantName}</td><td>{r.ngoName}</td><td>{r.quantity}</td>
                        <td><span className={"badge " + r.status}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <h2>Beneficiary Requests ({aidRequests.length})</h2>
            {aidRequests.length === 0 ? (
              <p className="empty">No beneficiary requests yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Beneficiary</th><th>NGO</th><th>Item</th><th>Qty</th><th>Status</th></tr></thead>
                  <tbody>
                    {aidRequests.map((a) => (
                      <tr key={a.id}>
                        <td>{a.beneficiaryName}</td><td>{a.ngoName}</td><td>{a.itemName}</td><td>{a.quantity}</td>
                        <td><span className={"badge " + a.status}>{a.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "deliveries" && (
          <div>
            <h2>Deliveries ({tasks.length})</h2>
            {tasks.length === 0 ? (
              <p className="empty">No delivery tasks yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Food</th><th>Qty</th><th>From</th><th>To</th><th>Volunteer</th><th>Status</th></tr></thead>
                  <tbody>
                    {tasks.map((t) => (
                      <tr key={t.id}>
                        <td>{t.foodName}</td><td>{t.quantity}</td><td>{t.restaurantName}</td><td>{t.ngoName}</td>
                        <td>{t.volunteerName}</td>
                        <td><span className={"badge " + t.status.replace(/ /g, "")}>{t.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="small">Last checked: {formatTime(new Date().toISOString())}</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
