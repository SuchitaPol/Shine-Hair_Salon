import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useSalonStore } from '../../store';
import { loginAdmin } from '../../api/authApi';
import { Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import '../../styles/pages/admin/AdminLogin.css';

export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { login } = useSalonStore()
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 1. Mandatory fields check
    if (!email || !password) {
      toast.error('Both email and password are mandatory fields');
      return;
    }

    // 2. Email format validation (@ sign)
    if (!email.includes('@')) {
      toast.error('Email must contain @ symbol');
      return;
    }

    // 3. No capital letters validation
    if (/[A-Z]/.test(email)) {
      toast.error('Email should contain small letters');
      return;
    }

    setLoading(true);
    try {
      const data = await loginAdmin(email, password);
      login(data);
      toast.success('Welcome back, Admin!');
      navigate('/admin');
    } catch (error) {
      console.error('Login error:', error);
      // The error message from backend is already handled by axios interceptor toast.
      // If we want to override or handle it specifically here, we can.
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-login-logo d-flex flex-column align-items-center gap-2">
            <img src="/logoFree.png" alt="GURUDEV Logo" className="login-brand-img mb-1" />
            <span className="logo-text">GURU<span className="text-red">DEV</span></span>
          </div>
          <h2 className="admin-login-title">ADMIN PANEL</h2>
          <p className="admin-login-subtitle">Please enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={20} />
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-admin-login" 
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="spinner" size={20} />
                Logging in...
              </>
            ) : (
              "SIGN IN"
            )}
          </button>
        </form>

        <div className="admin-login-footer">
          <p>&copy; 2024 GURU-DEV Hair Salon. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};
