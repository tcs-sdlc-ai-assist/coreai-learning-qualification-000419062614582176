import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField } from '../components/common/FormField';
import { Alert } from '../components/common/Alert';

const DEMO_ACCOUNTS = [
  { email: 'admin@core.ai', role: 'Admin' },
  { email: 'qual@core.ai', role: 'Quality Analyst' },
  { email: 'shared@core.ai', role: 'Shared Services' },
  { email: 'sponsor@core.ai', role: 'Sponsor' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <div className="max-w-md w-full mx-auto mt-16">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary-600 mb-4">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-neutral-900">Core.AI</h1>
          <p className="text-neutral-500 mt-1">Policy & Compliance Management</p>
        </div>

        <Card className="shadow-card">
          <form onSubmit={handleSubmit} noValidate>
            <h2 className="text-xl font-semibold text-neutral-900 mb-6">Sign in to your account</h2>

            {error && (
              <div className="mb-4">
                <Alert variant="error">{error}</Alert>
              </div>
            )}

            <div className="space-y-4">
              <FormField
                label="Email address"
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-required="true"
                placeholder="you@core.ai"
                autoComplete="email"
              />

              <FormField
                label="Password"
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                aria-required="true"
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>

            <div className="mt-6">
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={loading || !email || !password}
                loading={loading}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="mt-4 shadow-card">
          <div className="text-sm">
            <h3 className="font-semibold text-neutral-700 mb-3 flex items-center gap-2">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="text-info w-5 h-5"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              Demo Credentials
            </h3>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((account) => (
                <div
                  key={account.email}
                  className="flex items-center justify-between bg-neutral-50 rounded-lg px-3 py-2"
                >
                  <div>
                    <span className="font-medium text-neutral-800">{account.email}</span>
                    <span className="text-neutral-400 mx-2">/</span>
                    <span className="text-neutral-500">password</span>
                  </div>
                  <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                    {account.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}