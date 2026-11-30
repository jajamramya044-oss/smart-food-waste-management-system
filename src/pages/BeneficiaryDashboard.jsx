import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { getList, saveList, getCurrentUser, newId, formatTime, isActive } from "../utils/storage";

function BeneficiaryDashboard() {
  const user = getCurrentUser();
  const [tab, setTab] = useState("food");
  const [inventory, setInventory] = useState(getList("inventory"));
  const [aidRequests, setAidRequests] = useState(getList("aidRequests"));
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null); // inventory item being requested
  const [form, setForm] = useState({ quantity: "", note: "" });
  const [error, setError] = useState("");

  const ngos = getList("users").filter((u) => u.role === "ngo" && isActive(u));
  const myRequests = aidRequests.filter((a) => a.beneficiaryId === user.id);

  // Food that NGOs currently have in stock
  const stock = inventory
    .filter((i) => i.quantity > 0 && ngos.some((n) => n.id === i.ngoId))
    .filter((i) => i.itemName.toLowerCase().includes(search.toLowerCase()));

  function changeTab(newTab) {
    setInventory(getList("inventory"));
    setAidRequests(getList("aidRequests"));
    setTab(newTab);
  }

  function openRequest(item) {
    setSelected(item);
    setForm({ quantity: "", note: "" });
    setError("");
  }

  function submitRequest(e) {
    e.preventDefault();
    const qty = Number(form.quantity);
    if (!qty || qty <= 0) {
      setError("Enter a valid quantity.");
      return;
    }
    if (qty > selected.quantity) {
      setError("Only " + selected.quantity + " available.");
      return;
    }
    const duplicate = myRequests.some((a) => a.inventoryId === selected.id && a.status === "Pending");
    if (duplicate) {
      setError("You already have a pending request for this item.");
      return;
    }
    const ngo = ngos.find((n) => n.id === selected.ngoId);
    const newRequest = {
      id: newId(),
      beneficiaryId: user.id,
      beneficiaryName: user.name,
      beneficiaryAddress: user.address,
      ngoId: selected.ngoId,
      ngoName: ngo ? ngo.name : "NGO",
      inventoryId: selected.id,
      itemName: selected.itemName,
      quantity: qty,
      note: form.note,
      status: "Pending",
    };
    // Always add to the latest saved list
    const list = [...getList("aidRequests"), newRequest];
    saveList("aidRequests", list);
    setAidRequests(list);
    setSelected(null);
    setTab("requests");
  }

  function cancelRequest(request) {
    if (!window.confirm("Cancel this request?")) return;
    const list = getList("aidRequests").map((a) => (a.id === request.id ? { ...a, status: "Cancelled" } : a));
    saveList("aidRequests", list);
    setAidRequests(list);
  }

  const menu = [
    { id: "food", label: "Available Food" },
    { id: "requests", label: "My Requests (" + myRequests.length + ")" },
  ];

  return (
    <div className="dashboard">
      <Sidebar title="Beneficiary" items={menu} active={tab} onChange={changeTab} />

      <main className="content">
        <h2>Welcome, {user.name}</h2>
        <div className="stats">
          <div className="stat"><h3>{stock.length}</h3><p>Food items available</p></div>
          <div className="stat"><h3>{myRequests.filter((a) => a.status === "Pending").length}</h3><p>Pending requests</p></div>
          <div className="stat"><h3>{myRequests.filter((a) => a.status === "Approved").length}</h3><p>Approved requests</p></div>
        </div>

        {tab === "food" && (
          <div>
            <h3>Food available from NGOs</h3>
            <input className="search" placeholder="Search food..." value={search} onChange={(e) => setSearch(e.target.value)} />
            {stock.length === 0 ? (
              <p className="empty">No food is available right now. Please check again later.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Food</th><th>Available</th><th>Type</th><th>NGO</th><th>Collect from</th><th></th></tr></thead>
                  <tbody>
                    {stock.map((i) => {
                      const ngo = ngos.find((n) => n.id === i.ngoId);
                      return (
                        <tr key={i.id}>
                          <td>{i.itemName}</td>
                          <td>{i.quantity}</td>
                          <td>{i.foodType}</td>
                          <td>{ngo.name}</td>
                          <td>{ngo.address}</td>
                          <td><button className="btn btn-small" onClick={() => openRequest(i)}>Request</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "requests" && (
          <div>
            <h3>My Requests</h3>
            {myRequests.length === 0 ? (
              <p className="empty">You have not made any requests yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Food</th><th>Qty</th><th>NGO</th><th>Note</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    {myRequests.map((a) => (
                      <tr key={a.id}>
                        <td>{a.itemName}</td>
                        <td>{a.quantity}</td>
                        <td>{a.ngoName}</td>
                        <td>{a.note || "-"}</td>
                        <td><span className={"badge " + a.status}>{a.status}</span></td>
                        <td>
                          {a.status === "Pending" && (
                            <button className="btn btn-small btn-danger" onClick={() => cancelRequest(a)}>Cancel</button>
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

      {selected && (
        <div className="modal-back">
          <form className="modal card" onSubmit={submitRequest}>
            <h3>Request {selected.itemName}</h3>
            <p>{selected.quantity} available ({selected.foodType})</p>
            {error && <p className="error">{error}</p>}
            <label>Quantity you need</label>
            <input type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <label>Note (optional)</label>
            <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            <div className="row">
              <button className="btn" type="submit">Send Request</button>
              <button className="btn btn-outline" type="button" onClick={() => setSelected(null)}>Close</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default BeneficiaryDashboard;
