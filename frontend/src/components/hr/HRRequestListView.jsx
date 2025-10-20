import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Spinner, Alert, ListGroup, ListGroupItem, Badge, Button, Modal, Form } from 'react-bootstrap';

const API_BASE_URL = 'http://localhost:8000';

function HRRequestListView() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentRequest, setCurrentRequest] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
  const [statusUpdateError, setStatusUpdateError] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        if (parsedUser.role !== 'hr' && parsedUser.role !== 'admin') {
          setError("Access Denied. Only HR or Admin can view HR requests.");
          setLoading(false);
          return;
        }
        fetchRequests(parsedUser.token);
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

  const fetchRequests = async (token) => {
    setLoading(true);
    setError(null);
    if (!token) {
        setError("Authentication token is missing. Please log in.");
        setLoading(false);
        return;
    }
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };
      const response = await axios.get(`${API_BASE_URL}/api/hr/requests/`, config);
      setRequests(response.data);
    } catch (err) {
      console.error("Error fetching HR requests:", err.response || err);
      let errorMessage = "Failed to load HR requests. Please try again.";
      if (err.response) {
        if (err.response.status === 401) {
            errorMessage = "Unauthorized. Your session may have expired. Please log in again.";
        } else if (err.response.data) {
            if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
                errorMessage = err.response.data.detail || err.response.data.message;
            } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
                errorMessage = "HR requests API endpoint not found. Please ensure backend is configured correctly.";
            } else if (typeof err.response.data === 'object') {
                errorMessage = Object.values(err.response.data).flat().join(' ');
            } else {
                errorMessage = err.response.data;
            }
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
    switch (status && status.toLowerCase()) {
      case 'resolved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  const handleShowModal = (request) => {
    setCurrentRequest(request);
    setNewStatus(request.status);
    setShowModal(true);
    setStatusUpdateError(null);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentRequest(null);
    setNewStatus('');
  };

  const handleUpdateStatus = async () => {
    if (!currentRequest || !newStatus || !user || !user.token) {
      setStatusUpdateError("Missing request data, new status, or authentication token.");
      return;
    }

    setStatusUpdateLoading(true);
    setStatusUpdateError(null);

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      };
      
      const statusToSend = newStatus;

      const response = await axios.patch(
        `${API_BASE_URL}/api/hr/requests/${currentRequest.id}/`,
        { status: statusToSend },
        config
      );

      setRequests(requests.map(req =>
        req.id === currentRequest.id ? { ...req, status: response.data.status } : req
      ));
      handleCloseModal();
    } catch (err) {
      console.error("Error updating HR request status:", err.response || err);
      let errorMessage = "Failed to update HR request status.";
      if (err.response) {
        if (err.response.status === 401) {
            errorMessage = "Unauthorized to update this request. Your session may have expired. Please log in again.";
        } else if (err.response.data) {
            if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.error)) {
                errorMessage = err.response.data.detail || err.response.data.error;
            } else if (typeof err.response.data === 'object' && err.response.data.status && Array.isArray(err.response.data.status)) {
                errorMessage = `Invalid Status: ${err.response.data.status.join(', ')}. Please select a valid option.`;
            }
            else if (typeof err.response.data === 'object') {
                errorMessage = Object.values(err.response.data).flat().join(' ');
            } else {
                errorMessage = err.response.data;
            }
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      setStatusUpdateError(errorMessage);
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!user || (user.role !== 'hr' && user.role !== 'admin')) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="danger" className="text-center">
          Access Denied. Only HR or Admin can view HR requests.
        </Alert>
      </Container>
    );
  }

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
            <h2 className="text-center mb-4 text-primary fw-bold">All HR Requests</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading HR requests...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            {!loading && !error && requests.length === 0 && (
              <Alert variant="info" className="text-center">
                No HR requests found.
              </Alert>
            )}

            {!loading && !error && requests.length > 0 && (
              <ListGroup className="hr-request-list">
                {requests.map((request) => (
                  <ListGroupItem key={request.id} className="mb-3 p-4 rounded-3 shadow-sm request-item">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="mb-0 text-dark">Request Title: {request.title}</h5>
                      <Badge pill bg={getBadgeVariant(request.status)} className="p-2 px-3 fw-bold">
                        {request.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-muted mb-2">
                      <strong>Requested By:</strong> {request.requested_by_name || 'N/A'}
                    </p>
                    <p className="text-muted mb-2">
                      <strong>Description:</strong> {request.description}
                    </p>
                    <small className="text-secondary">
                      Requested On: {new Date(request.requested_on).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </small>

                    <div className="mt-3 text-end">
                      <Button variant="outline-primary" size="sm" onClick={() => handleShowModal(request)}>
                        Update Status
                      </Button>
                    </div>
                  </ListGroupItem>
                ))}
              </ListGroup>
            )}
          </Card.Body>
        </Card>
      </Container>

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update HR Request Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {statusUpdateError && <Alert variant="danger">{statusUpdateError}</Alert>}
          {currentRequest && (
            <Form>
              <p><strong>Title:</strong> {currentRequest.title}</p>
              <p><strong>Requested By:</strong> {currentRequest.requested_by_name}</p>
              <p><strong>Current Status:</strong> <Badge bg={getBadgeVariant(currentRequest.status)}>{currentRequest.status}</Badge></p>
              <Form.Group controlId="newStatus" className="mb-3">
                <Form.Label>New Status</Form.Label>
                <Form.Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} disabled={statusUpdateLoading}>
                  <option value="Pending">Pending</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </Form.Select>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal} disabled={statusUpdateLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateStatus} disabled={statusUpdateLoading}>
            {statusUpdateLoading ? <Spinner animation="border" size="sm" /> : 'Save Changes'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default HRRequestListView;
