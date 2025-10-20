import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Spinner, Alert, ListGroup, ListGroupItem, Badge } from 'react-bootstrap';

const API_BASE_URL = 'http://127.0.0.1:8000';

function StaffPerformance() {
  const [performanceReviews, setPerformanceReviews] = useState([]);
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
      setError("User not found. Please log in to view your performance reviews.");
      setLoading(false);
      return;
    }

    const fetchPerformanceReviews = async () => {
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
        const response = await axios.get(`${API_BASE_URL}/api/my-performance/`, config);
        setPerformanceReviews(response.data);
      } catch (err) {
        console.error("Error fetching performance reviews:", err.response || err);
        let errorMessage = "Failed to load your performance reviews. Please try again.";
        if (err.response && err.response.data) {
          if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
            errorMessage = err.response.data.detail || err.response.data.message;
          } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Performance reviews API endpoint not found. Please ensure backend is configured correctly.";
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

    if (storedUser) { 
      fetchPerformanceReviews();
    }
  }, []); 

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
            <h2 className="text-center mb-4 text-primary fw-bold">My Performance Reviews</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading performance reviews...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            {!loading && !error && performanceReviews.length === 0 && (
              <Alert variant="info" className="text-center">
                No performance reviews available yet.
              </Alert>
            )}

            {!loading && !error && performanceReviews.length > 0 && (
              <ListGroup className="performance-review-list">
                {performanceReviews.map((review) => (
                  <ListGroupItem key={review.id} className="mb-3 p-4 rounded-3 shadow-sm review-item">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="mb-0 text-dark">Review Date: {review.date}</h5>
                      <Badge bg="primary" className="p-2 px-3 fw-bold">
                        Rating: {review.rating} / 5
                      </Badge>
                    </div>
                    <p className="text-muted mb-2">Comments: {review.comments}</p>
                    <small className="text-secondary">Reviewed by: {review.reviewed_by_name || 'N/A'}</small>
                  </ListGroupItem>
                ))}
              </ListGroup>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default StaffPerformance;
