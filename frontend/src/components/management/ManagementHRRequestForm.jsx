import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';

const API_BASE_URL = 'http://localhost:8000'; // Ensure this matches your Django backend URL

function ManagementHRRequestForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState(null); // 'success' or 'danger'
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null); // To store authenticated user data

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        if (parsedUser.role !== 'management') {
          setMessage("Access Denied. Only Management can submit HR requests.");
          setMessageType('danger');
        }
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

  const handleChange = (e) => {
    setMessage(null); // Clear messages on input change
    setMessageType(null);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setMessageType(null);

    if (!user || !user.token || user.role !== 'management') {
      setMessage("Authentication required or insufficient permissions. Please log in as Management.");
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

      // === CRITICAL FIX: Changed endpoint to include '/api/' ===
      const response = await axios.post(`${API_BASE_URL}/api/management/hr-requests/create/`, formData, config);
      
      setMessage(response.data.message || "HR request submitted successfully!");
      setMessageType('success');
      setFormData({ title: '', description: '' }); // Clear form
    } catch (err) {
      console.error("Error submitting HR request:", err.response || err);
      let errorMessage = "Failed to submit HR request. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "HR request API endpoint not found. Ensure backend is configured correctly.";
        } else if (typeof err.response.data === 'object') {
            errorMessage = Object.values(err.response.data).flat().join(' ');
        } else {
            errorMessage = err.response.data;
        }
      } else if (err.message) {
        errorMessage = err.message; // Network errors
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
      <Container className="my-5" style={{ maxWidth: '600px' }}>
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h2 className="text-center mb-4 text-primary fw-bold">Submit HR Request</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Submitting...</p>
              </div>
            )}
            {message && <Alert variant={messageType} className="my-3">{message}</Alert>}

            {user && user.role === 'management' ? (
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="title">
                  <Form.Label>Request Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    placeholder="e.g., Request New Employee Onboarding Kit"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-4" controlId="description">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    name="description"
                    placeholder="Provide details for your HR request..."
                    value={formData.description}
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
                  {loading ? 'Submitting...' : 'Submit Request'}
                </Button>
              </Form>
            ) : (
              <Alert variant="info" className="text-center">
                Please log in as a Management user to submit HR requests.
              </Alert>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default ManagementHRRequestForm;
