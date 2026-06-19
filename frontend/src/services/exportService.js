import api from './api';

export async function downloadExport(params) {
  try {
    const response = await api.get('/export', {
      params: {
        programId: params.programId,
        startDate: params.startDate,
        endDate: params.endDate,
        format: params.format,
      },
      responseType: 'blob',
    });

    const contentDisposition = response.headers['content-disposition'];
    let filename = `export.${params.format || 'csv'}`;
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^";\n]+)"?/);
      if (match && match[1]) {
        filename = match[1];
      }
    }

    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    throw error;
  }
}
