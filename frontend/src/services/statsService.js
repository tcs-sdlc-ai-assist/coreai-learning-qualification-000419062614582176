import api from './api';

export async function getComplianceStats() {
  try {
    const response = await api.get('/stats/compliance');
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function getExceptionPatterns() {
  try {
    const response = await api.get('/stats/exception-patterns');
    return response.data;
  } catch (error) {
    throw error;
  }
}
