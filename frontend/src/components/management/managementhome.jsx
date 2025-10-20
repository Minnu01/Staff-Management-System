import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container, Card, Button, Row, Col, Alert } from 'react-bootstrap';

function ManagementHome() {
  const [userName, setUserName] = useState('Management User'); // State for user's name
  const [userRole, setUserRole] = useState(''); // State for user's role

  useEffect(() => {
    // Attempt to load user data from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUserName(parsedUser.name || parsedUser.username || 'Management User'); // Use name or username
        setUserRole(parsedUser.role);
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        // Fallback to default if parsing fails
        setUserName('Management User');
        setUserRole('');
      }
    }
  }, []);

  // Basic access control for the component
  if (userRole && userRole !== 'management') {
    return (
      <div className="d-flex align-items-center justify-content-center vh-100 bg-light">
        <Alert variant="danger" className="text-center">
          Access Denied. You do not have permission to view this page.
        </Alert>
      </div>
    );
  }

  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', // Soft gradient background
        padding: '20px',
      }}
    >
      <Container className="my-5" style={{ maxWidth: '900px' }}>
        <Card className="shadow-lg p-5 rounded-4 border-0">
          <Card.Body>
            <h1 className="text-center mb-4 text-primary fw-bold display-4">
              Welcome, {userName}!
            </h1>
            <p className="lead text-center mb-5 text-secondary">
              Your central hub for comprehensive oversight and strategic decision-making.
            </p>

            <Row className="g-4 justify-content-center">
              {/* Card for Viewing Reports */}
              <Col xs={12} md={6} lg={4}>
                <Card className="h-100 border-0 shadow-sm custom-card">
                  <Card.Body className="d-flex flex-column align-items-center justify-content-center p-4">
                    <i className="bi bi-file-earmark-bar-graph-fill text-info display-4 mb-3"></i> {/* Placeholder icon */}
                    <Card.Title className="text-center mb-3 fw-bold">View Reports</Card.Title>
                    <Card.Text className="text-muted text-center flex-grow-1">
                      Access and analyze submitted reports from various departments.
                    </Card.Text>
                    <Link to="/management/reports" className="w-100 text-decoration-none mt-3">
                      <Button variant="info" className="w-100 py-2 rounded-pill">
                        Go to Reports
                      </Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>

              {/* Card for Teams Overview */}
              <Col xs={12} md={6} lg={4}>
                <Card className="h-100 border-0 shadow-sm custom-card">
                  <Card.Body className="d-flex flex-column align-items-center justify-content-center p-4">
                    <i className="bi bi-people-fill text-success display-4 mb-3"></i> {/* Placeholder icon */}
                    <Card.Title className="text-center mb-3 fw-bold">Teams Overview</Card.Title>
                    <Card.Text className="text-muted text-center flex-grow-1">
                      Monitor team structures and assigned staff across the organization.
                    </Card.Text>
                    <Link to="/management/teams-overview" className="w-100 text-decoration-none mt-3">
                      <Button variant="success" className="w-100 py-2 rounded-pill">
                        View Teams
                      </Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>

              {/* Card for Submitting HR Requests */}
              <Col xs={12} md={6} lg={4}>
                <Card className="h-100 border-0 shadow-sm custom-card">
                  <Card.Body className="d-flex flex-column align-items-center justify-content-center p-4">
                    <i className="bi bi-envelope-fill text-warning display-4 mb-3"></i> {/* Placeholder icon */}
                    <Card.Title className="text-center mb-3 fw-bold">Submit HR Request</Card.Title>
                    <Card.Text className="text-muted text-center flex-grow-1">
                      Initiate HR-related requests and communications directly.
                    </Card.Text>
                    <Link to="/management/hr-request" className="w-100 text-decoration-none mt-3">
                      <Button variant="warning" className="w-100 py-2 rounded-pill">
                        New HR Request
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
}

export default ManagementHome;
