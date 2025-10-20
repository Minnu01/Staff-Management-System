import React from 'react';
import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center text-center text-white position-relative w-100"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #2a2a72 0%, #009ffd 100%)',
      }}
    >
      <Container className="my-5 position-relative" style={{ zIndex: 2 }}>
        <h1 className="display-3 fw-bold mb-4 text-shadow-lg">
          Welcome to the Staff Management System
        </h1>
        <p className="lead mb-5 text-shadow-sm">
          Streamline your workforce management with ease and efficiency.
          Empower your team, simplify operations, and achieve more.
        </p>
        <div className="d-grid gap-3 d-sm-flex justify-content-sm-center">
          <Link to="/login">
            <Button
              variant="light"
              size="lg"
              className="px-4 me-sm-3 fw-bold rounded-pill shadow-lg animate__animated animate__pulse animate__infinite"
              style={{
                '--bs-btn-hover-bg': '#e9ecef',
                '--bs-btn-hover-border-color': '#e9ecef',
              }}
            >
              Login
            </Button>
          </Link>
        </div>
      </Container>
      <div className="position-absolute bottom-0 text-white-50 mb-3" style={{ zIndex: 2 }}>
        <small>&copy; 2025 Staff Management System. All rights reserved.</small>
      </div>
    </div>
  );
}

export default Home;
