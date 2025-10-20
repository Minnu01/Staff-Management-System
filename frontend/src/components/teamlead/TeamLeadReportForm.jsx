import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Alert, Spinner, Row, Col } from 'react-bootstrap';

const API_BASE_URL = 'http://localhost:8000';

function TeamLeadReportForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    report_data: {}
  });
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        if (parsedUser.role !== 'teamlead') {
          setMessage("Access Denied. Only Team Leads can submit reports.");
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
    setMessage(null);
    setMessageType(null);
    const { name, value } = e.target;
    if (name.startsWith('report_data_')) {
        const dataKey = name.replace('report_data_', '');
        setFormData(prev => ({
            ...prev,
            report_data: {
                ...prev.report_data,
                [dataKey]: value
            }
        }));
    } else {
        setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setMessageType(null);

    if (!user || !user.token || user.role !== 'teamlead') {
      setMessage("Authentication required or insufficient permissions. Please log in as a Team Lead.");
      setMessageType('danger');
      setLoading(false);
      return;
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      };

      const dataToSend = {
          title: formData.title,
          description: formData.description,
          report_data: formData.report_data
      };

      const response = await axios.post(`${API_BASE_URL}/api/teamlead/reports/submit/`, dataToSend, config);
      
      setMessage(response.data.message || "Report submitted successfully!");
      setMessageType('success');
      setFormData({ title: '', description: '', report_data: {} });
    } catch (err) {
      console.error("Error submitting report:", err.response || err);
      let errorMessage = "Failed to submit report. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Report submission API endpoint not found. Ensure backend is configured correctly.";
        } else if (typeof err.response.data === 'object') {
            errorMessage = Object.values(err.response.data).flat().join('; ');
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
      className="d-flex flex-column align-items-center flex-grow-1 overflow-auto"
      style={{
        background: 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)',
        padding: '20px',
      }}
    >
      <Container className="my-5" style={{ maxWidth: '700px' }}>
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h2 className="text-center mb-4 text-primary fw-bold">Submit Team Report</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Submitting report...</p>
              </div>
            )}
            {message && <Alert variant={messageType} className="my-3">{message}</Alert>}

            {user && user.role === 'teamlead' ? (
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="title">
                  <Form.Label>Report Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    placeholder="e.g., Weekly Project Progress Summary"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="rounded-pill" 
                  />
                </Form.Group>

                <Form.Group className="mb-4" controlId="description">
                  <Form.Label>Report Summary/Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="description"
                    placeholder="Provide a brief overview or key highlights of the report..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                    className="rounded-3" 
                  />
                </Form.Group>

                <h5 className="mb-3 text-secondary">Detailed Report Data (Optional)</h5>
                <Row className="mb-3">
                    <Col md={6}>
                        <Form.Group controlId="report_data_total_tasks_completed" className="mb-3">
                            <Form.Label className="small text-muted">Total Tasks Completed (This Period)</Form.Label>
                            <Form.Control
                                type="number"
                                name="report_data_total_tasks_completed"
                                placeholder="e.g., 25"
                                value={formData.report_data.total_tasks_completed || ''}
                                onChange={handleChange}
                                className="rounded-pill" 
                            />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group controlId="report_data_overdue_tasks" className="mb-3">
                            <Form.Label className="small text-muted">Overdue Tasks</Form.Label>
                            <Form.Control
                                type="number"
                                name="report_data_overdue_tasks"
                                placeholder="e.g., 3"
                                value={formData.report_data.overdue_tasks || ''}
                                onChange={handleChange}
                                className="rounded-pill" 
                            />
                        </Form.Group>
                    </Col>
                </Row>
                <Form.Group className="mb-4" controlId="report_data_issues">
                    <Form.Label className="small text-muted">Key Issues/Blockers</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={2}
                        name="report_data_key_issues"
                        placeholder="e.g., Resource shortage, technical blockers"
                        value={formData.report_data.key_issues || ''}
                        onChange={handleChange}
                        className="rounded-3" 
                    />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 py-2 rounded-pill shadow"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Report'
                  )}
                </Button>
              </Form>
            ) : (
              <Alert variant="info" className="text-center">
                Please log in as a Team Lead user to submit reports.
              </Alert>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default TeamLeadReportForm;
