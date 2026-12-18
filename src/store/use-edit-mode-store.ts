"use client";

import { create } from "zustand";
import type { SidebarFilterFormValues } from "@/types";

export type FormSubmitAction = "save" | "approve";

export interface ActiveIncidentMeta {
  masuco: number;
  ngaysuco: Date | string | null;
  maphong: number | null;
  daPhanTich: boolean;
  daDuyet: boolean;
}

export interface EditModeState {
  isEditing: boolean;
  submittingAction: FormSubmitAction | null;
  activeIncident: ActiveIncidentMeta | null;
  currentFilter: SidebarFilterFormValues | null;
  appliedHomeFilter: SidebarFilterFormValues | null;
  setIsEditing: (isEditing: boolean) => void;
  setSubmittingAction: (action: FormSubmitAction | null) => void;
  setActiveIncident: (incident: ActiveIncidentMeta | null) => void;
  setCurrentFilter: (filter: SidebarFilterFormValues | null) => void;
  setAppliedHomeFilter: (filter: SidebarFilterFormValues | null) => void;
  resetState: () => void;
}

export const useEditModeStore = create<EditModeState>((set) => ({
  isEditing: false,
  submittingAction: null,
  activeIncident: null,
  currentFilter: null,
  appliedHomeFilter: null,

  setIsEditing: (isEditing) => set({ isEditing }),
  setSubmittingAction: (submittingAction) => set({ submittingAction }),
  setActiveIncident: (activeIncident) => set({ activeIncident }),
  setCurrentFilter: (currentFilter) => set({ currentFilter }),
  setAppliedHomeFilter: (appliedHomeFilter) => set({ appliedHomeFilter }),

  resetState: () =>
    set({
      isEditing: false,
      submittingAction: null,
      activeIncident: null,
      currentFilter: null,
      appliedHomeFilter: null,
    }),
}));
