import apiClient, {
  ACTIVE_USER_KEY,
  AUTH_TOKEN_KEY,
  clearAuthStorage,
  unwrap,
} from './client';

function persistSession(user, token) {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    if (user) localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage access errors
  }
}

export async function login({ email, password }) {
  const response = await apiClient.post('/auth/login', {
    email: email.trim(),
    password,
  });
  const data = unwrap(response);
  persistSession(data.user, data.token);
  return data;
}

export async function register({
  name,
  email,
  password,
  phone = '',
  university = '',
  department = '',
}) {
  const response = await apiClient.post('/auth/register', {
    name: name.trim(),
    email: email.trim(),
    password,
    phone: phone.trim(),
    university: university.trim(),
    department: department.trim(),
  });
  const data = unwrap(response);
  persistSession(data.user, data.token);
  return data;
}

export async function getCurrentUser() {
  let token = null;
  try {
    token = localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    token = null;
  }
  if (!token) return null;

  try {
    const response = await apiClient.get('/auth/me');
    const user = unwrap(response);
    persistSession(user, token);
    return user;
  } catch {
    clearAuthStorage();
    return null;
  }
}

export async function updateProfile(_userId, updates) {
  const response = await apiClient.patch('/auth/profile', updates);
  const updatedUser = unwrap(response);
  persistSession(updatedUser);
  return updatedUser;
}

export async function logout() {
  clearAuthStorage();
}
