import api from './api';

export async function uploadEvidence(file, programId) {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('programId', programId);
    const response = await api.post('/evidence/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function validateBatch(uploadBatchId) {
  try {
    const response = await api.post('/validate', { uploadBatchId });
    return response.data;
  } catch (error) {
    throw error;
  }
}
