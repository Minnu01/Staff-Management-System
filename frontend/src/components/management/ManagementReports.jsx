import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Spinner, Alert, ListGroup, ListGroupItem, Badge, Button, Modal, Form, Collapse } from 'react-bootstrap';
import { ChevronDown, ChevronUp } from 'lucide-react'; 

const API_BASE_URL = 'http://localhost:8000'; 

function ManagementReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
  const [statusUpdateError, setStatusUpdateError] = useState(null);
  const [expandedReportId, setExpandedReportId] = useState(null); 

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        if (parsedUser.role !== 'management') {
          setError("Access Denied. Only Management can view and update reports.");
          setLoading(false);
          return;
        }
        fetchReports(parsedUser.token);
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

  const fetchReports = async (token) => {
    setLoading(true);
    setError(null);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };
      const response = await axios.get(`${API_BASE_URL}/api/reports/`, config);
      setReports(response.data);
    } catch (err) {
      console.error("Error fetching reports:", err.response || err);
      let errorMessage = "Failed to load reports. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Reports API endpoint not found. Please ensure backend is configured correctly.";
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
      case 'Approved':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Rejected':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  const handleShowStatusModal = (report) => {
    setCurrentReport(report);
    setNewStatus(report.status); 
    setShowStatusModal(true);
    setStatusUpdateError(null);
  };

  const handleCloseStatusModal = () => {
    setShowStatusModal(false);
    setCurrentReport(null);
    setNewStatus('');
  };

  const handleUpdateStatus = async () => {
    if (!currentReport || !newStatus || !user || !user.token) {
      setStatusUpdateError("Missing report data, new status, or authentication token.");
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
      const response = await axios.patch(`${API_BASE_URL}/api/reports/${currentReport.id}/status/`, { status: newStatus }, config);

      setReports(reports.map(rep =>
        rep.id === currentReport.id ? { ...rep, status: response.data.status } : rep
      ));
      handleCloseStatusModal();
    } catch (err) {
      console.error("Error updating report status:", err.response || err);
      let errorMessage = "Failed to update report status.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
            errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'object') {
            errorMessage = Object.values(err.response.data).flat().join(' ');
        } else {
            errorMessage = err.response.data; 
        }
      } else if (err.message) {
        errorMessage = err.message; 
      }
      setStatusUpdateError(errorMessage);
    } finally {
      setStatusUpdateLoading(false);
    }
  };

  const toggleDetails = (reportId) => {
    setExpandedReportId(expandedReportId === reportId ? null : reportId);
  };

  if (!user || user.role !== 'management') {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="danger" className="text-center">
          Access Denied. Only Management can view and update reports.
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
            <h2 className="text-center mb-4 text-primary fw-bold">All Submitted Reports</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading reports...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            {!loading && !error && reports.length === 0 && (
              <Alert variant="info" className="text-center">
                No reports have been submitted yet.
              </Alert>
            )}

            {!loading && !error && reports.length > 0 && (
              <ListGroup className="report-list">
                {reports.map((report) => (
                  <ListGroupItem key={report.id} className="mb-3 p-4 rounded-3 shadow-sm report-item">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="mb-0 text-dark">{report.title}</h5>
                      <Badge pill bg={getBadgeVariant(report.status)} className="p-2 px-3 fw-bold">
                        {report.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-muted mb-2">
                      <strong>Submitted By:</strong> {report.submitted_by_name || 'N/A'} ({report.submitted_by_role || 'Unknown Role'})
                    </p>
                    {report.description && (
                      <p className="text-muted mb-2">
                        <strong>Description:</strong> {report.description}
                      </p>
                    )}
                    <small className="text-secondary">
                      <strong>Submitted On:</strong> {new Date(report.submitted_on).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </small>

                    {report.report_data && typeof report.report_data === 'object' && Object.keys(report.report_data).length > 0 && (
                        <div className="mt-3 text-end">
                            <Button
                                variant="link"
                                onClick={() => toggleDetails(report.id)}
                                aria-controls={`report-details-${report.id}`}
                                aria-expanded={expandedReportId === report.id}
                                className="p-0 text-decoration-none"
                            >
                                {expandedReportId === report.id ? (
                                    <>Hide Details <ChevronUp size={16} /></>
                                ) : (
                                    <>View Details <ChevronDown size={16} /></>
                                )}
                            </Button>
                        </div>
                    )}

                    <Collapse in={expandedReportId === report.id}>
                        <div id={`report-details-${report.id}`} className="mt-3 pt-3 border-top">
                            <h6 className="text-primary mb-2">Report Details:</h6>
                            <ul className="list-unstyled small text-muted">
                                {Object.entries(report.report_data).map(([key, value]) => (
                                    <li key={key}>
                                        <strong>{key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}:</strong> {
                                            typeof value === 'object' && value !== null
                                                ? JSON.stringify(value, null, 2) 
                                                : String(value)
                                        }
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Collapse>

                    <div className="mt-3 text-end">
                      <Button variant="outline-primary" size="sm" onClick={() => handleShowStatusModal(report)}>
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

      <Modal show={showStatusModal} onHide={handleCloseStatusModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Report Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {statusUpdateError && <Alert variant="danger">{statusUpdateError}</Alert>}
          {currentReport && (
            <Form>
              <p><strong>Report:</strong> {currentReport.title}</p>
              <p><strong>Current Status:</strong> <Badge bg={getBadgeVariant(currentReport.status)}>{currentReport.status}</Badge></p>
              <Form.Group controlId="newStatus" className="mb-3">
                <Form.Label>New Status</Form.Label>
                <Form.Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} disabled={statusUpdateLoading}>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </Form.Select>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseStatusModal} disabled={statusUpdateLoading}>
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

export default ManagementReports;
