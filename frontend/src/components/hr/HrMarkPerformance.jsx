import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Alert, Spinner, ListGroup, ListGroupItem } from 'react-bootstrap';

const API_BASE_URL = 'http://localhost:8000';

function HrMarkPerformance() {
  const [staffList, setStaffList] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [rating, setRating] = useState('');
  const [comments, setComments] = useState('');
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        if (parsedUser.role !== 'hr' && parsedUser.role !== 'admin') {
          setError("Access Denied. Only HR or Admin can mark performance.");
          setLoading(false);
          return;
        }
        fetchStaff(parsedUser.token);
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        setError("User session error. Please log in again.");
        setLoading(false);
      }
    } else {
      setError("User not found. Please log in.");
      setLoading(false);
    }
  }, []);

  const fetchStaff = async (token) => {
    setLoading(true);
    setError(null);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };
      const response = await axios.get(`${API_BASE_URL}/api/hr/staff-list/`, config);
      setStaffList(response.data);
    } catch (err) {
      console.error("Error fetching staff details:", err.response || err);
      let errorMessage = "Failed to load staff list. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Staff list API endpoint not found. Please ensure backend is configured correctly.";
        } else if (typeof err.response.data === 'object') {
            errorMessage = Object.values(err.response.data).flat().join(' ');
        } else {
            errorMessage = err.response.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setMessage(null);
    setMessageType(null);

    if (!user || !user.token || (user.role !== 'hr' && user.role !== 'admin')) {
      setMessage("Authentication required or insufficient permissions.");
      setMessageType('danger');
      setSubmitLoading(false);
      return;
    }
    if (!selectedStaffId || !rating || !comments.trim()) { 
      setMessage("Please fill in all required fields.");
      setMessageType('danger');
      setSubmitLoading(false);
      return;
    }

    const commentsToSend = String(comments).trim();

    if (!commentsToSend) { 
        setMessage("Comments field is required. Please provide valid comments.");
        setMessageType('danger');
        setSubmitLoading(false);
        return;
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      };
      
      const payload = {
        staff: parseInt(selectedStaffId, 10), 
        rating: parseInt(rating, 10),        
        feedback: commentsToSend,             
      };

      const response = await axios.post(`${API_BASE_URL}/api/performance-reviews/`, payload, config);
      
      setMessage(response.data.message || "Performance review submitted successfully!");
      setMessageType('success');
      setSelectedStaffId('');
      setRating('');
      setComments('');
    } catch (err) {
      console.error("Error submitting performance review:", err.response ? err.response.data : err);
      let errorMessage = "Failed to submit performance review. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object') {
          const errors = err.response.data;
          if (errors.detail) {
            errorMessage = errors.detail;
          } else if (errors.message) {
            errorMessage = errors.message;
          } else {
            errorMessage = Object.entries(errors)
              .map(([key, value]) => {
                if (key === 'feedback' && Array.isArray(value)) {
                  return `Comments: ${value.join(', ')}`;
                }
                return `${key}: ${Array.isArray(value) ? value.join(', ') : value}`;
              })
              .join('; ');
          }
        } else {
          errorMessage = err.response.data.toString();
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      setMessage(errorMessage);
      setMessageType('danger');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!user || (user.role !== 'hr' && user.role !== 'admin')) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="danger" className="text-center">
          Access Denied. Only HR or Admin can mark performance.
        </Alert>
      </Container>
    );
  }

  return (
    <div
      className="d-flex flex-column align-items-center w-100"
      style={{
        background: 'linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%)',
        padding: '20px',
        minHeight: '100vh',
        overflowY: 'auto',
      }}
    >
      <Container className="my-5" style={{ maxWidth: '700px' }}>
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h2 className="text-center mb-4 text-primary fw-bold">Mark Staff Performance</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading staff list...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            {!loading && !error && staffList.length === 0 && (
              <Alert variant="info" className="text-center">
                No staff members found to mark performance for.
              </Alert>
            )}

            {!loading && !error && staffList.length > 0 && (
              <Form onSubmit={handleSubmit}>
                {message && <Alert variant={messageType} className="my-3">{message}</Alert>}

                <Form.Group className="mb-3" controlId="staffSelect">
                  <Form.Label>Select Staff Member</Form.Label>
                  <Form.Select 
                    value={selectedStaffId} 
                    onChange={(e) => setSelectedStaffId(e.target.value)} 
                    required 
                    disabled={submitLoading}
                    className="rounded-pill"
                  >
                    <option value="">-- Select a Staff Member --</option>
                    {staffList.map(staff => (
                      <option key={staff.id} value={staff.id}>{staff.name} ({staff.username}) - {staff.position}</option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3" controlId="rating">
                  <Form.Label>Rating (1-5)</Form.Label>
                  <Form.Control
                    type="number"
                    name="rating"
                    placeholder="Enter rating (1-5)"
                    min="1"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    required
                    disabled={submitLoading}
                    className="rounded-pill"
                  />
                </Form.Group>

                <Form.Group className="mb-4" controlId="comments">
                  <Form.Label>Comments</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="comments"
                    placeholder="Enter performance comments..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    required
                    disabled={submitLoading}
                    className="rounded-3"
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 py-2 rounded-pill shadow"
                  disabled={submitLoading || !selectedStaffId || !rating || !comments.trim()}
                >
                  {submitLoading ? <Spinner animation="border" size="sm" className="me-2" /> : 'Submit Review'}
                </Button>
              </Form>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default HrMarkPerformance;
