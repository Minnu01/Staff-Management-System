import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Container, Card, Spinner, Alert, ListGroup, ListGroupItem, Button, Form } from 'react-bootstrap';
import './styles/StaffProfile.css'; // Ensure your CSS path is correct

const API_BASE_URL = 'http://localhost:8000';

const StaffProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [staffId, setStaffId] = useState(null);
    const [accessToken, setAccessToken] = useState(null);

    const [isEditing, setIsEditing] = useState(false);
    const [editableFields, setEditableFields] = useState({
        email: '',
        phone: '',
    });
    const [successMessage, setSuccessMessage] = useState(null);

    const hasFetchedProfile = useRef(false);

    useEffect(() => {
        if (hasFetchedProfile.current) {
            return;
        }

        const storedUserData = localStorage.getItem('user');
        if (storedUserData) {
            try {
                const parsedUser = JSON.parse(storedUserData);
                // Ensure to get the correct user ID from localStorage, usually 'id'
                const id = parsedUser.id; 
                const token = parsedUser.token;

                setStaffId(id);
                setAccessToken(token);

                if (!id) {
                    setError("User ID not found in local storage. Please log in.");
                    setLoading(false);
                    return;
                }
                if (!token) {
                    setError("Authentication token missing. Please log in.");
                    setLoading(false);
                    return;
                }
                
                fetchProfile(id, token);
                hasFetchedProfile.current = true;

            } catch (e) {
                console.error("Failed to parse user data from localStorage:", e);
                setError("Failed to load user session. Please log in again.");
                setLoading(false);
            }
        } else {
            setError("User data not found in local storage. Please log in.");
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (profile) {
            setEditableFields({
                email: profile.email || '',
                phone: profile.phone || '',
            });
        }
    }, [profile]);

    const fetchProfile = async (currentStaffId, currentAccessToken) => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);
        setIsEditing(false); 

        try {
            // === CRITICAL FIX: Changed endpoint to include '/api/' for GET ===
            const response = await axios.get(`${API_BASE_URL}/api/myprofile/`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${currentAccessToken}`
                }
            });

            setProfile(response.data);
            console.log("Profile data fetched successfully:", response.data);
        } catch (err) {
            console.error("Failed to fetch profile:", err);
            let errorMessage = "Failed to load profile. Please try again.";

            if (err.response) {
                if (err.response.status === 401 || err.response.status === 403) {
                    errorMessage = "Authentication failed or forbidden. Please log in again.";
                } else if (err.response.data && (err.response.data.detail || err.response.data.error)) {
                    errorMessage = err.response.data.detail || err.response.data.error;
                } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
                    errorMessage = "Profile API endpoint not found. Please ensure backend is configured correctly.";
                }
                else if (err.response.data) {
                    errorMessage = Object.values(err.response.data).flat().join(' ');
                }
            } else if (err.request) {
                errorMessage = "Network error: Server did not respond. Check if backend is running.";
            } else {
                errorMessage = `Error: ${err.message}`;
            }
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = () => {
        setIsEditing(true);
        setSuccessMessage(null);
        setError(null);
        console.log('Edit button clicked. isEditing set to:', true);
    };

    const handleCancelClick = () => {
        setIsEditing(false);
        setError(null);
        setEditableFields({
            email: profile.email || '',
            phone: profile.phone || '',
        });
        console.log('Cancel button clicked. isEditing set to:', false);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditableFields(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveClick = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        if (!staffId || !accessToken) {
            setError("Authentication credentials missing for update.");
            setLoading(false);
            return;
        }

        try {
            // === CRITICAL FIX: Changed endpoint to include '/api/' for PATCH ===
            const response = await axios.patch(`${API_BASE_URL}/api/myprofile/update/`,
                editableFields,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}`
                    }
                }
            );

            setProfile(response.data);
            setIsEditing(false);
            setSuccessMessage("Profile updated successfully!");
            console.log("Profile updated successfully:", response.data);

        } catch (err) {
            console.error("Failed to update profile:", err.response ? err.response.data : err);
            let updateErrorMessage = "Failed to update profile. Please try again.";

            if (err.response) {
                if (err.response.data && (err.response.data.detail || err.response.data.error)) {
                    updateErrorMessage = err.response.data.detail || err.response.data.error;
                } else if (typeof err.response.data === 'string' && err.response.data.includes('Page not found')) {
                    updateErrorMessage = "Profile update API endpoint not found. Please ensure backend is configured correctly.";
                } else if (err.response.data) {
                    updateErrorMessage = Object.values(err.response.data).flat().join(' ');
                }
            } else if (err.request) {
                updateErrorMessage = "Network error: Server did not respond. Check if backend is running.";
            } else {
                updateErrorMessage = `Error: ${err.message}`;
            }
            setError(updateErrorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="d-flex align-items-center justify-content-center"
            style={{
                minHeight: 'calc(100vh - 70px)', // Adjust for fixed navbar height if present
                background: 'linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%)',
                padding: '20px',
            }}
        >
            <Container className="my-5" style={{ maxWidth: '600px' }}>
                <Card className="shadow-lg p-4 rounded-3 border-0">
                    <Card.Body>
                        <h2 className="text-center mb-4 text-primary fw-bold">My Profile</h2>

                        {loading && (
                            <div className="text-center my-3">
                                <Spinner animation="border" role="status" className="me-2">
                                    <span className="visually-hidden">Loading profile...</span>
                                </Spinner>
                                <p className="mt-2 text-muted">Loading profile data...</p>
                            </div>
                        )}

                        {error && (
                            <Alert variant="danger" className="text-center my-3">
                                {error}
                            </Alert>
                        )}

                        {successMessage && (
                            <Alert variant="success" className="text-center my-3">
                                {successMessage}
                            </Alert>
                        )}

                        {!loading && !error && (!profile || Object.keys(profile).length === 0) && (
                            <Alert variant="info" className="text-center my-3">
                                No profile data found.
                            </Alert>
                        )}

                        {!loading && !error && profile && Object.keys(profile).length > 0 && (
                            <>
                                <ListGroup variant="flush">
                                    <ListGroupItem className="d-flex justify-content-between align-items-center py-2">
                                        <strong>Name:</strong> <span>{profile.name || 'N/A'}</span>
                                    </ListGroupItem>
                                    <ListGroupItem className="d-flex justify-content-between align-items-center py-2">
                                        <strong>Username:</strong> <span>{profile.username || 'N/A'}</span>
                                    </ListGroupItem>

                                    <ListGroupItem className="py-2">
                                        <Form.Group controlId="formEmail">
                                            <Form.Label className="fw-bold mb-1">Email:</Form.Label>
                                            {isEditing ? (
                                                <Form.Control type="email" name="email" value={editableFields.email} onChange={handleChange} />
                                            ) : (
                                                <span>{profile.email || 'N/A'}</span>
                                            )}
                                        </Form.Group>
                                    </ListGroupItem>

                                    <ListGroupItem className="py-2">
                                        <Form.Group controlId="formPhone">
                                            <Form.Label className="fw-bold mb-1">Phone:</Form.Label>
                                            {isEditing ? (
                                                <Form.Control type="text" name="phone" value={editableFields.phone} onChange={handleChange} />
                                            ) : (
                                                <span>{profile.phone || 'N/A'}</span>
                                            )}
                                        </Form.Group>
                                    </ListGroupItem>
                                    
                                    <ListGroupItem className="d-flex justify-content-between align-items-center py-2">
                                        <strong>Position:</strong> <span>{profile.position || 'N/A'}</span>
                                    </ListGroupItem>
                                    <ListGroupItem className="d-flex justify-content-between align-items-center py-2">
                                        <strong>Role:</strong> <span>{profile.role || 'N/A'}</span>
                                    </ListGroupItem>
                                    <ListGroupItem className="d-flex justify-content-between align-items-center py-2">
                                        <strong>Join Date:</strong> <span>{profile.join_date ? new Date(profile.join_date).toLocaleDateString() : 'N/A'}</span>
                                    </ListGroupItem>
                                </ListGroup>

                                <div className="mt-4 text-center">
                                    {isEditing ? (
                                        <Form onSubmit={handleSaveClick}> 
                                            <Button variant="primary" type="submit" disabled={loading} className="me-2">
                                                {loading ? <Spinner animation="border" size="sm" /> : 'Save Changes'}
                                            </Button>
                                            <Button variant="secondary" onClick={handleCancelClick} disabled={loading} type="button"> 
                                                Cancel
                                            </Button>
                                        </Form>
                                    ) : (
                                        <Button variant="outline-primary" type="button" onClick={handleEditClick} disabled={loading}>
                                            Edit Profile
                                        </Button>
                                    )}
                                </div>
                            </>
                        )}
                    </Card.Body>
                </Card>
            </Container>
        </div>
    );
};

export default StaffProfile;
