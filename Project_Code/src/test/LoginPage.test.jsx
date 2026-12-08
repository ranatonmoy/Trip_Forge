import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../context/LanguageContext';
import { AuthContext } from '../context/useAuth';
import LoginPage from '../pages/LoginPage';

function renderLoginPage({ login = vi.fn(), isAuthenticated = false } = {}) {
  return render(
    <LanguageProvider>
      <AuthContext.Provider value={{ login, isAuthenticated, loading: false }}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<div>Dashboard Destination</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </LanguageProvider>
  );
}

describe('LoginPage', () => {
  it('submits credentials and navigates to /dashboard on success', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue({ id: 'u1', email: 'traveler@example.com' });

    renderLoginPage({ login });

    await user.type(screen.getByLabelText(/email address/i), 'traveler@example.com');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: 'traveler@example.com',
        password: 'StrongPass123',
      });
    });

    expect(await screen.findByText('Dashboard Destination')).toBeInTheDocument();
  });

  it('displays an error alert when login fails', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockRejectedValue(new Error('Invalid email or password.'));

    renderLoginPage({ login });

    await user.type(screen.getByLabelText(/email address/i), 'traveler@example.com');
    await user.type(screen.getByLabelText(/password/i), 'WrongPass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid email or password.');
    expect(screen.queryByText('Dashboard Destination')).not.toBeInTheDocument();
  });

  it('shows validation error when submitted with empty fields', async () => {
    const user = userEvent.setup();
    const login = vi.fn();

    renderLoginPage({ login });

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter both your email address and password.'
    );
    expect(login).not.toHaveBeenCalled();
  });
});
