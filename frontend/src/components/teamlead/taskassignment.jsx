import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Alert, Spinner, Row, Col, ListGroup, Badge } from 'react-bootstrap';
const API_BASE_URL = 'http://localhost:8000';

function TaskAssignment() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assigned_to: '',
    due_date: '',
    status: 'pending'
  });
  const [staffList, setStaffList] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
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

    if (loggedInUser && loggedInUser.token) {
      fetchTasksAndStaff(loggedInUser.token);
    } else {
      setError("User not authenticated. Please log in.");
      setLoading(false);
    }
  }, []);

  const fetchTasksAndStaff = async (token) => {
    setLoading(true);
    setError(null);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      const tasksResponse = await axios.get(`${API_BASE_URL}/api/tasks/`, config);
      setTasks(tasksResponse.data);

      const staffResponse = await axios.get(`${API_BASE_URL}/api/staff-for-assignment/`, config);
      setStaffList(staffResponse.data);

    } catch (err) {
      console.error("Error fetching data:", err.response || err);
      let errorMessage = "Failed to load data (tasks or staff). Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "API endpoint not found for tasks or staff. Ensure backend is configured correctly.";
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError(null);
    setSuccessMessage(null);

    const token = getAuthToken();
    if (!token) {
      setError("Authentication required to assign a task.");
      setFormLoading(false);
      return;
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };

    const dataToSend = {
      ...formData,
      assigned_to: formData.assigned_to ? parseInt(formData.assigned_to, 10) : null
    };

    try {
      const response = await axios.post(`${API_BASE_URL}/api/tasks/`, dataToSend, config);
      setSuccessMessage("Task assigned successfully!");
      setTasks(prevTasks => [response.data, ...prevTasks]);
      setFormData({
        title: '',
        description: '',
        assigned_to: '',
        due_date: '',
        status: 'pending'
      });
    } catch (err) {
      console.error("Error assigning task:", err.response ? err.response.data : err);
      let errorMessage = "Failed to assign task. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'object') {
          errorMessage = Object.values(err.response.data).flat().join('; ');
        } else {
            errorMessage = err.response.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      setError(errorMessage);
    } finally {
      setFormLoading(false);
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

  if (!user || user.role !== 'teamlead') {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="danger" className="text-center">
          Access Denied. Only Team Leads can assign tasks.
        </Alert>
      </Container>
    );
  }

  return (
    <div
      className="d-flex flex-column w-100" 
      style={{
        background: 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)',
        padding: '20px',
        minHeight: '100vh', 
        overflowY: 'auto', 
      }}
    >
      <Container className="my-5" style={{ maxWidth: '900px' }}>
        <h2 className="text-center mb-4 text-primary fw-bold">Assign New Task</h2>
        <Card className="shadow-lg p-4 rounded-3 border-0 mb-5">
          <Card.Body>
            {formLoading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Submitting task...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}
            {successMessage && <Alert variant="success" className="my-3">{successMessage}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="title">
                    <Form.Label>Task Title</Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      placeholder="Enter task title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      className="rounded-pill"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="assigned_to">
                    <Form.Label>Assign To Staff</Form.Label>
                    <Form.Select
                      name="assigned_to"
                      value={formData.assigned_to}
                      onChange={handleChange}
                      required
                      className="rounded-pill"
                    >
                      <option value="">-- Select Staff --</option>
                      {staffList.map(staff => (
                        <option key={staff.id} value={staff.id}>
                          {staff.name} ({staff.position})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3" controlId="description">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  placeholder="Enter task description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  className="rounded-3"
                />
              </Form.Group>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="due_date">
                    <Form.Label>Due Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="due_date"
                      value={formData.due_date}
                      onChange={handleChange}
                      required
                      className="rounded-pill"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="status">
                    <Form.Label>Status</Form.Label>
                    <Form.Select 
                      name="status" 
                      value={formData.status} 
                      onChange={handleChange}
                      className="rounded-pill"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Button variant="primary" type="submit" className="w-100 py-2 rounded-pill shadow" disabled={formLoading}>
                {formLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Assigning...
                  </>
                ) : (
                  'Assign Task'
                )}
              </Button>
            </Form>
          </Card.Body>
        </Card>

        {loading ? (
            <div className="text-center my-4">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading existing tasks...</p>
            </div>
        ) : error ? (
            <Alert variant="danger" className="my-4">{error}</Alert>
        ) : tasks.length === 0 ? (
            <Alert variant="info" className="text-center my-4">No tasks assigned by you yet.</Alert>
        ) : (
            <>
                <h3 className="text-center mb-4 text-secondary">My Assigned Tasks (Recent)</h3>
                <ListGroup className="rounded-3 shadow-sm">
                    {tasks.map(task => (
                        <ListGroup.Item key={task.id} className="mb-3 p-4 rounded-3 shadow-sm border">
                            <Row className="align-items-center">
                                <Col md={8}>
                                    <h5>{task.title}</h5>
                                    <p className="text-muted mb-1">{task.description}</p>
                                    <small className="d-block">Assigned to: <strong>{task.assigned_to_name}</strong> ({task.assigned_to_position})</small>
                                    <small className="d-block">Due: {task.due_date}</small>
                                </Col>
                                <Col md={4} className="text-md-end mt-2 mt-md-0">
                                    <Badge bg={getBadgeVariant(task.status)} className="p-2 px-3 fw-bold rounded-pill">
                                        {task.status.replace(/_/g, ' ').toUpperCase()}
                                    </Badge>
                                </Col>
                            </Row>
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            </>
        )}
      </Container>
    </div>
  );
}

export default TaskAssignment;
