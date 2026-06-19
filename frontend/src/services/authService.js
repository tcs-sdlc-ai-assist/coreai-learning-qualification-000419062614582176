import api from './api';

export async function login(email, password) {
  try {
    const response = await api.post('/auth/login', { email, password });
    const { token } = response.data;
    if (token) {
      localStorage.setItem('authToken', token);
    }
    return response.data;
  } catch (error) {
    throw error;
  }
}

export function logout() {
  localStorage.removeItem('authToken');
}

export function getCurrentUser() {
  const token = localStorage.getItem('authToken');
  if (!token) {
    return null;
  }
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch (error) {
    return null;
  }
}
