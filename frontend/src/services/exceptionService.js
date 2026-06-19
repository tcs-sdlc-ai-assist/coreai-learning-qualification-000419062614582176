import api from './api';

export async function listExceptions(params) {
  try {
    const response = await api.get('/exceptions', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function resolveException(id, data) {
  try {
    const response = await api.put(`/exceptions/${id}`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
}
