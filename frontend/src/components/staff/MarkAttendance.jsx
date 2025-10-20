import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Button, Alert, Spinner } from 'react-bootstrap';

const API_BASE_URL = 'http://localhost:8000';

const MarkAttendance = () => {
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        setMessage("User session error. Please log in again.");
        setMessageType('danger');
      }
    } else {
      setMessage("User not found. Please log in.");
      setMessageType('danger');
    }
  }, []);

  const markAttendance = async () => {
    if (!user || !user.id || !user.token) {
      setMessage("Authentication required. Please log in.");
      setMessageType('danger');
      return;
    }

    setLoading(true);
    setMessage(null);
    setMessageType(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/mark-attendance/`,
        {
          staff_id: user.id,
          status: "Present"
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );
      setMessage(response.data.message);
      setMessageType('success');
    } catch (error) {
      console.error("Error marking attendance:", error.response || error);
      let errorMessage = "Error marking attendance. Please try again.";
      if (error.response && error.response.data) {
        if (typeof error.response.data === 'object' && error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        } else if (typeof error.response.data === 'string') {
          if (error.response.data.includes('Page not found at')) {
            errorMessage = "API endpoint not found. Please ensure backend URL is correct and server is running.";
          } else {
            errorMessage = error.response.data;
          }
        } else if (Object.keys(error.response.data).length > 0) {
            errorMessage = Object.values(error.response.data).flat().join(' ');
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      setMessage(errorMessage);
      setMessageType('danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)',
        padding: '20px',
      }}
    >
      <Container className="my-5" style={{ maxWidth: '450px' }}>
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h3 className="mb-4 text-primary fw-bold">Mark Your Attendance</h3>

            {message && (
              <Alert variant={messageType} className="my-3">
                {message}
              </Alert>
            )}

            {user ? (
              <>
                <p className="text-center mb-4 text-muted">
                  Logged in as user ID: <strong>{user.id}</strong>
                </p>
                <Button
                  variant="info"
                  className="w-100 py-3 rounded-pill"
                  onClick={markAttendance}
                  disabled={loading || !user || !user.id || !user.token}
                >
                  {loading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Marking...
                    </>
                  ) : (
                    'Mark Present'
                  )}
                </Button>
              </>
            ) : (
              <Alert variant="info" className="text-center">
                Please log in to mark attendance.
              </Alert>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default MarkAttendance;
