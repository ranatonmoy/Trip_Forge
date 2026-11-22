import apiClient, { unwrap } from './client';

export async function getTripTemplates() {
  const response = await apiClient.get('/templates');
  return unwrap(response);
}

export async function cloneTripTemplate(templateId, payload = {}) {
  const response = await apiClient.post(
    `/templates/${encodeURIComponent(templateId)}/clone`,
    payload
  );
  return unwrap(response);
}
