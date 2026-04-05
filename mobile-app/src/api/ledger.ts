import {apiClient, ApiResponse} from './client';

export type Ledger = {
  id: number;
  name: string;
  description?: string;
  color?: string;
  isDefault: number;
};

export async function getLedgers() {
  const response = await apiClient.get<ApiResponse<Ledger[]>>('/ledgers');
  return response.data.data;
}

export async function createLedger(payload: {
  name: string;
  description?: string;
  color?: string;
}) {
  const response = await apiClient.post<ApiResponse<{id: number}>>('/ledgers', payload);
  return response.data.data;
}

export async function updateLedger(
  id: number,
  payload: {
    name: string;
    description?: string;
    color?: string;
  },
) {
  const response = await apiClient.put<ApiResponse<null>>(`/ledgers/${id}`, payload);
  return response.data.data;
}

export async function deleteLedger(id: number) {
  const response = await apiClient.delete<ApiResponse<boolean>>(`/ledgers/${id}`);
  return response.data.data;
}
