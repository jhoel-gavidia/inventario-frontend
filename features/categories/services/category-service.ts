import { api } from "@/lib/api/axios";
import type { Category } from "../../categories/types/category";
import type { CategoryRequest } from "../types/category";

export interface GetCategoriesParams {
  search?: string;
  estado?: boolean;
}

export async function getCategories(params?: GetCategoriesParams): Promise<Category[]> {
  const { data } = await api.get<Category[]>("/categorias", { params });
  return data;
}

export async function createCategory(
  request: CategoryRequest
): Promise<Category> {
  const { data } = await api.post<Category>("/categorias", request);
  return data;
}

export async function updateCategory(
  id: number,
  request: CategoryRequest
): Promise<Category> {
  const { data } = await api.put<Category>(`/categorias/${id}`, request);
  return data;
}

export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/categorias/${id}`);
}