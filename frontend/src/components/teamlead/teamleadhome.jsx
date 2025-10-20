import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container, Card, Button, Row, Col, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000'; 

const TeamLeadHome = () => {
  const [teamLeadDisplayName, setTeamLeadDisplayName] = useState('Team Lead');
  const [teamSummary, setTeamSummary] = useState(null);
  const [teamSummaryLoading, setTeamSummaryLoading] = useState(true);
  const [teamSummaryError, setTeamSummaryError] = useState(null);
  const [teamLeadId, setTeamLeadId] = useState(null);
  const [accessToken, setAccessToken] = useState(null);

  useEffect(() => {
    console.log("TeamLeadHome useEffect running.");
    const storedUserData = localStorage.getItem('user');
    if (storedUserData) {
      try {
        const parsedUser = JSON.parse(storedUserData);
        const id = parsedUser.id;
        const token = parsedUser.token;
        
        setTeamLeadId(id);
        setAccessToken(token);
        setTeamLeadDisplayName(parsedUser.name || parsedUser.username || 'Team Lead');

        if (id && token) {
          console.log("User ID and token found. Attempting to fetch team summary.");
          fetchTeamSummary(id, token);
        } else {
            console.log("User ID or token missing for fetch.");
            setTeamSummaryError("User ID or token missing. Please log in.");
            setTeamSummaryLoading(false);
        }
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        setTeamSummaryError("Failed to load user session. Please log in again.");
        setTeamSummaryLoading(false);
      }
    } else {
      console.log("User data not found in localStorage.");
      setTeamSummaryError("User data not found. Please log in.");
      setTeamSummaryLoading(false);
    }
  }, []);

  const fetchTeamSummary = async (id, token) => {
    setTeamSummaryLoading(true);
    setTeamSummaryError(null);
    console.log(`Attempting to fetch ${API_BASE_URL}/api/teamlead/summary/ with token starting: ${token ? token.substring(0,10) : 'N/A'}`); 

    try {
        const response = await axios.get(`${API_BASE_URL}/api/teamlead/summary/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        setTeamSummary(response.data);
        console.log("Team summary API call successful. Data received:", response.data);

    } catch (error) {
        console.error("Error fetching team summary:", error.response || error);
        let errorMessage = "Failed to load team summary.";
        if (error.response && error.response.data && error.response.data.detail) {
            errorMessage = error.response.data.detail;
        } else if (error.message === "Network Error") {
            errorMessage = "Network Error: Could not connect to the backend server. Is it running?";
        } else if (error.response && error.response.data && typeof error.response.data === 'string' && error.response.data.includes('Page not found')) {
            errorMessage = "Team Lead Summary API endpoint not found. Please ensure backend is configured correctly.";
        } else if (error.response && error.response.data) {
            errorMessage = Object.values(error.response.data).flat().join(' ');
        }
        setTeamSummaryError(errorMessage);
    } finally {
        setTeamSummaryLoading(false);
    }
  };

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
            <h1 className="mb-4 text-primary fw-bold">Welcome, {teamLeadDisplayName}!</h1>
            <p className="lead mb-4 text-secondary">Your dashboard for managing your team.</p>

            {teamSummaryLoading ? (
              <div className="text-center my-4">
                <Spinner animation="border" role="status" className="me-2" />
                <p className="mt-2 text-muted">Loading team overview...</p>
              </div>
            ) : teamSummaryError ? (
              <Alert variant="danger" className="my-4">{teamSummaryError}</Alert>
            ) : (
              <Row className="justify-content-center mt-5 g-4">
                <Col xs={12} md={6} lg={4}>
                  <Card className="h-100 shadow-sm border-0 bg-light">
                    <Card.Body className="p-4">
                      <Card.Title className="mb-3 fs-5 fw-semibold text-dark">Total Staff</Card.Title>
                      <Card.Text className="display-4 fw-bold text-success">
                        {teamSummary.total_staff}
                      </Card.Text>
                      <small className="text-muted">Members in your team</small>
                    </Card.Body>
                  </Card>
                </Col>

                <Col xs={12} md={6} lg={4}>
                  <Card className="h-100 shadow-sm border-0 bg-light">
                    <Card.Body className="p-4">
                      <Card.Title className="mb-3 fs-5 fw-semibold text-dark">Active Tasks</Card.Title>
                      <Card.Text className="display-4 fw-bold text-info">
                        {teamSummary.active_tasks}
                      </Card.Text>
                      <small className="text-muted">Currently in progress</small>
                    </Card.Body>
                  </Card>
                </Col>

                <Col xs={12} md={6} lg={4}>
                  <Card className="h-100 shadow-sm border-0 bg-light">
                    <Card.Body className="p-4">
                      <Card.Title className="mb-3 fs-5 fw-semibold text-dark">Team Members on Leave Today</Card.Title>
                      <Card.Text className="display-4 fw-bold text-danger">
                        {teamSummary.staff_on_leave_today}
                      </Card.Text>
                      <small className="text-muted">Currently out of office</small>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            )}

            <div className="mt-5">
              <h4 className="mb-3 text-secondary">Quick Actions</h4>
              <Row className="justify-content-center g-3">
               
                <Col xs={12} md={6} lg={4}>
                  <Link to="/teamlead/taskassignment" className="text-decoration-none">
                    <Button variant="outline-success" className="w-100 py-2 rounded-pill">
                      Assign New Task
                    </Button>
                  </Link>
                </Col>
                <Col xs={12} md={6} lg={4}>
                  <Link to="/teamlead/submit-report" className="text-decoration-none">
                    <Button variant="outline-info" className="w-100 py-2 rounded-pill">
                      Submit Report
                    </Button>
                  </Link>
                </Col>
              </Row>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default TeamLeadHome;
