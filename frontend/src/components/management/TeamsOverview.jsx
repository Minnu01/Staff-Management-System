import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Card, Spinner, Alert, ListGroup, ListGroupItem, Badge, Row, Col, Button, Collapse } from 'react-bootstrap';
import { ChevronDown, ChevronUp } from 'lucide-react'; 

const API_BASE_URL = 'http://localhost:8000';

function TeamsOverview() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [expandedTeamLeadId, setExpandedTeamLeadId] = useState(null); 

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        if (parsedUser.role !== 'management') {
          setError("Access Denied. Only Management can view team overview.");
          setLoading(false);
          return;
        }
        fetchTeamsOverview(parsedUser.token);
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

  const fetchTeamsOverview = async (token) => {
    setLoading(true);
    setError(null);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };
      const response = await axios.get(`${API_BASE_URL}/api/teams/overview/`, config);
      setTeams(response.data);
    } catch (err) {
      console.error("Error fetching teams overview:", err.response || err);
      let errorMessage = "Failed to load teams overview. Please try again.";
      if (err.response) {
        if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.message)) {
          errorMessage = err.response.data.detail || err.response.data.message;
        } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
            errorMessage = "Teams overview API endpoint not found. Please ensure backend is configured correctly.";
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

  const toggleDetails = (teamLeadId) => {
    setExpandedTeamLeadId(expandedTeamLeadId === teamLeadId ? null : teamLeadId);
  };

  const getTaskStatusVariant = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'info';
      case 'pending': return 'warning';
      default: return 'secondary';
    }
  };


  if (!user || user.role !== 'management') {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="danger" className="text-center">
          Access Denied. Only Management can view team overview.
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
            <h2 className="text-center mb-4 text-primary fw-bold">Teams Overview</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Loading teams overview...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            {!loading && !error && teams.length === 0 && (
              <Alert variant="info" className="text-center">
                No teams found or no team leads registered.
              </Alert>
            )}

            {!loading && !error && teams.length > 0 && (
              <ListGroup className="teams-list">
                {teams.map((teamLead) => (
                  <ListGroupItem
                    key={teamLead.id}
                    className="mb-4 p-4 rounded-3 shadow-sm team-item"
                  >
                    <Row className="align-items-center">
                      <Col xs={12} md={8} className="text-md-start">
                        <h4 className="mb-1 text-dark">
                          Team Lead: {teamLead.name} ({teamLead.username})
                        </h4>
                        <p className="text-muted mb-2">{teamLead.position}</p>
                        <p className="mb-1">
                          <strong>Total Staff Managed:</strong> {teamLead.staff_count}
                        </p>
                      </Col>
                      <Col xs={12} md={4} className="text-md-end mt-3 mt-md-0">
                        <Button
                            variant="link"
                            onClick={() => toggleDetails(teamLead.id)}
                            aria-controls={`team-details-${teamLead.id}`}
                            aria-expanded={expandedTeamLeadId === teamLead.id}
                            className="p-0 text-decoration-none"
                        >
                            {expandedTeamLeadId === teamLead.id ? (
                                <>Hide Details <ChevronUp size={16} /></>
                            ) : (
                                <>View Details <ChevronDown size={16} /></>
                            )}
                        </Button>
                      </Col>
                    </Row>

                    <Collapse in={expandedTeamLeadId === teamLead.id}>
                        <div id={`team-details-${teamLead.id}`} className="mt-3 pt-3 border-top">
                            {teamLead.staff_under_team_lead && teamLead.staff_under_team_lead.length > 0 ? (
                                <>
                                    <h6 className="text-primary mb-3">Team Members:</h6>
                                    <ListGroup variant="flush">
                                        {teamLead.staff_under_team_lead.map(staffMember => (
                                            <ListGroupItem key={staffMember.id} className="bg-light mb-2 rounded-2">
                                                <h6 className="mb-1 text-dark">{staffMember.name} ({staffMember.username})</h6>
                                                <p className="small text-muted mb-1">Role: {staffMember.role}, Position: {staffMember.position}</p>

                                                {staffMember.tasks_assigned_by_this_lead && staffMember.tasks_assigned_by_this_lead.length > 0 ? (
                                                    <div className="mt-2 border-top pt-2">
                                                        <strong className="d-block text-secondary mb-1">Assigned Tasks:</strong>
                                                        <ul className="list-unstyled small mb-0">
                                                            {staffMember.tasks_assigned_by_this_lead.map(task => (
                                                                <li key={task.id} className="mb-1">
                                                                    - {task.title} (<Badge bg={getTaskStatusVariant(task.status)}>{task.status.replace(/_/g, ' ').toUpperCase()}</Badge>)
                                                                    {task.due_date && <span className="ms-2 text-muted">Due: {task.due_date}</span>}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                ) : (
                                                    <p className="small text-muted mt-2 mb-0">No tasks assigned by this team lead to this staff member.</p>
                                                )}
                                            </ListGroupItem>
                                        ))}
                                    </ListGroup>
                                </>
                            ) : (
                                <Alert variant="info" className="text-center mt-3 mb-0">
                                    No staff members are assigned to this team lead.
                                </Alert>
                            )}
                        </div>
                    </Collapse>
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

export default TeamsOverview;
