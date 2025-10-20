import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './styles/StaffEdit.css';

const StaffEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    position: '',
    join_date: '', 
    role: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(''); 

  const getAuthToken = () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      return user?.token;
    } catch (e) {
      console.error("Failed to parse user from localStorage:", e);
      return null;
    }
  };

  useEffect(() => {
    const fetchStaffDetails = async () => {
      setLoading(true);
      setError('');
      setMessage('');

      const token = getAuthToken();
      if (!token) {
        setError('Authentication token not found. Please log in.');
        navigate('/login'); 
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(`http://127.0.0.1:8000/staffdetails/${id}/update/`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const fetchedData = res.data;
        if (fetchedData.join_date) {
          fetchedData.join_date = new Date(fetchedData.join_date).toISOString().split('T')[0];
        }
        setFormData(fetchedData);
        setError('');
      } catch (err) {
        console.error("Error fetching staff details:", err.response?.data || err.message || err);
        setError('Failed to load staff details: ' + (err.response?.data?.detail || err.message || 'Please check your connection and permissions.'));
        if (err.response?.status === 401 || err.response?.status === 403) {
            navigate('/login'); 
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStaffDetails();
  }, [id, navigate]); 

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const token = getAuthToken();
    if (!token) {
      setError('Authentication token not found. Please log in.');
      navigate('/login');
      return;
    }

    try {
      await axios.put(`http://127.0.0.1:8000/staffdetails/${id}/update/`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json', 
        }
      });
      setMessage("Staff updated successfully!");
      setTimeout(() => navigate("/staffdetails"), 1500);
    } catch (err) {
      console.error("Error updating staff:", err.response?.data || err.message || err);
      setError('Failed to update staff: ' + (err.response?.data?.detail || err.message || 'Please try again.'));
      if (err.response?.status === 401 || err.response?.status === 403) {
          navigate('/login');
      }
    }
  };

  if (loading) {
    return <p>Loading staff details...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  return (
    <div className="staff-edit-container">
      <h2>Update Staff</h2>
      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name:</label>
          <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Name" required />
        </div>
        <div className="form-group">
          <label htmlFor="username">Username:</label>
          <input type="text" id="username" name="username" value={formData.username} onChange={handleChange} placeholder="Username" required />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
        </div>
        <div className="form-group">
          <label htmlFor="phone">Phone:</label>
          <input type="text" id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone" />
        </div>
        <div className="form-group">
          <label htmlFor="position">Position:</label>
          <input type="text" id="position" name="position" value={formData.position} onChange={handleChange} placeholder="Position" />
        </div>
        <div className="form-group">
          <label htmlFor="join_date">Join Date:</label>
          <input type="date" id="join_date" name="join_date" value={formData.join_date} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="role">Role:</label>
          <input type="text" id="role" name="role" value={formData.role} onChange={handleChange} placeholder="Role" required />
        </div>
        <button type="submit" className="update-btn">Update</button>
      </form>
    </div>
  );
};

export default StaffEdit;