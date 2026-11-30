import { Link, useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser, setCurrentUser } from "../utils/storage";

function Navbar() {
  const navigate = useNavigate();
  useLocation(); // re-renders the navbar whenever the page changes
  const user = getCurrentUser();

  function handleLogout() {
    setCurrentUser(null);
    navigate("/");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">FoodRescue</Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to={"/" + user.role}>My Dashboard</Link>
            <span className="nav-user">{user.name} ({user.role})</span>
            <button className="btn btn-light" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn btn-light">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
