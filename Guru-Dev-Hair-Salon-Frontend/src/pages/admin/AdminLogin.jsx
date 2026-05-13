import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { login as apiLogin } from '../../api/authApi';
import { useSalonStore } from '../../store';
import { Mail, Lock, LogIn, Loader2, Eye, EyeOff } from 'lucide-react';
import '../../styles/pages/admin/AdminLogin.css';

export const AdminLogin = () => {
  const { t } = useTranslation();
  const { login: storeLogin } = useSalonStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

    setIsLoading(true);
    try {
      const response = await apiLogin({ email, password });
      storeLogin(response);
      toast.success(t('admin.login.successWelcome'));
      navigate('/admin');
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
          <div className="admin-login-logo d-flex flex-column align-items-center gap-2">
            <img src="/logoFree.png" alt="GURUDEV Logo" className="login-brand-img mb-1" />
            <span className="logo-text">GURU<span className="text-red">DEV</span></span>
          </div>
          <h1 className="admin-login-title">{t('admin.login.title')}</h1>
          <p className="admin-login-subtitle">{t('admin.login.subtitle')}</p>
        </div>

        <form onSubmit={handleLogin} className="admin-login-form">
          <div className="form-group">
            <label>{t('admin.login.emailLabel')}</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={20} />
              <input
                type="email"
                id="email"
                placeholder="admin@gurudev.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>{t('admin.login.passwordLabel')}</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type={showPassword ? "text" : "password"}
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
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="spinner" size={20} />
                {t('admin.login.loggingIn')}
              </>
            ) : (
              <>
                <LogIn size={20} />
                {t('admin.login.signIn')}
              </>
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