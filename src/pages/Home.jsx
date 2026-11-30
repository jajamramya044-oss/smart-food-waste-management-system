import { Link } from "react-router-dom";

function Home() {
  return (
    <div>
      <section className="hero">
        <h1>Share surplus food. Reduce food waste.</h1>
        <p>
          FoodRescue connects restaurants with surplus food, NGOs that need it,
          and volunteers who deliver it.
        </p>
        <Link to="/register" className="btn btn-white">Get Started</Link>
      </section>

      <section className="container">
        <h2 className="center">How It Works</h2>
        <div className="grid-3">
          <div className="card">
            <h3>1. Restaurant donates</h3>
            <p>A restaurant adds its extra food with quantity, expiry time and pickup address.</p>
          </div>
          <div className="card">
            <h3>2. NGO requests</h3>
            <p>An NGO finds the food, sends a request, and the restaurant accepts it.</p>
          </div>
          <div className="card">
            <h3>3. Volunteer delivers</h3>
            <p>A volunteer collects the food, delivers it, and the NGO updates its inventory.</p>
          </div>
          <div className="card">
            <h3>4. Beneficiary receives</h3>
            <p>People in need request food from the NGO's inventory. The admin oversees everything.</p>
          </div>
        </div>

        <h2 className="center">Demo Login Accounts</h2>
        <table className="table">
          <thead>
            <tr><th>Role</th><th>Email</th><th>Password</th></tr>
          </thead>
          <tbody>
            <tr><td>Admin</td><td>admin@demo.com</td><td>1234</td></tr>
            <tr><td>Restaurant</td><td>restaurant@demo.com</td><td>1234</td></tr>
            <tr><td>NGO</td><td>ngo@demo.com</td><td>1234</td></tr>
            <tr><td>Volunteer</td><td>volunteer@demo.com</td><td>1234</td></tr>
            <tr><td>Volunteer 2</td><td>volunteer2@demo.com</td><td>1234</td></tr>
            <tr><td>Beneficiary</td><td>beneficiary@demo.com</td><td>1234</td></tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default Home;
