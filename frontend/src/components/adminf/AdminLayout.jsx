import React from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../Navbar/AdminNavbar"; 
import { Container, Button, Nav } from 'react-bootstrap'; 
import '../adminf/styles/AdminLayout.css'; 

function AdminLayout({ children }) {
  const navigate = useNavigate();

  const handleNavigation = (path) => () => navigate(path);

  return (
    <div className="d-flex w-100 min-vh-100"> 
      <Nav 
        className="d-flex flex-column p-3 bg-dark text-white shadow-lg admin-sidebar" 
      >
        <h2 className="mb-4 text-center text-primary fw-bold">Admin Panel</h2>
        <Nav.Item className="mb-2">
          <Button 
            variant="outline-light" 
            className="w-100 py-2 rounded-pill" 
            onClick={handleNavigation("/adminhome")}
          >
            Home
          </Button>
        </Nav.Item>
        <Nav.Item className="mb-2">
          <Button 
            variant="outline-light" 
            className="w-100 py-2 rounded-pill" 
            onClick={handleNavigation("/staffdetails")}
          >
            Staff Details
          </Button>
        </Nav.Item>
      </Nav>

      <div className="flex-grow-1 d-flex flex-column admin-main-content-wrapper">
        <AdminNavbar />
        
        <div className="flex-grow-1 overflow-auto p-3"> 
          <Container fluid className="py-0 px-3"> 
            {children}
          </Container>
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
