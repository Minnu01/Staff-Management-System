import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container, Card, Button, Row, Col } from 'react-bootstrap';

const StaffHome = () => {
  const [staffDisplayName, setStaffDisplayName] = useState('Staff Member'); // Changed variable name for clarity

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setStaffDisplayName(parsedUser.name || parsedUser.username || 'Staff Member');
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
      }
    }
  }, []);

  return (
    <div
      className="d-flex align-items-center justify-content-center text-center text-dark"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)',
        padding: '20px',
      }}
    >
      <Container className="my-5">
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h1 className="mb-4 text-primary fw-bold">Welcome, {staffDisplayName}!</h1>
            <p className="lead mb-4 text-secondary">Your central hub for daily tasks and information.</p>

            <Row className="justify-content-center mt-5 g-4">
              <Col xs={12} md={6} lg={4}>
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body className="d-flex flex-column justify-content-between p-4">
                    <Card.Title className="mb-3 fs-5 fw-semibold text-dark">Mark Your Attendance</Card.Title>
                    <Card.Text className="text-muted mb-4">
                      Quickly sign in or sign out for the day.
                    </Card.Text>
                    <Link to="/staff/mark-attendance" className="text-decoration-none mt-auto">
                      <Button variant="info" className="w-100 rounded-pill py-2">
                        Go to Attendance
                      </Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>

              <Col xs={12} md={6} lg={4}>
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body className="d-flex flex-column justify-content-between p-4">
                    <Card.Title className="mb-3 fs-5 fw-semibold text-dark">View My Profile</Card.Title>
                    <Card.Text className="text-muted mb-4">
                      Access and update your personal details.
                    </Card.Text>
                    <Link to="/staff/profile" className="text-decoration-none mt-auto">
                      <Button variant="secondary" className="w-100 rounded-pill py-2">
                        View Profile
                      </Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>

              <Col xs={12} md={6} lg={4}>
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body className="d-flex flex-column justify-content-between p-4">
                    <Card.Title className="mb-3 fs-5 fw-semibold text-dark">Submit Leave Request</Card.Title>
                    <Card.Text className="text-muted mb-4">
                      Request time off and track your leave status.
                    </Card.Text>
                    <Link to="/staff/my-leave-requests" className="text-decoration-none mt-auto">
                      <Button variant="success" className="w-100 rounded-pill py-2">
                        Request Leave
                      </Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>

            </Row>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default StaffHome;
