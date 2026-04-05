import {apiClient, ApiResponse} from './client';

export type Category = {
  id: number;
  name: string;
  icon?: string;
  color?: string;
  type: string;
  isSystem: number;
  sortOrder: number;
  children: Category[];
};

export async function getCategories(type?: string) {
  const response = await apiClient.get<ApiResponse<Category[]>>('/categories', {
    params: {type},
  });
  return response.data.data;
}

export async function createCategory(payload: {
  parentId: number;
  name: string;
  icon?: string;
  color?: string;
  type: string;
}) {
  const response = await apiClient.post<ApiResponse<{id: number}>>('/categories', payload);
  return response.data.data;
}

export async function updateCategory(
  id: number,
  payload: {
    parentId: number;
    name: string;
    icon?: string;
    color?: string;
    type: string;
  },
) {
  const response = await apiClient.put<ApiResponse<null>>(`/categories/${id}`, payload);
  return response.data.data;
}

export async function deleteCategory(id: number) {
  const response = await apiClient.delete<ApiResponse<boolean>>(`/categories/${id}`);
  return response.data.data;
}
