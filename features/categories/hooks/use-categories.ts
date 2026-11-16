"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCategories, type GetCategoriesParams } from "../services/category-service";
import type { Category } from "../../categories/types/category";

export const categoriesQueryKey = ["categorias"] as const;

function getQueryError(error: unknown): string | null {
  if (!error) {
    return null;
  }

  return "No se pudieron cargar las categorías.";
}

interface UseCategoriesReturn {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  refreshCategories: () => Promise<void>;
}

export function useCategories(params?: GetCategoriesParams): UseCategoriesReturn {
  const queryClient = useQueryClient();
  const queryKey = params ? [...categoriesQueryKey, params] : categoriesQueryKey;

  const query = useQuery({
    queryKey,
    queryFn: () => getCategories(params),
    retry: false,
  });

  return {
    categories: query.data ?? [],
    isLoading: query.isLoading,
    error: getQueryError(query.error),
    refreshCategories: async () => {
      await queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
    },
  };
}
