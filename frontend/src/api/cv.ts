import axios from 'axios';
import type { CvFormValues, CvRecord } from '../types/cv';

const api = axios.create({ baseURL: '/api' });

export async function listCvs() {
  const { data } = await api.get<Array<{ id: string; title: string; fullName: string; updatedAt: string }>>('/cv');
  return data;
}

export async function getCv(id: string) {
  const { data } = await api.get<CvRecord>(`/cv/${id}`);
  return data;
}

export async function createCv(values: CvFormValues) {
  const { data } = await api.post<CvRecord>('/cv', values);
  return data;
}

export async function updateCv(id: string, values: CvFormValues) {
  const { data } = await api.put<CvRecord>(`/cv/${id}`, values);
  return data;
}

export async function deleteCv(id: string) {
  await api.delete(`/cv/${id}`);
}

export async function downloadCvPdf(id: string, filename: string) {
  const { data } = await api.get(`/cv/${id}/pdf`, { responseType: 'blob' });
  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
