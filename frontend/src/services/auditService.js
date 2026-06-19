import api from './api';

export async function getAuditLogs(params) {
  try {
    const response = await api.get('/audit', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
}
