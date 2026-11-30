import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getList, setCurrentUser, isActive } from "../utils/storage";

function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState("restaurant");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }
    const user = getList("users").find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password && u.role === role
    );
    if (!user) {
      setError("Wrong email, password or role.");
      return;
    }
    if (!isActive(user)) {
      setError("This account is deactivated. Please contact the admin.");
      return;
    }
    setCurrentUser(user);
    navigate("/" + user.role);
  }

  // Fills the form with a demo account
  function useDemo(demoRole, demoEmail) {
    setRole(demoRole);
    setEmail(demoEmail);
    setPassword("1234");
    setError("");
  }

  return (
    <div className="form-page">
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>Login</h2>
        {error && <p className="error">{error}</p>}

        <label>Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="restaurant">Restaurant</option>
          <option value="ngo">NGO</option>
          <option value="volunteer">Volunteer</option>
          <option value="beneficiary">Beneficiary</option>
          <option value="admin">Admin</option>
        </select>

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

        <button className="btn" type="submit">Login</button>

        <p className="small">Quick demo fill:</p>
        <div className="row">
          <button type="button" className="btn btn-small btn-outline" onClick={() => useDemo("restaurant", "restaurant@demo.com")}>Restaurant</button>
          <button type="button" className="btn btn-small btn-outline" onClick={() => useDemo("ngo", "ngo@demo.com")}>NGO</button>
          <button type="button" className="btn btn-small btn-outline" onClick={() => useDemo("volunteer", "volunteer@demo.com")}>Volunteer</button>
          <button type="button" className="btn btn-small btn-outline" onClick={() => useDemo("beneficiary", "beneficiary@demo.com")}>Beneficiary</button>
          <button type="button" className="btn btn-small btn-outline" onClick={() => useDemo("admin", "admin@demo.com")}>Admin</button>
        </div>

        <p className="small">New here? <Link to="/register">Register</Link></p>
      </form>
    </div>
  );
}

export default Login;
