"use client";
import {
  ICreateCounterRequest,
  ICounter,
  IUpdateCounterRequest,
} from "@/interfaces/services/counter.interface";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  apiCreateCounter,
  apiDeleteCounter,
  apiGetAllCounters,
  apiGetCounterById,
  apiUpdateCounter,
} from "./api.service";

const COUNTER_KEYS = {
  all: ["counters"] as const,
  byId: (id: number) => ["counters", id] as const,
  active: ["counters", "active"] as const,
  allIncludingInactive: ["counters", "all"] as const,
};

export const useGetAllCounters = (includeInactive: boolean = false) => {
  return useQuery({
    queryKey: includeInactive
      ? COUNTER_KEYS.allIncludingInactive
      : COUNTER_KEYS.active,
    queryFn: () => apiGetAllCounters(includeInactive),
    refetchOnWindowFocus: false,
  });
};

export const useGetCounterById = (id: number) => {
  return useQuery({
    queryKey: COUNTER_KEYS.byId(id),
    queryFn: () => apiGetCounterById(id),
    enabled: !!id,
    refetchOnWindowFocus: false,
  });
};

export const useCreateCounter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ICreateCounterRequest) => apiCreateCounter(data),
    onSuccess: (response) => {
      const toastId = toast.loading("Memproses permintaan...", {
        duration: 2000,
      });

      if (response?.error) {
        toast.error(response.error.message || "Gagal membuat counter", {
          id: toastId,
        });
        return;
      }

      if (response && response.status === true) {
        toast.success("Counter berhasil dibuat", { id: toastId });
        // Invalidate and refetch counters
        queryClient.invalidateQueries({ queryKey: COUNTER_KEYS.all });
        queryClient.invalidateQueries({ queryKey: COUNTER_KEYS.active });
        queryClient.invalidateQueries({
          queryKey: COUNTER_KEYS.allIncludingInactive,
        });
      } else {
        toast.error(response?.message || "Gagal membuat counter", {
          id: toastId,
        });
      }
    },
    onError: (error) => {
      toast.error(error?.message || "Gagal membuat counter");
    },
  });
};

export const useUpdateCounter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: IUpdateCounterRequest }) =>
      apiUpdateCounter(id, data),
    onSuccess: (response, { id }) => {
      const toastId = toast.loading("Memproses permintaan...", {
        duration: 2000,
      });

      if (response?.error) {
        toast.error(response.error.message || "Gagal mengupdate counter", {
          id: toastId,
        });
        return;
      }

      if (response && response.status === true) {
        toast.success("Counter berhasil diupdate", { id: toastId });
        // Invalidate and refetch counters
        queryClient.invalidateQueries({ queryKey: COUNTER_KEYS.all });
        queryClient.invalidateQueries({ queryKey: COUNTER_KEYS.active });
        queryClient.invalidateQueries({
          queryKey: COUNTER_KEYS.allIncludingInactive,
        });
        queryClient.invalidateQueries({ queryKey: COUNTER_KEYS.byId(id) });
      } else {
        toast.error(response?.message || "Gagal mengupdate counter", {
          id: toastId,
        });
      }
    },
    onError: (error) => {
      toast.error(error?.message || "Gagal mengupdate counter");
    },
  });
};

export const useDeleteCounter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => apiDeleteCounter(id),
    onSuccess: (response, id) => {
      const toastId = toast.loading("Memproses permintaan...", {
        duration: 2000,
      });

      if (response?.error) {
        toast.error(response.error.message || "Gagal menghapus counter", {
          id: toastId,
        });
        return;
      }

      if (response && response.status === true) {
        toast.success("Counter berhasil dihapus", { id: toastId });
        // Invalidate and refetch counters
        queryClient.invalidateQueries({ queryKey: COUNTER_KEYS.all });
        queryClient.invalidateQueries({ queryKey: COUNTER_KEYS.active });
        queryClient.invalidateQueries({
          queryKey: COUNTER_KEYS.allIncludingInactive,
        });
        queryClient.removeQueries({ queryKey: COUNTER_KEYS.byId(id) });
      } else {
        toast.error(response?.message || "Gagal menghapus counter", {
          id: toastId,
        });
      }
    },
    onError: (error) => {
      toast.error(error?.message || "Gagal menghapus counter");
    },
  });
};
