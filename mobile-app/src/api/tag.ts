import {apiClient, ApiResponse} from './client';

export type Tag = {
  id: number;
  name: string;
  color?: string;
};

export async function getTags() {
  const response = await apiClient.get<ApiResponse<Tag[]>>('/tags');
  return response.data.data;
}

export async function createTag(payload: {name: string; color?: string}) {
  const response = await apiClient.post<ApiResponse<{id: number}>>('/tags', payload);
  return response.data.data;
}

export async function updateTag(id: number, payload: {name: string; color?: string}) {
  const response = await apiClient.put<ApiResponse<null>>(`/tags/${id}`, payload);
  return response.data.data;
}

export async function deleteTag(id: number) {
  const response = await apiClient.delete<ApiResponse<boolean>>(`/tags/${id}`);
  return response.data.data;
}
