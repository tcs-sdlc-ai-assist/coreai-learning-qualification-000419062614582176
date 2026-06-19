import api from './api';

export async function listPolicies(params) {
  try {
    const response = await api.get('/policies', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function getPolicy(id) {
  try {
    const response = await api.get(`/policies/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function createPolicy(data) {
  try {
    const response = await api.post('/policies', data);
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function updatePolicy(id, data) {
  try {
    const response = await api.put(`/policies/${id}`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function getPolicyVersions(id) {
  try {
    const response = await api.get(`/policies/${id}/versions`);
    return response.data;
  } catch (error) {
    throw error;
  }
}
