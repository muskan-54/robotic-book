import React, { useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { useAuthContext } from '@site/src/components/AuthProvider';
import styles from './auth.module.css';

export default function SignIn(): JSX.Element {
  const { signin, isLoading, error, clearError } = useAuthContext();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();

    try {
      await signin(formData.email, formData.password);
      // Redirect to original page or docs on successful signin
      if (typeof window !== 'undefined') {
        const returnUrl = sessionStorage.getItem('returnUrl');
        sessionStorage.removeItem('returnUrl');
        window.location.href = returnUrl || '/docs/intro';
      }
    } catch (err) {
      // Error is handled by useAuthContext and displayed
      console.error('Signin failed:', err);
    }
  };

  return (
    <Layout title="Sign In" description="Sign in to access robotics course">
      <div className={styles.authContainer}>
        <div className={styles.authBox}>
          <h1>Sign In</h1>
          <p className={styles.subtitle}>
            Access the Physical AI & Humanoid Robotics course
          </p>

          {error && (
            <div className={styles.errorBox}>
              <p>{error}</p>
              <button
                className={styles.closeError}
                onClick={clearError}
                aria-label="Close error"
              >
                ✕
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                required
                disabled={isLoading}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                disabled={isLoading}
                minLength={8}
              />
            </div>

            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className={styles.divider}>or</div>

          <div className={styles.footer}>
            <p>
              Don't have an account?{' '}
              <Link to="/auth/signup" className={styles.link}>
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
