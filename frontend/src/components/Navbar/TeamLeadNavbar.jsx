import { Link, useNavigate } from "react-router-dom";
import '../styles/Navbar.css';

function TeamLeadNavbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };
  
  return (
    <nav className="navbar">
      <div className="navbar-container">

        <ul className="navbar-links">
        <li><Link to="/teamleadhome" className="nav-link">Home</Link></li>
          <li><Link to="/teamlead/team-status" className="nav-link">Team Task Status</Link></li>
          <li><Link to="/teamlead/taskassignment" className="nav-link">Task Assignment</Link></li> 
          <li><Link to="/teamlead/performance-report" className="nav-link">Performance Review</Link></li>
          <li><Link to="/teamlead/submit-report" className="nav-link">Submit Report</Link></li>
          
          <li><span className="nav-link sp" onClick={logout}>Logout</span></li>       
        </ul>
      </div>
    </nav>
  );
}

export default TeamLeadNavbar;
