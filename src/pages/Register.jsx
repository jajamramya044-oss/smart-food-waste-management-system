import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getList, saveList, newId } from "../utils/storage";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role: "restaurant", name: "", email: "", password: "", address: "",
    foodPreference: "Any", capacity: 100,
  });
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();

    if (!form.name.trim() || !email || !form.password || !form.address.trim()) {
      setError("Please fill all fields.");
      return;
    }
    if (form.password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    const users = getList("users");
    if (users.some((u) => u.email === email)) {
      setError("This email is already registered.");
      return;
    }

    const newUser = {
      id: newId(),
      role: form.role,
      name: form.name.trim(),
      email: email,
      password: form.password,
      address: form.address.trim(),
      active: true,
    };
    // Extra details only NGOs need (used by the recommendation rules)
    if (form.role === "ngo") {
      newUser.foodPreference = form.foodPreference;
      newUser.capacity = Number(form.capacity) || 100;
    }

    saveList("users", [...users, newUser]);
    alert("Registration successful! Please login.");
    navigate("/login");
  }

  return (
    <div className="form-page">
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>Register</h2>
        {error && <p className="error">{error}</p>}

        <label>Role</label>
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="restaurant">Restaurant</option>
          <option value="ngo">NGO</option>
          <option value="volunteer">Volunteer</option>
          <option value="beneficiary">Beneficiary</option>
        </select>

        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} />

        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} />

        <label>Password</label>
        <input name="password" type="password" value={form.password} onChange={handleChange} />

        <label>{form.role === "volunteer" ? "Your area / city" : "Address"}</label>
        <input name="address" value={form.address} onChange={handleChange} />

        {form.role === "ngo" && (
          <>
            <label>Food type you prefer</label>
            <select name="foodPreference" value={form.foodPreference} onChange={handleChange}>
              <option>Any</option>
              <option>Veg</option>
              <option>Non-Veg</option>
              <option>Bakery</option>
              <option>Other</option>
            </select>

            <label>Maximum quantity you can handle</label>
            <input name="capacity" type="number" min="1" value={form.capacity} onChange={handleChange} />
          </>
        )}

        <button className="btn" type="submit">Register</button>
        <p className="small">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}

export default Register;
