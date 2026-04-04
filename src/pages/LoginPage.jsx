import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/login.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email, password);
    navigate('/dashboard');
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <Link to="/" className="login-back">&larr; Back to site</Link>
        <div className="login-mark">
          <svg width="48" height="42" viewBox="0 0 72 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M36 4L4 60H68L36 4Z" stroke="#F5F2ED" strokeWidth="1.2" fill="none" strokeLinejoin="round"/>
            <path d="M21 34L36 16L51 34" stroke="#F5F2ED" strokeWidth="1.2" fill="none" strokeLinejoin="round"/>
            <path d="M29 25L31.5 27.5" stroke="#F5F2ED" strokeWidth="1.1" strokeLinecap="round"/>
            <path d="M43 25L40.5 27.5" stroke="#F5F2ED" strokeWidth="1.1" strokeLinecap="round"/>
            <path d="M31.5 27.5Q36 23 40.5 27.5" stroke="#F5F2ED" strokeWidth="0.9" fill="none"/>
          </svg>
        </div>
        <h1 className="login-title">Broker Sign In</h1>
        <p className="login-subtitle">Access your Alpine Commercial workspace</p>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@alpinecommercial.ai"
              required
            />
          </div>
          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          <button type="submit" className="login-btn">Sign In</button>
        </form>
      </div>
    </div>
  );
}
