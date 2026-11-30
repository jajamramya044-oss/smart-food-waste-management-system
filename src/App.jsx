import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import NGODashboard from "./pages/NGODashboard";
import VolunteerDashboard from "./pages/VolunteerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import BeneficiaryDashboard from "./pages/BeneficiaryDashboard";
import { getCurrentUser, getList, isActive } from "./utils/storage";

// Only lets a logged-in user with the correct role open the page.
// It checks the saved users list, so deleted or deactivated accounts are blocked.
function Protected({ role, children }) {
  const saved = getCurrentUser();
  const user = saved && getList("users").find((u) => u.id === saved.id);
  if (!user || !isActive(user) || user.role !== role) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/restaurant" element={<Protected role="restaurant"><RestaurantDashboard /></Protected>} />
        <Route path="/ngo" element={<Protected role="ngo"><NGODashboard /></Protected>} />
        <Route path="/volunteer" element={<Protected role="volunteer"><VolunteerDashboard /></Protected>} />
        <Route path="/admin" element={<Protected role="admin"><AdminDashboard /></Protected>} />
        <Route path="/beneficiary" element={<Protected role="beneficiary"><BeneficiaryDashboard /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
