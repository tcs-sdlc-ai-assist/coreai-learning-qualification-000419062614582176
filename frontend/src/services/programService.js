import api from './api';

export async function listPrograms(params) {
  try {
    const response = await api.get('/programs', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function getProgram(id) {
  try {
    const response = await api.get(`/programs/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function createProgram(data) {
  try {
    const response = await api.post('/programs', data);
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function updateProgram(id, data) {
  try {
    const response = await api.put(`/programs/${id}`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function deleteProgram(id) {
  try {
    const response = await api.delete(`/programs/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}
