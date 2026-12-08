import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthContext } from '../context/useAuth';
import ProtectedRoute from '../routes/ProtectedRoute';

function LoginLocationSpy() {
  const location = useLocation();
  return (
    <div>
      <span>Login Page</span>
      <span data-testid="from-path">{location.state?.from?.pathname || ''}</span>
    </div>
  );
}

function renderProtectedRoute(authValue, initialEntry = '/dashboard') {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <div>Protected Dashboard</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginLocationSpy />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('ProtectedRoute', () => {
  it('redirects to /login when logged out and preserves origin path', () => {
    renderProtectedRoute({ isAuthenticated: false, loading: false }, '/dashboard');

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.getByTestId('from-path')).toHaveTextContent('/dashboard');
    expect(screen.queryByText('Protected Dashboard')).not.toBeInTheDocument();
  });

  it('renders children when authenticated', () => {
    renderProtectedRoute({ isAuthenticated: true, loading: false });

    expect(screen.getByText('Protected Dashboard')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });

  it('renders loading indicator while session is hydrating', () => {
    renderProtectedRoute({ isAuthenticated: false, loading: true });

    expect(screen.getByText('Checking your session...')).toBeInTheDocument();
    expect(screen.queryByText('Protected Dashboard')).not.toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });
});
