import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Spinner, Alert, ListGroup, ListGroupItem, Badge } from 'react-bootstrap';

const API_BASE_URL = 'http://127.0.0.1:8000';

function MyLeaveRequests() {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null); // To store authenticated user data

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        setError("User session error. Please log in again.");
        setLoading(false);
        return;
      }
    } else {
      setError("User not found. Please log in to view your leave requests.");
      setLoading(false);
      return;
    }

    const fetchMyLeaveRequests = async () => {
      setLoading(true);
      setError(null);
      const token = JSON.parse(storedUser)?.token;

      if (!token) {
        setError("Authentication token not found. Please log in.");
        setLoading(false);
        return;
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      try {
        const response = await axios.get(`${API_BASE_URL}/api/my-leave-requests/`, config);
        setLeaveRequests(response.data);
      } catch (err) {
        console.error("Error fetching my leave requests:", err.response || err);
        let errorMessage = "Failed to load your leave requests. Please try again.";
        if (err.response && err.response.data) {
          if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
            errorMessage = err.response.data.detail || err.response.data.message;
          } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Leave requests API endpoint not found. Please ensure backend is configured correctly.";
          } else if (typeof err.response.data === 'object') {
             errorMessage = Object.values(err.response.data).flat().join(' ');
          } else {
            errorMessage = err.response.data;
          }
        } else if (err.message) {
          errorMessage = err.message; // Network errors
        }
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    if (storedUser) { 
      fetchMyLeaveRequests();
    }
  }, []); 

  const getBadgeVariant = (status) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%)',
        padding: '20px',
      }}
    >
      <Container className="my-5" style={{ maxWidth: '800px' }}>
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h2 className="text-center mb-4 text-primary fw-bold">My Leave Requests</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading leave requests...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            {!loading && !error && leaveRequests.length === 0 && (
              <Alert variant="info" className="text-center">
                You have not submitted any leave requests yet.
              </Alert>
            )}

            {!loading && !error && leaveRequests.length > 0 && (
              <ListGroup className="leave-request-list">
                {leaveRequests.map((request) => (
                  <ListGroup.Item key={request.id} className="mb-3 p-4 rounded-3 shadow-sm leave-item">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="mb-0 text-dark">Leave from {request.start_date} to {request.end_date}</h5>
                      <Badge pill bg={getBadgeVariant(request.status)} className="p-2 px-3 fw-bold">
                        {request.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-muted mb-2">Reason: {request.reason}</p>
                    <small className="text-secondary">Applied on: {new Date(request.applied_on).toLocaleDateString()}</small>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default MyLeaveRequests;
