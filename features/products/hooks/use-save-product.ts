"use client";

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createProduct,
  updateProduct,
} from "../services/product-service";
import { productsQueryKey } from "./use-products";
import type {
  Product,
  ProductRequest,
  ProductUpdateRequest,
} from "../types/product";

interface SaveProductInput {
  product: Product | null;
  data: ProductRequest;
}

function toUpdateRequest(data: ProductRequest): ProductUpdateRequest {
  const { stockInicial: _stockInicial, ...request } = data;
  void _stockInicial;
  return request;
}

export function useSaveProduct() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ product, data }: SaveProductInput) =>
      product
        ? updateProduct(product.id, toUpdateRequest(data))
        : createProduct(data),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: productsQueryKey,
      }),
  });

  return {
    saveProduct: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}