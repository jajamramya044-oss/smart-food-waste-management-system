import { useState } from "react";
import { getList, saveList, newId, formatTime, approvalOf, isActive } from "../utils/storage";
import { isExpired } from "../utils/recommendations";

const STATUSES = ["Available", "Reserved", "Delivered", "Cancelled"];
const emptyForm = {
  restaurantId: "", foodName: "", quantity: "", foodType: "Veg",
  prepTime: "", expiryTime: "", pickupAddress: "", status: "Available", approval: "Approved",
};

// Admin: full control over all food donations
function DonationManager() {
  const [donations, setDonations] = useState(getList("donations"));
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const restaurants = getList("users").filter((u) => u.role === "restaurant");

  function updateDonations(list) {
    saveList("donations", list);
    setDonations(list);
  }

  const visible = donations
    .filter((d) => d.foodName.toLowerCase().includes(search.toLowerCase()))
    .filter((d) => statusFilter === "all" || d.status === statusFilter)
    .filter((d) => approvalFilter === "all" || approvalOf(d) === approvalFilter);

  function handleChange(e) {
    const { name, value } = e.target;
    const next = { ...form, [name]: value };
    // Choosing a restaurant fills in its address
    if (name === "restaurantId") {
      const r = restaurants.find((x) => x.id === value);
      if (r && !form.pickupAddress) next.pickupAddress = r.address;
    }
    setForm(next);
  }

  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEdit(d) {
    setForm({
      restaurantId: d.restaurantId, foodName: d.foodName, quantity: d.quantity, foodType: d.foodType,
      prepTime: d.prepTime, expiryTime: d.expiryTime, pickupAddress: d.pickupAddress,
      status: d.status, approval: approvalOf(d),
    });
    setEditingId(d.id);
    setError("");
    setShowForm(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.restaurantId || !form.foodName.trim() || !form.quantity || !form.prepTime || !form.expiryTime || !form.pickupAddress.trim()) {
      setError("Please fill all fields (including the restaurant).");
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
    const restaurant = restaurants.find((r) => r.id === form.restaurantId);
    const restaurantName = restaurant ? restaurant.name : "Unknown restaurant";

    if (editingId) {
      updateDonations(
        donations.map((d) =>
          d.id === editingId ? { ...d, ...form, restaurantName, quantity: Number(form.quantity) } : d
        )
      );
    } else {
      updateDonations([...donations, { id: newId(), ...form, restaurantName, quantity: Number(form.quantity) }]);
    }
    setShowForm(false);
    setEditingId(null);
  }

  function setApproval(donation, value) {
    updateDonations(donations.map((d) => (d.id === donation.id ? { ...d, approval: value } : d)));
  }

  function setStatus(donation, value) {
    updateDonations(donations.map((d) => (d.id === donation.id ? { ...d, status: value } : d)));
  }

  function handleDelete(donation) {
    if (!window.confirm('Delete donation "' + donation.foodName + '"? Open requests and unfinished tasks for it will be cancelled.')) return;

    // A delivered donation is history, so only the donation is removed.
    // Otherwise cancel its open requests and remove its unfinished tasks.
    if (donation.status !== "Delivered") {
      saveList(
        "requests",
        getList("requests").map((r) =>
          r.donationId === donation.id && (r.status === "Pending" || r.status === "Accepted")
            ? { ...r, status: "Cancelled" }
            : r
        )
      );
      saveList(
        "tasks",
        getList("tasks").filter((t) => !(t.donationId === donation.id && t.status !== "Delivered"))
      );
    }
    updateDonations(donations.filter((d) => d.id !== donation.id));
  }

  return (
    <div>
      <div className="row-between">
        <h2>Food Donations ({visible.length})</h2>
        <button className="btn" onClick={openAdd}>+ Add Donation</button>
      </div>

      <div className="filters">
        <input placeholder="Search by food name..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value)}>
          <option value="all">All approvals</option>
          <option>Pending</option>
          <option>Approved</option>
          <option>Rejected</option>
        </select>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleSubmit}>
          <h3>{editingId ? "Edit Donation" : "Add Donation"}</h3>
          {error && <p className="error">{error}</p>}
          <div className="form-grid">
            <div>
              <label>Restaurant</label>
              <select name="restaurantId" value={form.restaurantId} onChange={handleChange}>
                <option value="">Select restaurant</option>
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}{isActive(r) ? "" : " (inactive)"}</option>
                ))}
              </select>
            </div>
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
            <div>
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label>Approval</label>
              <select name="approval" value={form.approval} onChange={handleChange}>
                <option>Pending</option>
                <option>Approved</option>
                <option>Rejected</option>
              </select>
            </div>
          </div>
          <div className="row">
            <button className="btn" type="submit">{editingId ? "Update" : "Save"}</button>
            <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {visible.length === 0 ? (
        <p className="empty">No donations found.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Food</th><th>Restaurant</th><th>Qty</th><th>Type</th><th>Expires</th>
                <th>Approval</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((d) => (
                <tr key={d.id}>
                  <td>{d.foodName}</td>
                  <td>{d.restaurantName}</td>
                  <td>{d.quantity}</td>
                  <td>{d.foodType}</td>
                  <td>
                    {formatTime(d.expiryTime)}
                    {d.status === "Available" && isExpired(d) && <span className="badge Rejected">Expired</span>}
                  </td>
                  <td><span className={"badge " + approvalOf(d)}>{approvalOf(d)}</span></td>
                  <td>
                    <select value={d.status} onChange={(e) => setStatus(d, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    {approvalOf(d) !== "Approved" && (
                      <button className="btn btn-small" onClick={() => setApproval(d, "Approved")}>Approve</button>
                    )}{" "}
                    {approvalOf(d) !== "Rejected" && (
                      <button className="btn btn-small btn-outline" onClick={() => setApproval(d, "Rejected")}>Reject</button>
                    )}{" "}
                    <button className="btn btn-small" onClick={() => openEdit(d)}>Edit</button>{" "}
                    <button className="btn btn-small btn-danger" onClick={() => handleDelete(d)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DonationManager;
