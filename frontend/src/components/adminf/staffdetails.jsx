import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Container, Table, Button, Alert, Spinner, Modal, Form, Card, InputGroup, FormControl, Dropdown, DropdownButton, Row, Col } from 'react-bootstrap';

const API_BASE_URL = 'http://127.0.0.1:8000';

const StaffDetails = () => {
    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null); 

    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('');
    const [filterPosition, setFilterPosition] = useState(''); 

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false); 
    const [staffToDelete, setStaffToDelete] = useState(null);

    const [showEditModal, setShowEditModal] = useState(false);
    const [currentStaffToEdit, setCurrentStaffToEdit] = useState(null);
    const [editFormData, setEditFormData] = useState({
        email: '',
        phone: '',
        position: ''
    });
    const [editLoading, setEditLoading] = useState(false);
    const [editError, setEditError] = useState(null);
    const [editSuccessMessage, setEditSuccessMessage] = useState(null);

    const ROLE_CHOICES = [
        'admin', 'hr', 'management', 'teamlead', 'staff'
    ];
    const POSITION_CHOICES = [
        'Software Developer', 'HR Manager', 'Team Lead', 'Project Manager', 'Intern', 'QA Engineer' 
    ];

    const fetchStaff = useCallback(async (token, term, role, position) => {
        setLoading(true);
        setError(null);

        console.log("DEBUG (fetchStaff): Token received:", token ? "Present (Starts with: " + token.substring(0, 10) + "...)" : "Missing");

        if (!token) {
            setError("Authentication token not found. Please log in.");
            setLoading(false);
            return;
        }

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                params: { 
                    search: term,
                    role: role,
                    position: position
                }
            };
            const response = await axios.get(`${API_BASE_URL}/api/staffdetails/`, config);
            
            setStaffList(response.data);
            console.log("DEBUG (fetchStaff): API call made with params:", { term, role, position });
        } catch (err) {
            console.error("Error fetching staff:", err.response || err);
            let errorMessage = "Failed to fetch staff details. Please ensure backend is running.";
            if (err.response) {
                if (err.response.status === 401) {
                    errorMessage = "Unauthorized. Your session may have expired or you don't have permission. Please log in again.";
                } else if (err.response.data && typeof err.response.data === 'string') {
                    if (err.response.data.includes('Page not found at')) {
                        errorMessage = "API endpoint not found or misconfigured. Check backend URL and server status.";
                    } else {
                        errorMessage = err.response.data;
                    }
                } else if (err.response.data && err.response.data.detail) {
                    errorMessage = err.response.data.detail;
                } else if (err.message) {
                    errorMessage = err.message;
                } else if (err.response.data) {
                    errorMessage = Object.values(err.response.data).flat().join(' ');
                }
            }
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []); 

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser); 
                if (parsedUser.role !== 'admin') {
                    setError("Access Denied. Only Admin users can view and manage staff details.");
                    setLoading(false);
                    return;
                }
                // Call fetchStaff with the current state values
                fetchStaff(parsedUser.token, searchTerm, filterRole, filterPosition);
            } catch (e) {
                console.error("Failed to parse user data from localStorage:", e);
                setError("User session error. Please log in again.");
                setLoading(false);
            }
        } else {
            setError("User data not found. Please log in.");
            setLoading(false);
        }
    }, [searchTerm, filterRole, filterPosition, fetchStaff]); 

    // --- Search and Filter Handlers ---
    const handleSearchChange = (e) => {
        const newSearchTerm = e.target.value;
        setSearchTerm(newSearchTerm);
        console.log("DEBUG (handleSearchChange): New searchTerm:", newSearchTerm);
    };

    const handleRoleFilterChange = (role) => {
        const newRole = role === filterRole ? '' : role;
        setFilterRole(newRole); 
        console.log("DEBUG (handleRoleFilterChange): New filterRole:", newRole); 
    };

    const handlePositionFilterChange = (position) => {
        const newPosition = position === filterPosition ? '' : position;
        setFilterPosition(newPosition); 
        console.log("DEBUG (handlePositionFilterChange): New filterPosition:", newPosition); 
    };

    const handleDeleteClick = (staffId) => {
        setStaffToDelete(staffId);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        setShowDeleteConfirm(false);
        setLoading(true); 
        setError(null);
        try {
            const token = user?.token; 
            if (!token) {
                setError("Authentication token not found. Please log in.");
                setLoading(false);
                return;
            }
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.delete(`${API_BASE_URL}/api/staffdetails/${staffToDelete}/`, config); 
            fetchStaff(token, searchTerm, filterRole, filterPosition); 
            setStaffToDelete(null);
            setEditSuccessMessage("Staff member deleted successfully!");
        } catch (err) {
            console.error("Error deleting staff:", err.response || err);
            let deleteErrorMessage = "Failed to delete staff member. Check permissions or try again.";
            if (err.response) {
                if (err.response.status === 401) {
                    deleteErrorMessage = "Unauthorized to delete this staff member. Your session may have expired or you lack permission.";
                } else if (err.response.data && err.response.data.detail) {
                    deleteErrorMessage = err.response.data.detail;
                } else if (err.response.data && typeof err.response.data === 'object') {
                    deleteErrorMessage = Object.values(err.response.data).flat().join(' ');
                }
            }
            setError(deleteErrorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleCloseDeleteConfirm = () => {
        setShowDeleteConfirm(false);
        setStaffToDelete(null);
    };

    const handleEditClick = (staff) => {
        setCurrentStaffToEdit(staff);
        setEditFormData({
            email: staff.email || '',
            phone: staff.phone || '',
            position: staff.position || ''
        });
        setEditError(null);
        setEditSuccessMessage(null);
        setShowEditModal(true);
    };

    const handleEditFormChange = (e) => {
        setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
    };

    const handleSaveEdit = async () => {
        setEditLoading(true);
        setEditError(null);
        setEditSuccessMessage(null);

        if (!user || !user.token || !currentStaffToEdit) {
            setEditError("Authentication or staff data missing for update.");
            setEditLoading(false);
            return;
        }

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                    'Content-Type': 'application/json'
                }
            };
            const response = await axios.patch(
                `${API_BASE_URL}/api/staffdetails/${currentStaffToEdit.id}/update/`,
                editFormData,
                config
            );
            
            setStaffList(staffList.map(staff =>
                staff.id === currentStaffToEdit.id ? response.data : staff
            ));
            
            setEditSuccessMessage("Staff details updated successfully!");
            setShowEditModal(false); 
            setCurrentStaffToEdit(null); 
            fetchStaff(user.token, searchTerm, filterRole, filterPosition); 

        } catch (err) {
            console.error("Error updating staff:", err.response || err);
            let updateErrorMessage = "Failed to update staff details.";
            if (err.response) {
                if (err.response.status === 401) {
                    updateErrorMessage = "Unauthorized to update this staff member. Your session may have expired or you lack permission.";
                } else if (err.response.data) {
                    if (typeof err.response.data === 'object' && (err.response.data.detail || err.response.data.error)) {
                        updateErrorMessage = err.response.data.detail || err.response.data.error;
                    } else if (typeof err.response.data === 'object') {
                        updateErrorMessage = Object.values(err.response.data).flat().join(' ');
                    } else {
                        updateErrorMessage = err.response.data;
                    }
                }
            }
            setEditError(updateErrorMessage);
        } finally {
            setEditLoading(false);
        }
    };

    const handleCloseEditModal = () => {
        setShowEditModal(false);
        setCurrentStaffToEdit(null);
        setEditError(null);
        setEditSuccessMessage(null); 
    };


    if (!user || user.role !== 'admin') {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
                <Alert variant="danger" className="text-center">
                    Access Denied. Only Admin users can view and manage staff details.
                </Alert>
            </Container>
        );
    }

    return (
        <div
            className="d-flex flex-column align-items-center justify-content-center"
            style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                padding: '20px',
            }}
        >
            <Container className="my-5" style={{ maxWidth: '1200px' }}> 
                <Card className="shadow-lg p-4 rounded-3 border-0">
                    <Card.Body>
                        <h2 className="text-center mb-4 text-primary fw-bold">Manage Staff Details</h2>

                        {/* Search and Filter Section */}
                        <Row className="mb-4 align-items-center">
                            <Col md={6} className="mb-3 mb-md-0">
                                <InputGroup>
                                    <FormControl
                                        placeholder="Search by name, username, email, phone, or position..."
                                        value={searchTerm}
                                        onChange={handleSearchChange}
                                    />
                                </InputGroup>
                            </Col>
                            <Col md={3} className="mb-3 mb-md-0">
                                <DropdownButton
                                    as={InputGroup.Append}
                                    variant={filterRole ? "primary" : "outline-secondary"}
                                    title={filterRole ? `Role: ${filterRole.charAt(0).toUpperCase() + filterRole.slice(1)}` : "Filter by Role"}
                                    id="input-group-dropdown-role"
                                >
                                    <Dropdown.Item onClick={() => handleRoleFilterChange('')}>All Roles</Dropdown.Item>
                                    <Dropdown.Divider />
                                    {ROLE_CHOICES.map(role => (
                                        <Dropdown.Item key={role} onClick={() => handleRoleFilterChange(role)}>
                                            {role.charAt(0).toUpperCase() + role.slice(1)}
                                        </Dropdown.Item>
                                    ))}
                                </DropdownButton>
                            </Col>
                            <Col md={3}>
                                <DropdownButton
                                    as={InputGroup.Append}
                                    variant={filterPosition ? "primary" : "outline-secondary"}
                                    title={filterPosition ? `Position: ${filterPosition}` : "Filter by Position"}
                                    id="input-group-dropdown-position"
                                >
                                    <Dropdown.Item onClick={() => handlePositionFilterChange('')}>All Positions</Dropdown.Item>
                                    <Dropdown.Divider />
                                    {POSITION_CHOICES.map(position => (
                                        <Dropdown.Item key={position} onClick={() => handlePositionFilterChange(position)}>
                                            {position}
                                        </Dropdown.Item>
                                    ))}
                                </DropdownButton>
                            </Col>
                        </Row>


                        {loading && (
                            <div className="text-center my-3">
                                <Spinner animation="border" role="status">
                                    <span className="visually-hidden">Loading Staff...</span>
                                </Spinner>
                            </div>
                        )}
                        {error && <Alert variant="danger">{error}</Alert>}
                        {editSuccessMessage && <Alert variant="success">{editSuccessMessage}</Alert>} 

                        {!loading && !error && staffList.length === 0 && (
                            <Alert variant="info" className="text-center">No staff members found matching your criteria.</Alert>
                        )}
                        
                        {!loading && !error && staffList.length > 0 && (
                            <div className="table-responsive">
                                <Table striped bordered hover responsive className="text-center align-middle">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>Username</th>
                                            <th>Email</th>
                                            <th>Phone</th>
                                            <th>Position</th>
                                            <th>Role</th>
                                            <th>Join Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {staffList.map((staff) => (
                                            <tr key={staff.id}>
                                                <td>{staff.id}</td>
                                                <td>{staff.name}</td>
                                                <td>{staff.username}</td>
                                                <td>{staff.email || 'N/A'}</td>
                                                <td>{staff.phone || 'N/A'}</td>
                                                <td>{staff.position}</td>
                                                <td>{staff.role}</td>
                                                <td>{staff.join_date}</td>
                                                <td>
                                                    <Button 
                                                        variant="primary" 
                                                        size="sm" 
                                                        className="me-2" 
                                                        onClick={() => handleEditClick(staff)}
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button 
                                                        variant="danger" 
                                                        size="sm" 
                                                        onClick={() => handleDeleteClick(staff.id)}
                                                    >
                                                        Delete
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            </Container>

            <Modal show={showDeleteConfirm} onHide={handleCloseDeleteConfirm} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Deletion</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    Are you sure you want to delete staff member ID: <strong>{staffToDelete}</strong>? This action cannot be undone.
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseDeleteConfirm}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={confirmDelete}>
                        Delete
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showEditModal} onHide={handleCloseEditModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Edit Staff Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {editLoading && (
                        <div className="text-center my-3">
                            <Spinner animation="border" size="sm" />
                            <p className="mt-2 text-muted">Saving changes...</p>
                        </div>
                    )}
                    {editError && <Alert variant="danger">{editError}</Alert>}
                    {editSuccessMessage && <Alert variant="success">{editSuccessMessage}</Alert>} 

                    {currentStaffToEdit && (
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label>Name</Form.Label>
                                <FormControl type="text" value={currentStaffToEdit.name} disabled />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Username</Form.Label>
                                <FormControl type="text" value={currentStaffToEdit.username} disabled />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Role</Form.Label>
                                <FormControl type="text" value={currentStaffToEdit.role} disabled />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="editEmail">
                                <Form.Label>Email</Form.Label>
                                <FormControl 
                                    type="email" 
                                    name="email" 
                                    value={editFormData.email} 
                                    onChange={handleEditFormChange} 
                                    disabled={editLoading}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="editPhone">
                                <Form.Label>Phone</Form.Label>
                                <FormControl 
                                    type="text" 
                                    name="phone" 
                                    value={editFormData.phone} 
                                    onChange={handleEditFormChange} 
                                    disabled={editLoading}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="editPosition">
                                <Form.Label>Position</Form.Label>
                                <FormControl 
                                    type="text" 
                                    name="position" 
                                    value={editFormData.position} 
                                    onChange={handleEditFormChange} 
                                    disabled={editLoading}
                                />
                            </Form.Group>
                        </Form>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseEditModal} disabled={editLoading}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={handleSaveEdit} disabled={editLoading}>
                        {editLoading ? <Spinner animation="border" size="sm" /> : 'Save Changes'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default StaffDetails;
