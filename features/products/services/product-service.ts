import { api } from "@/lib/api/axios";
import type {
  Product,
  ProductRequest,
  ProductUpdateRequest,
} from "../types/product";

export interface GetProductsParams {
  search?: string;
  estado?: boolean;
  categoriaId?: number;
  stockMaximo?: number;
}

export async function getProducts(params?: GetProductsParams): Promise<Product[]> {
  const { data } = await api.get<Product[]>("/productos", { params });

  return data;
}

export async function createProduct(
  request: ProductRequest
): Promise<Product> {
  const { data } = await api.post<Product>(
    "/productos",
    request
  );

  return data;
}

export async function updateProduct(
  id: number,
  request: ProductUpdateRequest
): Promise<Product> {
  const { data } = await api.put<Product>(
    `/productos/${id}`,
    request
  );

  return data;
}

export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/productos/${id}`);
}
