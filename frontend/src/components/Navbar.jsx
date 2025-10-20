import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar, Nav, Container } from 'react-bootstrap';

function CustomNavbar() {
  return (
    <Navbar
      variant="dark"
      expand="lg"
      fixed="top"
      className="shadow-sm" 
      style={{
        backgroundColor: '#2c3e50', 
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold fs-4 text-white">Staff Portal</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link as={Link} to="/" className="text-white mx-2 fw-medium">Home</Nav.Link>
            <Nav.Link as={Link} to="/login" className="text-white mx-2 fw-medium">Login</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default CustomNavbar;
