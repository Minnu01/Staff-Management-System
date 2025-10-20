import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Alert, Spinner, Table, Modal } from 'react-bootstrap';

const API_BASE_URL = 'http://localhost:8000'; 

function TeamLeadPerformanceReport() {
    const [staffList, setStaffList] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState('');
    const [performanceData, setPerformanceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reportLoading, setReportLoading] = useState(false); 
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                if (parsedUser.role !== 'teamlead') {
                    setError("Access Denied. Only Team Leads can generate performance reports.");
                    setLoading(false);
                    return;
                }
                fetchStaffForAssignment(parsedUser.token);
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

    const fetchStaffForAssignment = async (token) => {
        setLoading(true);
        setError(null);
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };
            const response = await axios.get(`${API_BASE_URL}/api/staff-for-assignment/`, config);
            setStaffList(response.data);
        } catch (err) {
            console.error("Error fetching staff for assignment:", err.response || err);
            let errorMessage = "Failed to load staff list. Please try again.";
            if (err.response && err.response.data && (err.response.data.detail || err.response.data.error)) {
                errorMessage = err.response.data.detail || err.response.data.error;
            } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
                errorMessage = "Staff list API endpoint not found. Ensure backend is configured correctly.";
            } else if (err.response && err.response.data) {
                errorMessage = Object.values(err.response.data).flat().join(' ');
            }
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateReport = async (e) => {
        e.preventDefault();
        setReportLoading(true);
        setError(null);
        setPerformanceData(null);

        if (!selectedStaff) {
            setError("Please select a staff member.");
            setReportLoading(false);
            return;
        }
        if (!user || !user.token) {
            setError("Authentication required to generate report.");
            setReportLoading(false);
            return;
        }

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            };
            const response = await axios.get(`${API_BASE_URL}/api/teamlead/staff-performance/${selectedStaff}/`, config);
            setPerformanceData(response.data);
        } catch (err) {
            console.error("Error generating performance report:", err.response || err);
            let errorMessage = "Failed to generate report. Please try again.";
            if (err.response && err.response.data) {
                if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
                    errorMessage = err.response.data.detail || err.response.data.message;
                } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
                    errorMessage = "Performance report API endpoint not found. Ensure backend is configured correctly.";
                } else if (err.response.data) {
                    errorMessage = Object.values(err.response.data).flat().join(' ');
                }
            } else if (err.message) {
                errorMessage = err.message;
            }
            setError(errorMessage);
        } finally {
            setReportLoading(false);
        }
    };

    if (!user || user.role !== 'teamlead') {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
                <Alert variant="danger" className="text-center">
                    Access Denied. Only Team Leads can generate performance reports.
                </Alert>
            </Container>
        );
    }

    return (
        <div
            className="d-flex flex-column align-items-center justify-content-center"
            style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)',
                padding: '20px',
            }}
        >
            <Container className="my-5" style={{ maxWidth: '800px' }}>
                <Card className="shadow-lg p-4 rounded-3 border-0 mb-5">
                    <Card.Body>
                        <h2 className="text-center mb-4 text-primary fw-bold">Generate Performance Report</h2>

                        {loading && (
                            <div className="text-center my-3">
                                <Spinner animation="border" size="sm" />
                                <p className="mt-2 text-muted">Loading staff list...</p>
                            </div>
                        )}
                        {error && <Alert variant="danger" className="my-3">{error}</Alert>}

                        {!loading && !error && staffList.length === 0 && (
                            <Alert variant="info" className="text-center">No staff members available for reporting.</Alert>
                        )}

                        {!loading && staffList.length > 0 && (
                            <Form onSubmit={handleGenerateReport}>
                                <Form.Group className="mb-4" controlId="selectStaff">
                                    <Form.Label>Select Staff Member</Form.Label>
                                    <Form.Select
                                        value={selectedStaff}
                                        onChange={(e) => { setSelectedStaff(e.target.value); setError(null); setPerformanceData(null); }}
                                        required
                                    >
                                        <option value="">-- Select a Staff Member --</option>
                                        {staffList.map(staff => (
                                            <option key={staff.id} value={staff.id}>
                                                {staff.name} ({staff.username})
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>

                                <Button variant="primary" type="submit" className="w-100 py-2" disabled={reportLoading || !selectedStaff}>
                                    {reportLoading ? <Spinner animation="border" size="sm" className="me-2" /> : 'Generate Report'}
                                </Button>
                            </Form>
                        )}
                    </Card.Body>
                </Card>

                {!reportLoading && performanceData && (
                    <Card className="shadow-lg p-4 rounded-3 border-0">
                        <Card.Body>
                            <h3 className="text-center mb-4 text-primary fw-bold">Performance Summary for {performanceData.staff_name}</h3>
                            <Table striped bordered hover responsive className="text-center">
                                <tbody>
                                    <tr>
                                        <th>Total Tasks</th>
                                        <td>{performanceData.total_tasks}</td>
                                    </tr>
                                    <tr>
                                        <th>Completed Tasks</th>
                                        <td>{performanceData.completed_count} ({performanceData.completed_percentage}%)</td>
                                    </tr>
                                    <tr>
                                        <th>In Progress Tasks</th>
                                        <td>{performanceData.in_progress_count} ({performanceData.in_progress_percentage}%)</td>
                                    </tr>
                                    <tr>
                                        <th>Pending Tasks</th>
                                        <td>{performanceData.pending_count} ({performanceData.pending_percentage}%)</td>
                                    </tr>
                                </tbody>
                            </Table>

                            {performanceData.detailed_tasks && performanceData.detailed_tasks.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="mb-3 text-secondary">Detailed Task List:</h4>
                                    <ListGroup>
                                        {performanceData.detailed_tasks.map(task => (
                                            <ListGroup.Item key={task.id} className="mb-2 p-3 rounded-3 shadow-sm">
                                                <h5>{task.title}</h5>
                                                <p className="text-muted mb-1">{task.description}</p>
                                                <small className="d-block">Assigned Date: {task.assigned_date}</small>
                                                <small className="d-block">Due Date: {task.due_date}</small>
                                                <Badge bg={
                                                    task.status === 'completed' ? 'success' :
                                                    task.status === 'in_progress' ? 'info' :
                                                    'warning'
                                                } className="mt-2">
                                                    {task.status.replace(/_/g, ' ').toUpperCase()}
                                                </Badge>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                </div>
                            )}
                            {performanceData.detailed_tasks && performanceData.detailed_tasks.length === 0 && (
                                <Alert variant="info" className="text-center mt-4">No tasks found for this staff member.</Alert>
                            )}
                        </Card.Body>
                    </Card>
                )}
            </Container>
        </div>
    );
}

export default TeamLeadPerformanceReport;
