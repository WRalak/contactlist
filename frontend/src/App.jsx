import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Login from './Login';
import Register from './Register'; // Import the new component
import ContactList from './ContactList';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  axios.defaults.baseURL = 'http://localhost:5000';
  axios.defaults.headers.common['Authorization'] = token ? `Bearer ${token}` : '';

  const handleLogin = (newToken) => {
    setToken(newToken);
    localStorage.setItem('token', newToken);
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <Routes>
          <Route path="/login" element={!token ? <Login onLogin={handleLogin} /> : <Navigate to="/contacts" />} />
          <Route path="/register" element={!token ? <Register onLogin={handleLogin} /> : <Navigate to="/contacts" />} /> {/* Add register route */}
          <Route path="/contacts" element={token ? <ContactList onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;