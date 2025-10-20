import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Spinner, Alert, ListGroup, ListGroupItem, Badge, Row, Col } from 'react-bootstrap';

const API_BASE_URL = 'http://localhost:8000';

function TeamLeadTeamStatus() {
  const [teamTasks, setTeamTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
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

  useEffect(() => {
    if (user && user.token && user.role === 'teamlead') {
      fetchTeamTasks(user.token);
    } else if (user) {
        setError("You do not have permission to view this page. Only Team Leads can access this feature.");
        setLoading(false);
    }
  }, [user]); 

  const fetchTeamTasks = async (token) => {
    setLoading(true);
    setError(null);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };
      const response = await axios.get(`${API_BASE_URL}/api/teamlead/assigned-tasks/`, config);
      setTeamTasks(response.data);
    } catch (err) {
      console.error("Error fetching team tasks:", err.response || err);
      let errorMessage = "Failed to load team tasks. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Team tasks API endpoint not found. Please ensure backend is configured correctly.";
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
            <h2 className="text-center mb-4 text-primary fw-bold">Team Tasks Overview</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading team tasks...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            {!loading && !error && teamTasks.length === 0 && (
              <Alert variant="info" className="text-center">
                No tasks assigned by you to your team members yet.
              </Alert>
            )}

            {!loading && !error && teamTasks.length > 0 && (
              <ListGroup className="task-list">
                {teamTasks.map((task) => (
                  <ListGroupItem key={task.id} className="mb-3 p-4 rounded-3 shadow-sm task-item">
                    <Row className="align-items-center">
                      <Col xs={12} md={8} className="text-md-start">
                        <h4 className="mb-1 text-dark">{task.title}</h4>
                        <p className="text-muted mb-2">{task.description}</p>
                        <p className="mb-1">
                          <strong>Assigned To:</strong> {task.assigned_to_name || 'Unassigned'} ({task.assigned_to_position || 'N/A'})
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

export default TeamLeadTeamStatus;
