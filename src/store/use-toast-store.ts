"use client";

import { create } from "zustand";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

export interface ToastOptions {
  title?: string;
  duration?: number;
}

export interface ToastState {
  toasts: ToastItem[];
  showToast: (type: ToastType, message: string, options?: ToastOptions) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  showToast: (type, message, options) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastItem = {
      id,
      type,
      message,
      title: options?.title,
      duration: options?.duration ?? 4000,
    };
    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));
  },
}));

/**
 * Helper gọi toast trực tiếp mà không cần subscribe state `toasts` (tránh re-render component)
 */
export const toast = {
  show: (type: ToastType, message: string, options?: ToastOptions) =>
    useToastStore.getState().showToast(type, message, options),
  success: (message: string, options?: ToastOptions) =>
    useToastStore.getState().showToast("success", message, options),
  error: (message: string, options?: ToastOptions) =>
    useToastStore.getState().showToast("error", message, options),
  warning: (message: string, options?: ToastOptions) =>
    useToastStore.getState().showToast("warning", message, options),
  info: (message: string, options?: ToastOptions) =>
    useToastStore.getState().showToast("info", message, options),
};
