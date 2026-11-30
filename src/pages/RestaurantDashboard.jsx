import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { getList, saveList, getCurrentUser, newId, formatTime, approvalOf, isActive } from "../utils/storage";
import { isExpired } from "../utils/recommendations";

const emptyForm = { foodName: "", quantity: "", foodType: "Veg", prepTime: "", expiryTime: "", pickupAddress: "" };

function RestaurantDashboard() {
  const user = getCurrentUser();
  const [tab, setTab] = useState("overview");

  // Shared data (same LocalStorage lists the NGO and volunteer use)
  const [donations, setDonations] = useState(getList("donations"));
  const [requests, setRequests] = useState(getList("requests"));
  const [tasks, setTasks] = useState(getList("tasks"));

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [chosenVolunteer, setChosenVolunteer] = useState({});

  const volunteers = getList("users").filter((u) => u.role === "volunteer" && isActive(u));

  // Only this restaurant's data
  const myDonations = donations.filter((d) => d.restaurantId === user.id);
  const myRequests = requests.filter((r) => r.restaurantId === user.id);

  // Reload the latest data from LocalStorage (other roles may have changed it)
  function reload() {
    setDonations(getList("donations"));
    setRequests(getList("requests"));
    setTasks(getList("tasks"));
  }

  function changeTab(newTab) {
    reload();
    setTab(newTab);
  }

  function updateDonations(list) {
    saveList("donations", list);
    setDonations(list);
  }
  function updateRequests(list) {
    saveList("requests", list);
    setRequests(list);
  }
  function updateTasks(list) {
    saveList("tasks", list);
    setTasks(list);
  }

  // ---------- Donation CRUD ----------
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openAddForm() {
    setForm({ ...emptyForm, pickupAddress: user.address });
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEditForm(donation) {
    setForm({
      foodName: donation.foodName,
      quantity: donation.quantity,
      foodType: donation.foodType,
      prepTime: donation.prepTime,
      expiryTime: donation.expiryTime,
      pickupAddress: donation.pickupAddress,
    });
    setEditingId(donation.id);
    setError("");
    setShowForm(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.foodName.trim() || !form.quantity || !form.prepTime || !form.expiryTime || !form.pickupAddress.trim()) {
      setError("Please fill all fields.");
      return;
    }
    if (Number(form.quantity) <= 0) {
      setError("Quantity must be more than 0.");
      return;
    }
    if (new Date(form.expiryTime) <= new Date(form.prepTime)) {
      setError("Expiry time must be after preparation time.");
      return;
    }

    if (editingId) {
      // UPDATE
      updateDonations(
        donations.map((d) =>
          d.id === editingId ? { ...d, ...form, quantity: Number(form.quantity) } : d
        )
      );
    } else {
      // CREATE
      const newDonation = {
        id: newId(),
        restaurantId: user.id,
        restaurantName: user.name,
        ...form,
        quantity: Number(form.quantity),
        status: "Available",
        approval: "Pending", // the admin must approve it before NGOs can see it
      };
      updateDonations([...donations, newDonation]);
      alert("Donation saved. NGOs will see it after the admin approves it.");
    }
    setShowForm(false);
    setEditingId(null);
  }

  // DELETE
  function handleDelete(donation) {
    if (donation.status === "Reserved") {
      alert("This donation is already accepted for an NGO and cannot be deleted.");
      return;
    }
    if (!window.confirm('Delete "' + donation.foodName + '"?')) return;

    updateDonations(donations.filter((d) => d.id !== donation.id));
    // Pending requests for a deleted donation are cancelled
    updateRequests(
      requests.map((r) =>
        r.donationId === donation.id && r.status === "Pending" ? { ...r, status: "Cancelled" } : r
      )
    );
  }

  // ---------- NGO requests ----------
  function acceptRequest(request) {
    if (!window.confirm("Accept this request from " + request.ngoName + "?")) return;
    // Accept this request, reject the other pending requests for the same food
    updateRequests(
      requests.map((r) => {
        if (r.id === request.id) return { ...r, status: "Accepted" };
        if (r.donationId === request.donationId && r.status === "Pending") return { ...r, status: "Rejected" };
        return r;
      })
    );
    updateDonations(
      donations.map((d) => (d.id === request.donationId ? { ...d, status: "Reserved" } : d))
    );
  }

  function rejectRequest(request) {
    if (!window.confirm("Reject this request?")) return;
    updateRequests(requests.map((r) => (r.id === request.id ? { ...r, status: "Rejected" } : r)));
  }

  function assignVolunteer(request) {
    const volunteer = volunteers.find((v) => v.id === chosenVolunteer[request.id]);
    if (!volunteer) {
      alert("Please select a volunteer first.");
      return;
    }
    const donation = donations.find((d) => d.id === request.donationId);
    const newTask = {
      id: newId(),
      requestId: request.id,
      donationId: request.donationId,
      foodName: request.donationName,
      quantity: request.quantity,
      volunteerId: volunteer.id,
      volunteerName: volunteer.name,
      restaurantName: user.name,
      pickupAddress: donation ? donation.pickupAddress : user.address,
      ngoId: request.ngoId,
      ngoName: request.ngoName,
      deliveryAddress: request.ngoAddress,
      status: "Assigned",
      addedToInventory: false,
    };
    updateTasks([...tasks, newTask]);
  }

  // ---------- Page ----------
  const stats = {
    total: myDonations.length,
    available: myDonations.filter((d) => d.status === "Available").length,
    pending: myRequests.filter((r) => r.status === "Pending").length,
    delivered: myDonations.filter((d) => d.status === "Delivered").length,
  };

  const menu = [
    { id: "overview", label: "Overview" },
    { id: "donations", label: "My Donations" },
    { id: "requests", label: "NGO Requests (" + stats.pending + ")" },
  ];

  return (
    <div className="dashboard">
      <Sidebar title="Restaurant" items={menu} active={tab} onChange={changeTab} />

      <main className="content">
        {tab === "overview" && (
          <div>
            <h2>Welcome, {user.name}</h2>
            <div className="stats">
              <div className="stat"><h3>{stats.total}</h3><p>Total Donations</p></div>
              <div className="stat"><h3>{stats.available}</h3><p>Available</p></div>
              <div className="stat"><h3>{stats.pending}</h3><p>Pending Requests</p></div>
              <div className="stat"><h3>{stats.delivered}</h3><p>Delivered</p></div>
            </div>
            <p>Add your surplus food in "My Donations". NGOs will see it and send you requests.</p>
          </div>
        )}

        {tab === "donations" && (
          <div>
            <div className="row-between">
              <h2>My Food Donations</h2>
              <button className="btn" onClick={openAddForm}>+ Add Donation</button>
            </div>

            {showForm && (
              <form className="card" onSubmit={handleSubmit}>
                <h3>{editingId ? "Edit Donation" : "Add Donation"}</h3>
                {error && <p className="error">{error}</p>}
                <div className="form-grid">
                  <div>
                    <label>Food name</label>
                    <input name="foodName" value={form.foodName} onChange={handleChange} />
                  </div>
                  <div>
                    <label>Quantity (servings)</label>
                    <input name="quantity" type="number" min="1" value={form.quantity} onChange={handleChange} />
                  </div>
                  <div>
                    <label>Food type</label>
                    <select name="foodType" value={form.foodType} onChange={handleChange}>
                      <option>Veg</option>
                      <option>Non-Veg</option>
                      <option>Bakery</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label>Preparation time</label>
                    <input name="prepTime" type="datetime-local" value={form.prepTime} onChange={handleChange} />
                  </div>
                  <div>
                    <label>Expiry time</label>
                    <input name="expiryTime" type="datetime-local" value={form.expiryTime} onChange={handleChange} />
                  </div>
                  <div>
                    <label>Pickup address</label>
                    <input name="pickupAddress" value={form.pickupAddress} onChange={handleChange} />
                  </div>
                </div>
                <div className="row">
                  <button className="btn" type="submit">{editingId ? "Update" : "Save"}</button>
                  <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </form>
            )}

            {myDonations.length === 0 ? (
              <p className="empty">No donations yet. Click "Add Donation" to create one.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Food</th><th>Qty</th><th>Type</th><th>Prepared</th>
                      <th>Expires</th><th>Pickup address</th><th>Approval</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myDonations.map((d) => (
                      <tr key={d.id}>
                        <td>{d.foodName}</td>
                        <td>{d.quantity}</td>
                        <td>{d.foodType}</td>
                        <td>{formatTime(d.prepTime)}</td>
                        <td>{formatTime(d.expiryTime)}</td>
                        <td>{d.pickupAddress}</td>
                        <td><span className={"badge " + approvalOf(d)}>{approvalOf(d)}</span></td>
                        <td>
                          <span className={"badge " + d.status}>{d.status}</span>
                          {d.status === "Available" && isExpired(d) && <span className="badge Rejected">Expired</span>}
                        </td>
                        <td>
                          {d.status === "Available" && (
                            <button className="btn btn-small" onClick={() => openEditForm(d)}>Edit</button>
                          )}{" "}
                          <button className="btn btn-small btn-danger" onClick={() => handleDelete(d)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "requests" && (
          <div>
            <h2>Requests from NGOs</h2>
            {myRequests.length === 0 ? (
              <p className="empty">No requests received yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Food</th><th>NGO</th><th>Qty wanted</th><th>Message</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {myRequests.map((r) => {
                      const task = tasks.find((t) => t.requestId === r.id);
                      return (
                        <tr key={r.id}>
                          <td>{r.donationName}</td>
                          <td>{r.ngoName}</td>
                          <td>{r.quantity}</td>
                          <td>{r.message || "-"}</td>
                          <td><span className={"badge " + r.status}>{r.status}</span></td>
                          <td>
                            {r.status === "Pending" && (
                              <>
                                <button className="btn btn-small" onClick={() => acceptRequest(r)}>Accept</button>{" "}
                                <button className="btn btn-small btn-danger" onClick={() => rejectRequest(r)}>Reject</button>
                              </>
                            )}
                            {r.status === "Accepted" && !task && (
                              <>
                                <select
                                  value={chosenVolunteer[r.id] || ""}
                                  onChange={(e) => setChosenVolunteer({ ...chosenVolunteer, [r.id]: e.target.value })}
                                >
                                  <option value="">Select volunteer</option>
                                  {volunteers.map((v) => (
                                    <option key={v.id} value={v.id}>{v.name}</option>
                                  ))}
                                </select>{" "}
                                <button className="btn btn-small" onClick={() => assignVolunteer(r)}>Assign</button>
                              </>
                            )}
                            {r.status === "Accepted" && task && (
                              <span>
                                Volunteer: {task.volunteerName}<br />
                                Task: <span className={"badge " + task.status.replace(/ /g, "")}>{task.status}</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default RestaurantDashboard;
