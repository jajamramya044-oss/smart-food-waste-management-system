import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { getList, saveList, getCurrentUser, newId, formatTime, approvalOf } from "../utils/storage";
import { isExpired, hoursLeft, getUrgentDonations, recommendForNgo } from "../utils/recommendations";

const emptyItem = { itemName: "", quantity: "", foodType: "Veg", notes: "" };

function NGODashboard() {
  const user = getCurrentUser();
  const [tab, setTab] = useState("overview");

  // Shared data
  const [donations, setDonations] = useState(getList("donations"));
  const [requests, setRequests] = useState(getList("requests"));
  const [tasks, setTasks] = useState(getList("tasks"));
  const [inventory, setInventory] = useState(getList("inventory"));
  const [aidRequests, setAidRequests] = useState(getList("aidRequests"));

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null); // donation shown in the details popup
  const [reqForm, setReqForm] = useState({ quantity: "", message: "" });
  const [editingRequestId, setEditingRequestId] = useState(null);
  const [reqError, setReqError] = useState("");

  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);
  const [itemForm, setItemForm] = useState(emptyItem);
  const [itemError, setItemError] = useState("");

  // Only this NGO's data
  const myRequests = requests.filter((r) => r.ngoId === user.id);
  const myTasks = tasks.filter((t) => t.ngoId === user.id);
  const myInventory = inventory.filter((i) => i.ngoId === user.id);

  // Food an NGO can request: available and not expired
  // NGOs only see donations the admin has approved
  const approvedDonations = donations.filter((d) => approvalOf(d) === "Approved");
  const availableDonations = approvedDonations.filter((d) => d.status === "Available" && !isExpired(d));
  const searchedDonations = availableDonations.filter((d) =>
    d.foodName.toLowerCase().includes(search.toLowerCase())
  );
  const urgent = getUrgentDonations(approvedDonations);
  const recommended = recommendForNgo(approvedDonations, user);

  function reload() {
    setDonations(getList("donations"));
    setRequests(getList("requests"));
    setTasks(getList("tasks"));
    setInventory(getList("inventory"));
    setAidRequests(getList("aidRequests"));
  }
  function changeTab(newTab) {
    reload();
    setTab(newTab);
  }
  function updateRequests(list) {
    saveList("requests", list);
    setRequests(list);
  }
  function updateTasks(list) {
    saveList("tasks", list);
    setTasks(list);
  }
  function updateInventory(list) {
    saveList("inventory", list);
    setInventory(list);
  }
  function updateAidRequests(list) {
    saveList("aidRequests", list);
    setAidRequests(list);
  }

  // ---------- Beneficiary requests ----------
  const myAidRequests = aidRequests.filter((a) => a.ngoId === user.id);

  function approveAid(aid) {
    const item = inventory.find((i) => i.id === aid.inventoryId);
    if (!item) {
      alert("This inventory item no longer exists. Please reject the request.");
      return;
    }
    if (item.quantity < aid.quantity) {
      alert("Not enough stock. Only " + item.quantity + " left in inventory.");
      return;
    }
    if (!window.confirm("Give " + aid.quantity + " of " + aid.itemName + " to " + aid.beneficiaryName + "?")) return;
    // Reduce the inventory and approve the request
    updateInventory(inventory.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - aid.quantity } : i)));
    updateAidRequests(aidRequests.map((a) => (a.id === aid.id ? { ...a, status: "Approved" } : a)));
  }

  function rejectAid(aid) {
    if (!window.confirm("Reject this request?")) return;
    updateAidRequests(aidRequests.map((a) => (a.id === aid.id ? { ...a, status: "Rejected" } : a)));
  }

  // ---------- Requests (create / edit / cancel) ----------
  function openDetails(donation) {
    setSelected(donation);
    setEditingRequestId(null);
    setReqForm({ quantity: donation.quantity, message: "" });
    setReqError("");
  }

  function openEditRequest(request) {
    const donation = donations.find((d) => d.id === request.donationId);
    if (!donation) {
      alert("This donation no longer exists.");
      return;
    }
    setSelected(donation);
    setEditingRequestId(request.id);
    setReqForm({ quantity: request.quantity, message: request.message });
    setReqError("");
  }

  function submitRequest(e) {
    e.preventDefault();
    const qty = Number(reqForm.quantity);
    if (!qty || qty <= 0) {
      setReqError("Enter a valid quantity.");
      return;
    }
    if (qty > selected.quantity) {
      setReqError("You cannot request more than " + selected.quantity + " servings.");
      return;
    }

    if (editingRequestId) {
      // UPDATE a pending request
      updateRequests(
        requests.map((r) =>
          r.id === editingRequestId ? { ...r, quantity: qty, message: reqForm.message } : r
        )
      );
    } else {
      // CREATE a request (only one active request per donation for this NGO)
      const alreadyRequested = myRequests.some(
        (r) => r.donationId === selected.id && (r.status === "Pending" || r.status === "Accepted")
      );
      if (alreadyRequested) {
        setReqError("You have already requested this donation.");
        return;
      }
      const newRequest = {
        id: newId(),
        donationId: selected.id,
        donationName: selected.foodName,
        restaurantId: selected.restaurantId,
        restaurantName: selected.restaurantName,
        ngoId: user.id,
        ngoName: user.name,
        ngoAddress: user.address,
        quantity: qty,
        message: reqForm.message,
        status: "Pending",
      };
      updateRequests([...requests, newRequest]);
    }
    setSelected(null);
    setEditingRequestId(null);
  }

  function cancelRequest(request) {
    if (!window.confirm("Cancel this request?")) return;
    updateRequests(requests.map((r) => (r.id === request.id ? { ...r, status: "Cancelled" } : r)));
  }

  // ---------- Inventory CRUD ----------
  function handleItemChange(e) {
    setItemForm({ ...itemForm, [e.target.name]: e.target.value });
  }

  function openAddItem() {
    setItemForm(emptyItem);
    setEditingItemId(null);
    setItemError("");
    setShowItemForm(true);
  }

  function openEditItem(item) {
    setItemForm({ itemName: item.itemName, quantity: item.quantity, foodType: item.foodType, notes: item.notes });
    setEditingItemId(item.id);
    setItemError("");
    setShowItemForm(true);
  }

  function saveItem(e) {
    e.preventDefault();
    if (!itemForm.itemName.trim() || !itemForm.quantity) {
      setItemError("Item name and quantity are required.");
      return;
    }
    if (Number(itemForm.quantity) < 0) {
      setItemError("Quantity cannot be negative.");
      return;
    }
    if (editingItemId) {
      updateInventory(
        inventory.map((i) =>
          i.id === editingItemId ? { ...i, ...itemForm, quantity: Number(itemForm.quantity) } : i
        )
      );
    } else {
      updateInventory([
        ...inventory,
        { id: newId(), ngoId: user.id, ...itemForm, quantity: Number(itemForm.quantity), addedOn: new Date().toISOString() },
      ]);
    }
    setShowItemForm(false);
  }

  function deleteItem(item) {
    if (!window.confirm('Delete "' + item.itemName + '" from inventory?')) return;
    updateInventory(inventory.filter((i) => i.id !== item.id));
  }

  // After delivery, the NGO adds the received food to its inventory
  function addDeliveryToInventory(task) {
    const donation = donations.find((d) => d.id === task.donationId);
    updateInventory([
      ...inventory,
      {
        id: newId(),
        ngoId: user.id,
        itemName: task.foodName,
        quantity: task.quantity,
        foodType: donation ? donation.foodType : "Other",
        notes: "Received from " + task.restaurantName,
        addedOn: new Date().toISOString(),
      },
    ]);
    updateTasks(tasks.map((t) => (t.id === task.id ? { ...t, addedToInventory: true } : t)));
  }

  // ---------- Page ----------
  const stats = {
    available: availableDonations.length,
    pending: myRequests.filter((r) => r.status === "Pending").length,
    accepted: myRequests.filter((r) => r.status === "Accepted").length,
    inventory: myInventory.length,
  };
  const waitingForInventory = myTasks.filter((t) => t.status === "Delivered" && !t.addedToInventory).length;

  const menu = [
    { id: "overview", label: "Overview" },
    { id: "donations", label: "Available Food" },
    { id: "requests", label: "My Requests" },
    { id: "deliveries", label: "Deliveries (" + waitingForInventory + " new)" },
    { id: "inventory", label: "Inventory" },
    { id: "aid", label: "Beneficiary Requests (" + myAidRequests.filter((a) => a.status === "Pending").length + ")" },
  ];

  return (
    <div className="dashboard">
      <Sidebar title="NGO" items={menu} active={tab} onChange={changeTab} />

      <main className="content">
        {tab === "overview" && (
          <div>
            <h2>Welcome, {user.name}</h2>
            <div className="stats">
              <div className="stat"><h3>{stats.available}</h3><p>Available Donations</p></div>
              <div className="stat"><h3>{stats.pending}</h3><p>Pending Requests</p></div>
              <div className="stat"><h3>{stats.accepted}</h3><p>Accepted Requests</p></div>
              <div className="stat"><h3>{stats.inventory}</h3><p>Inventory Items</p></div>
            </div>

            <div className="card">
              <h3>Urgent Donations (expire within 3 hours)</h3>
              {urgent.length === 0 ? (
                <p className="empty">No urgent donations right now.</p>
              ) : (
                <ul>
                  {urgent.map((d) => (
                    <li key={d.id}>
                      <b>{d.foodName}</b> ({d.quantity} servings) from {d.restaurantName} - about{" "}
                      {hoursLeft(d).toFixed(1)} hours left{" "}
                      <button className="btn btn-small" onClick={() => openDetails(d)}>View</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <h3>Recommended for you</h3>
              <p className="small">
                Rule-based suggestions using your food preference ({user.foodPreference || "Any"}),
                capacity ({user.capacity || "not set"}) and expiry time.
              </p>
              {recommended.length === 0 ? (
                <p className="empty">No recommendations right now.</p>
              ) : (
                <ul>
                  {recommended.map((rec) => (
                    <li key={rec.donation.id}>
                      <b>{rec.donation.foodName}</b> ({rec.donation.quantity} servings, {rec.donation.foodType}) -
                      score {rec.score}/4
                      <br />
                      <span className="small">{rec.reasons.join(" | ")}</span>{" "}
                      <button className="btn btn-small" onClick={() => openDetails(rec.donation)}>View</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === "donations" && (
          <div>
            <h2>Available Food Donations</h2>
            <input
              className="search"
              placeholder="Search by food name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {searchedDonations.length === 0 ? (
              <p className="empty">No available donations found.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Food</th><th>Restaurant</th><th>Qty</th><th>Type</th><th>Expires</th><th></th></tr>
                  </thead>
                  <tbody>
                    {searchedDonations.map((d) => (
                      <tr key={d.id}>
                        <td>{d.foodName}</td>
                        <td>{d.restaurantName}</td>
                        <td>{d.quantity}</td>
                        <td>{d.foodType}</td>
                        <td>
                          {formatTime(d.expiryTime)}
                          {hoursLeft(d) <= 3 && <span className="badge Rejected">Urgent</span>}
                        </td>
                        <td><button className="btn btn-small" onClick={() => openDetails(d)}>View / Request</button></td>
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
            <h2>My Sent Requests</h2>
            {myRequests.length === 0 ? (
              <p className="empty">You have not sent any requests yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Food</th><th>Restaurant</th><th>Qty</th><th>Message</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {myRequests.map((r) => (
                      <tr key={r.id}>
                        <td>{r.donationName}</td>
                        <td>{r.restaurantName}</td>
                        <td>{r.quantity}</td>
                        <td>{r.message || "-"}</td>
                        <td><span className={"badge " + r.status}>{r.status}</span></td>
                        <td>
                          {r.status === "Pending" && (
                            <>
                              <button className="btn btn-small" onClick={() => openEditRequest(r)}>Edit</button>{" "}
                              <button className="btn btn-small btn-danger" onClick={() => cancelRequest(r)}>Cancel</button>
                            </>
                          )}
                        </td>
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
            <h2>Deliveries</h2>
            {myTasks.length === 0 ? (
              <p className="empty">No deliveries yet. They appear after a restaurant accepts your request and assigns a volunteer.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Food</th><th>Qty</th><th>Restaurant</th><th>Volunteer</th><th>Status</th><th>Inventory</th></tr>
                  </thead>
                  <tbody>
                    {myTasks.map((t) => (
                      <tr key={t.id}>
                        <td>{t.foodName}</td>
                        <td>{t.quantity}</td>
                        <td>{t.restaurantName}</td>
                        <td>{t.volunteerName}</td>
                        <td><span className={"badge " + t.status.replace(/ /g, "")}>{t.status}</span></td>
                        <td>
                          {t.status === "Delivered" && !t.addedToInventory && (
                            <button className="btn btn-small" onClick={() => addDeliveryToInventory(t)}>Add to Inventory</button>
                          )}
                          {t.addedToInventory && "Added"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "inventory" && (
          <div>
            <div className="row-between">
              <h2>Food Inventory</h2>
              <button className="btn" onClick={openAddItem}>+ Add Item</button>
            </div>

            {showItemForm && (
              <form className="card" onSubmit={saveItem}>
                <h3>{editingItemId ? "Edit Item" : "Add Item"}</h3>
                {itemError && <p className="error">{itemError}</p>}
                <div className="form-grid">
                  <div>
                    <label>Item name</label>
                    <input name="itemName" value={itemForm.itemName} onChange={handleItemChange} />
                  </div>
                  <div>
                    <label>Quantity</label>
                    <input name="quantity" type="number" min="0" value={itemForm.quantity} onChange={handleItemChange} />
                  </div>
                  <div>
                    <label>Food type</label>
                    <select name="foodType" value={itemForm.foodType} onChange={handleItemChange}>
                      <option>Veg</option>
                      <option>Non-Veg</option>
                      <option>Bakery</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label>Notes</label>
                    <input name="notes" value={itemForm.notes} onChange={handleItemChange} />
                  </div>
                </div>
                <div className="row">
                  <button className="btn" type="submit">{editingItemId ? "Update" : "Save"}</button>
                  <button className="btn btn-outline" type="button" onClick={() => setShowItemForm(false)}>Cancel</button>
                </div>
              </form>
            )}

            {myInventory.length === 0 ? (
              <p className="empty">Inventory is empty.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Item</th><th>Quantity</th><th>Type</th><th>Notes</th><th>Added on</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {myInventory.map((i) => (
                      <tr key={i.id}>
                        <td>{i.itemName}</td>
                        <td>{i.quantity}</td>
                        <td>{i.foodType}</td>
                        <td>{i.notes || "-"}</td>
                        <td>{formatTime(i.addedOn)}</td>
                        <td>
                          <button className="btn btn-small" onClick={() => openEditItem(i)}>Edit</button>{" "}
                          <button className="btn btn-small btn-danger" onClick={() => deleteItem(i)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "aid" && (
          <div>
            <h2>Beneficiary Requests</h2>
            <p className="small">People in need request food from your inventory. Approving reduces your stock.</p>
            {myAidRequests.length === 0 ? (
              <p className="empty">No beneficiary requests yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Beneficiary</th><th>Address</th><th>Item</th><th>Qty</th><th>Note</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {myAidRequests.map((a) => (
                      <tr key={a.id}>
                        <td>{a.beneficiaryName}</td>
                        <td>{a.beneficiaryAddress}</td>
                        <td>{a.itemName}</td>
                        <td>{a.quantity}</td>
                        <td>{a.note || "-"}</td>
                        <td><span className={"badge " + a.status}>{a.status}</span></td>
                        <td>
                          {a.status === "Pending" && (
                            <>
                              <button className="btn btn-small" onClick={() => approveAid(a)}>Approve</button>{" "}
                              <button className="btn btn-small btn-danger" onClick={() => rejectAid(a)}>Reject</button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Donation details + request form popup */}
      {selected && (
        <div className="modal-back">
          <form className="modal card" onSubmit={submitRequest}>
            <h3>{selected.foodName}</h3>
            <p><b>Restaurant:</b> {selected.restaurantName}</p>
            <p><b>Quantity:</b> {selected.quantity} servings ({selected.foodType})</p>
            <p><b>Prepared:</b> {formatTime(selected.prepTime)}</p>
            <p><b>Expires:</b> {formatTime(selected.expiryTime)}</p>
            <p><b>Pickup address:</b> {selected.pickupAddress}</p>

            <hr />
            <h4>{editingRequestId ? "Edit your request" : "Send a request"}</h4>
            {reqError && <p className="error">{reqError}</p>}
            <label>Quantity you need</label>
            <input
              type="number"
              min="1"
              value={reqForm.quantity}
              onChange={(e) => setReqForm({ ...reqForm, quantity: e.target.value })}
            />
            <label>Message (optional)</label>
            <input
              value={reqForm.message}
              onChange={(e) => setReqForm({ ...reqForm, message: e.target.value })}
            />
            <div className="row">
              <button className="btn" type="submit">{editingRequestId ? "Update Request" : "Send Request"}</button>
              <button className="btn btn-outline" type="button" onClick={() => setSelected(null)}>Close</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default NGODashboard;
