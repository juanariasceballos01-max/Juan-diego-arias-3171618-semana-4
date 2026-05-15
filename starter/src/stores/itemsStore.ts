import { create } from 'zustand';
import { CoopProject } from '../types';

interface ItemsState {
  selectedProject: CoopProject | null;
  setSelectedProject: (project: CoopProject | null) => void;
}

export const useItemsStore = create<ItemsState>((set) => ({
  selectedProject: null,
  setSelectedProject: (project) => set({ selectedProject: project }),
}));
