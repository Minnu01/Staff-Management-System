import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';

const API_BASE_URL = 'http://127.0.0.1:8000'; 

function LeaveApplication() {
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    reason: '',
  });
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
      setMessage("User not found. Please log in to apply for leave.");
      setMessageType('danger');
    }
  }, []);

  const handleChange = (e) => {
    setMessage(null); 
    setMessageType(null);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setMessageType(null);

    if (!user || !user.token) {
      setMessage("Authentication required. Please log in.");
      setMessageType('danger');
      setLoading(false);
      return;
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      };

      const dataToSend = {
        ...formData,
      };

      const response = await axios.post(`${API_BASE_URL}/api/leave-requests/`, dataToSend, config);
      
      setMessage(response.data.message || "Leave request submitted successfully!");
      setMessageType('success');
      setFormData({ start_date: '', end_date: '', reason: '' }); 
    } catch (err) {
      console.error("Error submitting leave request:", err.response || err);
      let errorMessage = "Failed to submit leave request. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Leave request API endpoint not found. Check backend configuration.";
        } else if (typeof err.response.data === 'object') {
            errorMessage = Object.values(err.response.data).flat().join(' ');
        } else {
            errorMessage = err.response.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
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
      <Container className="my-5" style={{ maxWidth: '500px' }}>
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h2 className="text-center mb-4 text-primary fw-bold">Apply for Leave</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Submitting...</p>
              </div>
            )}
            {message && <Alert variant={messageType} className="my-3">{message}</Alert>}

            {user ? (
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="startDate">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="endDate">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-4" controlId="reason">
                  <Form.Label>Reason for Leave</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="reason"
                    placeholder="Enter reason for leave"
                    value={formData.reason}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 py-2 rounded-pill"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Leave Request'}
                </Button>
              </Form>
            ) : (
              <Alert variant="info" className="text-center">
                Please log in to apply for leave.
              </Alert>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default LeaveApplication;
