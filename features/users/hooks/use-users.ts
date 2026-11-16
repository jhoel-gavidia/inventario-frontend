"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getUsers, type GetUsersParams } from "../services/user-service";
import type { User } from "../types/user";

export const usersQueryKey = ["usuarios"] as const;

function getQueryError(error: unknown): string | null {
  if (!error) {
    return null;
  }

  return "No se pudieron cargar los usuarios.";
}

interface UseUsersReturn {
  users: User[];
  isLoading: boolean;
  error: string | null;
  refreshUsers: () => Promise<void>;
}

export function useUsers(params?: GetUsersParams): UseUsersReturn {
  const queryClient = useQueryClient();
  const queryKey = params ? [...usersQueryKey, params] : usersQueryKey;

  const query = useQuery({
    queryKey,
    queryFn: () => getUsers(params),
    retry: false,
  });

  return {
    users: query.data ?? [],
    isLoading: query.isLoading,
    error: getQueryError(query.error),
    refreshUsers: async () => {
      await queryClient.invalidateQueries({ queryKey: usersQueryKey });
    },
  };
}