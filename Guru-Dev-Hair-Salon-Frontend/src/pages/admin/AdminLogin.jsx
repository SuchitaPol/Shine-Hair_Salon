import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { login } from '../../api/authApi';
import { Mail, Lock, LogIn, Loader2 } from 'lucide-react';
import '../../styles/pages/admin/AdminLogin.css';

export const AdminLogin = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error(t('admin.login.errorMandatory'));
      return;
    }

    if (!email.includes('@')) {
      toast.error(t('admin.login.errorAtSymbol'));
      return;
    }

    if (email !== email.toLowerCase()) {
      toast.error(t('admin.login.errorSmallLetters'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await login({ email, password });
      localStorage.setItem('adminToken', response.token);
      toast.success(t('admin.login.successWelcome'));
      navigate('/admin/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Invalid credentials';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-logo-circle">
            <LogIn size={32} />
          </div>
          <h1 className="admin-login-title">{t('admin.login.title')}</h1>
          <p className="admin-login-subtitle">{t('admin.login.subtitle')}</p>
        </div>

        <form onSubmit={handleLogin} className="admin-login-form">
          <div className="admin-input-group">
            <label className="admin-input-label">{t('admin.login.emailLabel')}</label>
            <div className="admin-input-wrapper">
              <Mail className="admin-input-icon" size={20} />
              <input
                type="email"
                className="admin-form-input"
                placeholder="admin@gurudev.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="admin-input-group">
            <label className="admin-input-label">{t('admin.login.passwordLabel')}</label>
            <div className="admin-input-wrapper">
              <Lock className="admin-input-icon" size={20} />
              <input
                type="password"
                className="admin-form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="admin-login-button"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="d-flex align-items-center justify-content-center gap-2">
                <Loader2 className="animate-spin" size={20} />
                {t('admin.login.loggingIn')}
              </span>
            ) : (
              t('admin.login.signIn')
            )}
          </button>
        </form>

        <div className="admin-login-footer">
          <p>{t('admin.login.footer')}</p>
        </div>
      </div>
    </div>
  );
};