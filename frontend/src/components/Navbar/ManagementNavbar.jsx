import { Link, useNavigate } from "react-router-dom";
import '../styles/Navbar.css';

function ManagementNavbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };
  
  return (
    <nav className="navbar">
      <div className="navbar-container">

        <ul className="navbar-links">
        <li><Link to="/managementhome" className="nav-link">Home</Link></li>
          <li><Link to="/management/reports" className="nav-link">View Reports</Link></li>
          <li><Link className="nav-link" to="/management/teams-overview">Teams Overview</Link></li>
          <li><Link to="/management/hr-request" className="nav-link">HR Request</Link></li>
          <li><span className="nav-link sp" onClick={logout}>Logout</span></li>       
        </ul>
      </div>
    </nav>
  );
}

export default ManagementNavbar;
