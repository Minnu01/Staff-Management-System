import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Container, Card, Spinner } from 'react-bootstrap';

const API_BASE_URL = 'http://127.0.0.1:8000'; 

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/login/`, {
        username,
        password,
      });

      console.log('Login successful: Backend response data', response.data);

      localStorage.setItem('user', JSON.stringify({
        id: response.data.id,
        username: response.data.username,
        name: response.data.name,
        role: response.data.role,
        token: response.data.access,
        refreshToken: response.data.refresh,
      }));

      switch (response.data.role) {
        case 'admin':
          navigate('/adminhome');
          break;
        case 'hr':
          navigate('/hrhome');
          break;
        case 'management':
          navigate('/managementhome');
          break;
        case 'teamlead':
          navigate('/teamleadhome');
          break;
        case 'staff':
          navigate('/staffhome');
          break;
        default:
          navigate('/'); // Fallback
          break;
      }
    } catch (err) {
      console.error('Login error:', err);
      let errorMessage = 'Login failed. Please try again.';
      if (err.response && err.response.data && err.response.data.detail) {
        errorMessage = err.response.data.detail;
      } else if (err.message === 'Network Error') {
        errorMessage = 'Network error. Please ensure the backend server is running.';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #a8c0ff 0%, #3f2b96 100%)',
        padding: '20px',
      }}
    >
      <Container className="my-5" style={{ maxWidth: '450px' }}>
        <Card className="shadow-lg p-4 rounded-3 border-0">
          <Card.Body>
            <h2 className="text-center mb-4 text-primary fw-bold">Login</h2>

            {loading && (
              <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <p className="mt-2 text-muted">Logging in...</p>
              </div>
            )}
            {error && <Alert variant="danger" className="my-3">{error}</Alert>}

            <Form onSubmit={handleLogin}>
              <Form.Group className="mb-3" controlId="formBasicUsername">
                <Form.Label>Username</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-4" controlId="formBasicPassword">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100 py-2 rounded-pill"
                disabled={loading}
              >
                {loading ? 'Logging In...' : 'Login'}
              </Button>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default Login;
