import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, Button, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Register from '../hr/Register'; 

const API_BASE_URL = 'http://localhost:8000';

function AdminHome() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [teamLeads, setTeamLeads] = useState([]);

  const [currentView, setCurrentView] = useState('home'); 

  const [registerMessage, setRegisterMessage] = useState(null); 
  const [registerMessageType, setRegisterMessageType] = useState(null); 

  const fetchTeamLeads = useCallback(async (token) => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };
      const response = await axios.get(`${API_BASE_URL}/api/teamleads/`, config);
      setTeamLeads(response.data);
    } catch (err) {
      console.error("Error fetching team leads for AdminHome:", err.response || err);
      setRegisterMessage("Failed to load team leads. Team lead assignment may be unavailable.");
      setRegisterMessageType('danger');
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        
        if (parsedUser.role !== 'admin') {
          setError("Access Denied. Only Admin users can view this page.");
        } else {
          fetchTeamLeads(parsedUser.token);
        }
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        setError("User session error. Please log in again.");
      }
    } else {
      setError("User data not found. Please log in.");
    }
    setLoading(false); 
  }, [fetchTeamLeads]); 

  const handleShowRegisterForm = () => {
    setRegisterMessage(null); 
    setRegisterMessageType(null);
    setCurrentView('register'); 
  };

  const handleRegisterSuccess = (msg) => {
    setRegisterMessage(msg);
    setRegisterMessageType('success');
    setCurrentView('home'); 
  };

  const handleRegisterError = (msg) => {
    setRegisterMessage(msg);
    setRegisterMessageType('danger');
  };

  const handleCancelRegister = () => {
    setRegisterMessage(null); 
    setRegisterMessageType(null);
    setCurrentView('home');
  };


  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      </Container>
    );
  }

  if (user && user.role !== 'admin') {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="danger" className="text-center">
          Access Denied. Only Admin users can view this page.
        </Alert>
      </Container>
    );
  }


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
            {registerMessage && <Alert variant={registerMessageType} className="my-3">{registerMessage}</Alert>}

            {currentView === 'home' && (
              <>
                <h1 className="mb-4 text-primary fw-bold">Welcome, Admin!</h1>
                <p className="lead mb-5 text-secondary">
                  Use the options below to manage the staff and system.
                </p>

                <Row className="justify-content-center g-4">
                  <Col xs={12} md={6} lg={4}>
                    <Link to="/staffdetails" className="text-decoration-none">
                      <Button variant="primary" className="w-100 py-3 rounded-pill">
                        Manage Staff Details
                      </Button>
                    </Link>
                  </Col>
                  <Col xs={12} md={6} lg={4}>
                    <Button 
                      variant="outline-success" 
                      className="w-100 py-3 rounded-pill"
                      onClick={handleShowRegisterForm} 
                    >
                      Register New Staff
                    </Button>
                  </Col>
                </Row>
              </>
            )}

            {currentView === 'register' && (
              <>
                <h2 className="text-center mb-2 text-primary fw-bold">Admin: Register New Staff</h2>
                <p className="text-center text-muted mb-4 small">Fill in the details below to register a new staff member.</p>
                {user && ( 
                  <Register 
                    currentUser={user} 
                    teamLeadsList={teamLeads} 
                    onSuccess={handleRegisterSuccess}
                    onError={handleRegisterError}
                    onCancel={handleCancelRegister}
                  />
                )}
              </>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default AdminHome;
