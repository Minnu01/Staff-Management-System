import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Form, Button, Alert, Spinner } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const API_BASE_URL = 'http://localhost:8000';

function Register({ currentUser, teamLeadsList, onSuccess, onError, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    join_date: null,
    role: '',
    password: '',
    confirm_password: '',
    registered_by: null,
    team_lead: null,
  });

  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState(null);
  const [loading, setLoading] = useState(false);

  const ROLE_CHOICES = [
    'admin',
    'hr',
    'management',
    'teamlead',
    'staff',
  ];

  useEffect(() => {
    if (currentUser && currentUser.id) {
      setFormData(prevData => ({
        ...prevData,
        registered_by: currentUser.id,
      }));
    }
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (date) => {
    setFormData({ ...formData, join_date: date });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setMessageType(null);

    if (formData.password !== formData.confirm_password) {
      setMessage("Passwords do not match.");
      setMessageType('danger');
      setLoading(false);
      return;
    }

    if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'hr')) {
        setMessage("Unauthorized: You do not have permission to register staff.");
        setMessageType('danger');
        setLoading(false);
        if (onError) onError("Unauthorized: You do not have permission to register staff.");
        return;
    }

    try {
      const dataToSend = {
        ...formData,
        join_date: formData.join_date ? formData.join_date.toISOString().split('T')[0] : null,
        registered_by: currentUser.id,
        team_lead: formData.team_lead ? parseInt(formData.team_lead, 10) : null,
      };

      delete dataToSend.confirm_password;

      const config = {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        }
      };

      const response = await axios.post(`${API_BASE_URL}/api/register/`, dataToSend, config);

      setMessage(response.data.message || "Staff registered successfully!");
      setMessageType('success');
      setLoading(false);
      
      setFormData({
        name: '',
        email: '',
        phone: '',
        position: '',
        join_date: null,
        role: '',
        password: '',
        confirm_password: '',
        registered_by: currentUser.id,
        team_lead: null,
      });

      if (onSuccess) onSuccess(response.data.message || "Staff registered successfully!");

    } catch (err) {
      console.error("Registration error:", err.response || err);
      let errorMessage = "Registration failed. Please try again.";
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object') {
          if (err.response.data.email) errorMessage = `Email: ${err.response.data.email.join(' ')}`;
          else if (err.response.data.username) errorMessage = `Username: ${err.response.data.username.join(' ')}`;
          else if (err.response.data.phone) errorMessage = `Phone: ${err.response.data.phone.join(' ')}`;
          else if (err.response.data.password) errorMessage = `Password: ${err.response.data.password.join(' ')}`;
          else if (err.response.data.detail) errorMessage = err.response.data.detail;
          else errorMessage = Object.values(err.response.data).flat().join(' ');
        } else if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      setMessage(errorMessage);
      setMessageType('danger');
      setLoading(false);
      if (onError) onError(errorMessage);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {message && <Alert variant={messageType} className="my-3">{message}</Alert>}

      <Form.Group className="mb-3" controlId="name">
        <Form.Label>Full Name</Form.Label>
        <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required />
      </Form.Group>

      <Form.Group className="mb-3" controlId="email">
        <Form.Label>Email address</Form.Label>
        <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required />
      </Form.Group>

      <Form.Group className="mb-3" controlId="phone">
        <Form.Label>Phone Number</Form.Label>
        <Form.Control type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
      </Form.Group>

      <Form.Group className="mb-3" controlId="position">
        <Form.Label>Position</Form.Label>
        <Form.Control type="text" name="position" value={formData.position} onChange={handleChange} required />
      </Form.Group>

      <Form.Group className="mb-3" controlId="join_date">
        <Form.Label>Join Date</Form.Label>
        <DatePicker
          selected={formData.join_date}
          onChange={handleDateChange}
          dateFormat="yyyy-MM-dd"
          className="form-control"
          required
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="role">
        <Form.Label>Role</Form.Label>
        <Form.Select name="role" value={formData.role} onChange={handleChange} required>
          <option value="">Select Role</option>
          {ROLE_CHOICES.map((role) => (
            <option key={role} value={role}>
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </option>
          ))}
        </Form.Select>
      </Form.Group>

      {formData.role === 'staff' && (
        <Form.Group className="mb-3" controlId="team_lead">
          <Form.Label>Assign Team Lead</Form.Label>
          <Form.Select name="team_lead" value={formData.team_lead || ''} onChange={handleChange}>
            <option value="">No Team Lead (Optional)</option>
            {teamLeadsList && teamLeadsList.map((lead) => (
              <option key={lead.id} value={lead.id}>
                {lead.name} ({lead.position})
              </option>
            ))}
          </Form.Select>
        </Form.Group>
      )}

      <Form.Group className="mb-3" controlId="password">
        <Form.Label>Password</Form.Label>
        <Form.Control type="password" name="password" value={formData.password} onChange={handleChange} required />
      </Form.Group>

      <Form.Group className="mb-4" controlId="confirm_password">
        <Form.Label>Confirm Password</Form.Label>
        <Form.Control type="password" name="confirm_password" value={formData.confirm_password} onChange={handleChange} required />
      </Form.Group>

      <div className="d-flex justify-content-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? <Spinner animation="border" size="sm" className="me-2" /> : 'Register Staff'}
        </Button>
      </div>
    </Form>
  );
}

export default Register;
