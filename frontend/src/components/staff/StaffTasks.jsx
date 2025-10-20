import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Row, Col, Card, Spinner, Alert, ListGroup, Badge } from 'react-bootstrap';

const API_BASE_URL = 'http://127.0.0.1:8000';

function StaffTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  const getAuthToken = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser.token;
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        return null;
      }
    }
    return null;
  };

  useEffect(() => {
    const loggedInUser = JSON.parse(localStorage.getItem('user'));
    setUser(loggedInUser);

    const fetchMyTasks = async () => {
      setLoading(true);
      setError(null);
      const token = getAuthToken();

      if (!token) {
        setError("You are not logged in. Please log in to view your tasks.");
        setLoading(false);
        return;
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      try {
        const response = await axios.get(`${API_BASE_URL}/api/my-tasks/`, config);
        setTasks(response.data);
      } catch (err) {
        console.error("Error fetching my tasks:", err.response || err);
        let errorMessage = "Failed to load your tasks. Please try again.";
        if (err.response && err.response.data) {
          if (typeof err.response.data === 'object' && err.response.data.detail) {
            errorMessage = err.response.data.detail;
          } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Task API endpoint not found. Please ensure backend is configured correctly.";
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

    fetchMyTasks();
  }, []);

  const getBadgeVariant = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'info';
      case 'pending':
        return 'warning';
      case 'cancelled':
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
      <Container className="my-5" style={{ maxWidth: '900px' }}>
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h2 className="text-center mb-4 text-primary fw-bold">My Assigned Tasks</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading tasks...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            {!loading && !error && tasks.length === 0 && (
              <Alert variant="info" className="text-center">
                You currently have no tasks assigned.
              </Alert>
            )}

            {!loading && !error && tasks.length > 0 && (
              <ListGroup className="task-list">
                {tasks.map((task) => (
                  <ListGroup.Item key={task.id} className="mb-3 p-4 rounded-3 shadow-sm task-item">
                    <Row className="align-items-center">
                      <Col xs={12} md={8} className="text-md-start">
                        <h4 className="mb-1 text-dark">{task.title}</h4>
                        <p className="text-muted mb-2">{task.description}</p>
                        <p className="mb-1">
                          <strong>Assigned By:</strong> {task.assigned_by_name || 'N/A'}
                        </p>
                        <p className="mb-1">
                          <strong>Assigned Date:</strong> {task.assigned_date}
                        </p>
                        <p className="mb-0">
                          <strong>Due Date:</strong> {task.due_date}
                        </p>
                      </Col>
                      <Col xs={12} md={4} className="text-md-end mt-3 mt-md-0">
                        <Badge pill bg={getBadgeVariant(task.status)} className="p-2 px-3 fw-bold">
                          {task.status.replace(/_/g, ' ').toUpperCase()}
                        </Badge>
                      </Col>
                    </Row>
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

export default StaffTasks;
