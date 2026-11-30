import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { getList, saveList, getCurrentUser } from "../utils/storage";

const nextStatus = { Assigned: "Food Collected", "Food Collected": "Delivered" };

function VolunteerDashboard() {
  const user = getCurrentUser();
  const [tab, setTab] = useState("tasks");
  const [tasks, setTasks] = useState(getList("tasks"));

  // GPS location - kept only in this page (not saved, not shared)
  const [location, setLocation] = useState(null);
  const [locationMessage, setLocationMessage] = useState("");

  const myTasks = tasks.filter((t) => t.volunteerId === user.id);
  const activeCount = myTasks.filter((t) => t.status !== "Delivered").length;
  const doneCount = myTasks.filter((t) => t.status === "Delivered").length;

  function changeTab(newTab) {
    setTasks(getList("tasks")); // get the latest tasks
    setTab(newTab);
  }

  function updateStatus(task) {
    const newStatus = nextStatus[task.status];
    if (!newStatus) return;
    if (!window.confirm('Change status to "' + newStatus + '"?')) return;

    // Always start from the latest saved tasks
    const latest = getList("tasks").map((t) => (t.id === task.id ? { ...t, status: newStatus } : t));
    saveList("tasks", latest);
    setTasks(latest);

    // When delivered, the donation is also marked Delivered
    if (newStatus === "Delivered") {
      const donations = getList("donations").map((d) =>
        d.id === task.donationId ? { ...d, status: "Delivered" } : d
      );
      saveList("donations", donations);
    }
  }

  // Browser GPS (the browser asks the volunteer for permission)
  function getMyLocation() {
    if (!navigator.geolocation) {
      setLocationMessage("Your browser does not support GPS location.");
      return;
    }
    setLocationMessage("Getting your location... please allow permission.");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocationMessage("Location found.");
      },
      (error) => {
        if (error.code === 1) setLocationMessage("Permission denied. Please allow location access in your browser.");
        else setLocationMessage("Could not get your location. Please try again.");
      }
    );
  }

  const mapUrl = location
    ? "https://www.openstreetmap.org/export/embed.html?bbox=" +
      (location.lng - 0.01) + "%2C" + (location.lat - 0.01) + "%2C" +
      (location.lng + 0.01) + "%2C" + (location.lat + 0.01) +
      "&layer=mapnik&marker=" + location.lat + "%2C" + location.lng
    : "";

  const menu = [
    { id: "tasks", label: "My Tasks" },
    { id: "location", label: "My Location" },
  ];

  return (
    <div className="dashboard">
      <Sidebar title="Volunteer" items={menu} active={tab} onChange={changeTab} />

      <main className="content">
        {tab === "tasks" && (
          <div>
            <h2>Welcome, {user.name}</h2>
            <div className="stats">
              <div className="stat"><h3>{myTasks.length}</h3><p>Total Tasks</p></div>
              <div className="stat"><h3>{activeCount}</h3><p>Active Tasks</p></div>
              <div className="stat"><h3>{doneCount}</h3><p>Delivered</p></div>
            </div>

            {myTasks.length === 0 ? (
              <p className="empty">No tasks assigned yet. A restaurant will assign you a task after accepting an NGO request.</p>
            ) : (
              <div className="grid-2">
                {myTasks.map((t) => (
                  <div className="card" key={t.id}>
                    <div className="row-between">
                      <h3>{t.foodName}</h3>
                      <span className={"badge " + t.status.replace(/ /g, "")}>{t.status}</span>
                    </div>
                    <p><b>Quantity:</b> {t.quantity} servings</p>
                    <p><b>Pickup from:</b> {t.restaurantName}<br />{t.pickupAddress}</p>
                    <p><b>Deliver to:</b> {t.ngoName}<br />{t.deliveryAddress}</p>
                    {nextStatus[t.status] ? (
                      <button className="btn" onClick={() => updateStatus(t)}>
                        Mark as {nextStatus[t.status]}
                      </button>
                    ) : (
                      <p className="success">Task completed. Thank you!</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "location" && (
          <div>
            <h2>My Current Location</h2>
            <p>
              Only your own location is used, and only when you click the button.
              It is not saved and is not shared with restaurants or NGOs.
            </p>
            <button className="btn" onClick={getMyLocation}>Get My Location</button>
            {locationMessage && <p>{locationMessage}</p>}

            {location && (
              <div>
                <p>Latitude: {location.lat.toFixed(5)}, Longitude: {location.lng.toFixed(5)}</p>
                <iframe title="My location map" className="map" src={mapUrl}></iframe>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default VolunteerDashboard;
