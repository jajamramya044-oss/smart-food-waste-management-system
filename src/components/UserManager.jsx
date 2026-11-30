import { useState } from "react";
import { getList, saveList, newId, isActive } from "../utils/storage";

// One component for Users, Restaurants, NGOs, Volunteers and Beneficiaries.
//   role = "restaurant" -> shows only restaurants
//   role = null         -> shows all users (with role filter and role change)
const roleNames = {
  admin: "Admin", restaurant: "Restaurant", ngo: "NGO", volunteer: "Volunteer", beneficiary: "Beneficiary",
};

function UserManager({ role, title, currentUser }) {
  const [users, setUsers] = useState(getList("users"));
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [error, setError] = useState("");

  const blankForm = {
    role: role || "restaurant", name: "", email: "", password: "", address: "",
    foodPreference: "Any", capacity: 100, active: true,
  };
  const [form, setForm] = useState(blankForm);

  function updateUsers(list) {
    saveList("users", list);
    setUsers(list);
  }

  // Search + filters
  const visible = users
    .filter((u) => !role || u.role === role)
    .filter((u) => role || roleFilter === "all" || u.role === roleFilter)
    .filter((u) => statusFilter === "all" || (statusFilter === "active") === isActive(u))
    .filter((u) =>
      (u.name + " " + u.email).toLowerCase().includes(search.toLowerCase())
    );

  function handleChange(e) {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  }

  function openAdd() {
    setForm(blankForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEdit(user) {
    setForm({
      role: user.role, name: user.name, email: user.email, password: "", address: user.address,
      foodPreference: user.foodPreference || "Any", capacity: user.capacity || 100, active: isActive(user),
    });
    setEditingId(user.id);
    setError("");
    setShowForm(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();

    if (!form.name.trim() || !email || !form.address.trim()) {
      setError("Name, email and address are required.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }
    if (users.some((u) => u.email === email && u.id !== editingId)) {
      setError("This email is already used by another account.");
      return;
    }
    if (!editingId && form.password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (editingId && form.password && form.password.length < 4) {
      setError("New password must be at least 4 characters (or leave it empty).");
      return;
    }

    const details = {
      role: role || form.role,
      name: form.name.trim(),
      email: email,
      address: form.address.trim(),
      active: form.active,
    };
    if (details.role === "ngo") {
      details.foodPreference = form.foodPreference;
      details.capacity = Number(form.capacity) || 100;
    }

    if (editingId) {
      // UPDATE (an empty password keeps the old one)
      updateUsers(
        users.map((u) =>
          u.id === editingId ? { ...u, ...details, password: form.password || u.password } : u
        )
      );
    } else {
      // CREATE
      updateUsers([...users, { id: newId(), password: form.password, ...details }]);
    }
    setShowForm(false);
    setEditingId(null);
  }

  function handleDelete(user) {
    if (user.id === currentUser.id) {
      alert("You cannot delete your own admin account.");
      return;
    }
    if (!window.confirm('Delete "' + user.name + '"? This cannot be undone.')) return;
    updateUsers(users.filter((u) => u.id !== user.id));
  }

  function toggleActive(user) {
    if (user.id === currentUser.id) {
      alert("You cannot deactivate your own admin account.");
      return;
    }
    const action = isActive(user) ? "Deactivate" : "Activate";
    if (!window.confirm(action + ' "' + user.name + '"?')) return;
    updateUsers(users.map((u) => (u.id === user.id ? { ...u, active: !isActive(u) } : u)));
  }

  const editingSelf = editingId === currentUser.id;
  const shownRole = role || form.role;

  return (
    <div>
      <div className="row-between">
        <h2>{title} ({visible.length})</h2>
        <button className="btn" onClick={openAdd}>+ Add {role ? roleNames[role] : "User"}</button>
      </div>

      <div className="filters">
        <input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        {!role && (
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="all">All roles</option>
            {Object.keys(roleNames).map((r) => (
              <option key={r} value={r}>{roleNames[r]}</option>
            ))}
          </select>
        )}
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleSubmit}>
          <h3>{editingId ? "Edit" : "Add"} {role ? roleNames[role] : "User"}</h3>
          {error && <p className="error">{error}</p>}
          <div className="form-grid">
            {!role && (
              <div>
                <label>Role</label>
                <select name="role" value={form.role} onChange={handleChange} disabled={editingSelf}>
                  {Object.keys(roleNames).map((r) => (
                    <option key={r} value={r}>{roleNames[r]}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label>Name</label>
              <input name="name" value={form.name} onChange={handleChange} />
            </div>
            <div>
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} />
            </div>
            <div>
              <label>{editingId ? "New password (leave empty to keep)" : "Password"}</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} />
            </div>
            <div>
              <label>Address</label>
              <input name="address" value={form.address} onChange={handleChange} />
            </div>
            {shownRole === "ngo" && (
              <>
                <div>
                  <label>Food type preferred</label>
                  <select name="foodPreference" value={form.foodPreference} onChange={handleChange}>
                    <option>Any</option>
                    <option>Veg</option>
                    <option>Non-Veg</option>
                    <option>Bakery</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label>Maximum quantity</label>
                  <input name="capacity" type="number" min="1" value={form.capacity} onChange={handleChange} />
                </div>
              </>
            )}
          </div>
          <label className="check">
            <input type="checkbox" name="active" checked={form.active} onChange={handleChange} disabled={editingSelf} />
            Account is active
          </label>
          <div className="row">
            <button className="btn" type="submit">{editingId ? "Update" : "Save"}</button>
            <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {visible.length === 0 ? (
        <p className="empty">No records found.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th><th>Email</th>{!role && <th>Role</th>}<th>Address</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  {!role && <td>{roleNames[u.role]}</td>}
                  <td>{u.address}</td>
                  <td>
                    <span className={"badge " + (isActive(u) ? "Active" : "Inactive")}>
                      {isActive(u) ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-small btn-outline" onClick={() => setViewing(u)}>View</button>{" "}
                    <button className="btn btn-small" onClick={() => openEdit(u)}>Edit</button>{" "}
                    <button className="btn btn-small btn-outline" onClick={() => toggleActive(u)}>
                      {isActive(u) ? "Deactivate" : "Activate"}
                    </button>{" "}
                    <button className="btn btn-small btn-danger" onClick={() => handleDelete(u)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Details popup */}
      {viewing && (
        <div className="modal-back">
          <div className="modal card">
            <h3>{viewing.name}</h3>
            <p><b>Role:</b> {roleNames[viewing.role]}</p>
            <p><b>Email:</b> {viewing.email}</p>
            <p><b>Address:</b> {viewing.address}</p>
            <p><b>Status:</b> {isActive(viewing) ? "Active" : "Inactive"}</p>
            {viewing.role === "ngo" && (
              <>
                <p><b>Food type preferred:</b> {viewing.foodPreference || "Any"}</p>
                <p><b>Maximum quantity:</b> {viewing.capacity || "-"}</p>
              </>
            )}
            <button className="btn" onClick={() => setViewing(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManager;
