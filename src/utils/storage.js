// All LocalStorage code lives here so every page uses the same data.
// Keys used: users, donations, requests, tasks, inventory, currentUser

export function getList(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    return [];
  }
}

export function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser"));
  } catch (error) {
    return null;
  }
}

export function setCurrentUser(user) {
  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
  } else {
    localStorage.removeItem("currentUser");
  }
}

export function newId() {
  return Date.now().toString() + Math.floor(Math.random() * 1000);
}

// Returns a date-time string (for <input type="datetime-local">) some hours from now
export function timeFromNow(hours) {
  const d = new Date(Date.now() + hours * 3600000);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
    "T" + pad(d.getHours()) + ":" + pad(d.getMinutes())
  );
}

export function formatTime(text) {
  return text ? new Date(text).toLocaleString() : "-";
}

// Donations saved before the admin approval feature have no "approval" field.
// They are treated as Approved so old data keeps working.
export function approvalOf(donation) {
  return donation.approval || "Approved";
}

// Accounts are active unless the admin deactivated them
export function isActive(user) {
  return user.active !== false;
}

// Demo accounts (password 1234 for all)
const adminUser = { id: "u5", role: "admin", name: "System Admin", email: "admin@demo.com", password: "1234", address: "Head Office", active: true };
const beneficiaryUser = { id: "u6", role: "beneficiary", name: "Sita Devi", email: "beneficiary@demo.com", password: "1234", address: "Patamata, Vijayawada", active: true };

// Demo data, added only once
export function seedDemoData() {
  if (!localStorage.getItem("seeded")) {
    saveList("users", [
      { id: "u1", role: "restaurant", name: "Green Bites Restaurant", email: "restaurant@demo.com", password: "1234", address: "12 MG Road, Vijayawada", active: true },
      { id: "u2", role: "ngo", name: "Hope Foundation NGO", email: "ngo@demo.com", password: "1234", address: "45 Benz Circle, Vijayawada", foodPreference: "Veg", capacity: 100, active: true },
      { id: "u3", role: "volunteer", name: "Ravi Kumar", email: "volunteer@demo.com", password: "1234", address: "Guntur", active: true },
      { id: "u4", role: "volunteer", name: "Anita Rao", email: "volunteer2@demo.com", password: "1234", address: "Vijayawada", active: true },
      adminUser,
      beneficiaryUser,
    ]);

    const make = (id, name, qty, type, prepH, expH) => ({
      id, restaurantId: "u1", restaurantName: "Green Bites Restaurant", foodName: name, quantity: qty,
      foodType: type, prepTime: timeFromNow(prepH), expiryTime: timeFromNow(expH),
      pickupAddress: "12 MG Road, Vijayawada", status: "Available", approval: "Approved",
    });
    saveList("donations", [
      make("d1", "Veg Biryani", 40, "Veg", -2, 2),
      make("d2", "Dal and Rice", 30, "Veg", -1, 8),
      make("d3", "Bread and Buns", 25, "Bakery", -3, 10),
      make("d4", "Chicken Curry", 20, "Non-Veg", -1, 5),
    ]);

    saveList("requests", []);
    saveList("tasks", []);
    saveList("inventory", []);
    saveList("aidRequests", []);
    localStorage.setItem("seeded", "yes");
    localStorage.setItem("seededV2", "yes");
  }

  // For people who already ran the first version: add the new demo accounts once
  if (!localStorage.getItem("seededV2")) {
    const users = getList("users");
    [adminUser, beneficiaryUser].forEach((demo) => {
      if (!users.some((u) => u.email === demo.email)) users.push(demo);
    });
    saveList("users", users);
    localStorage.setItem("seededV2", "yes");
  }
}
