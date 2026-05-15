import { create } from 'zustand';
import { CoopProject } from '../types';

interface SavedProjectsState {
  savedProjects: CoopProject[];
  addProject: (project: CoopProject) => void;
  removeProject: (projectId: string) => void;
  clearAll: () => void;
  isProjectSaved: (projectId: string) => boolean;
}

export const useSavedProjectsStore = create<SavedProjectsState>((set, get) => ({
  savedProjects: [],

  addProject: (project) =>
    set((state) => {
      const alreadySaved = state.savedProjects.some((p) => p.id === project.id);
      if (alreadySaved) return state;
      return { savedProjects: [...state.savedProjects, project] };
    }),

  removeProject: (projectId) =>
    set((state) => ({
      savedProjects: state.savedProjects.filter((p) => p.id !== projectId),
    })),

  clearAll: () => set({ savedProjects: [] }),

  isProjectSaved: (projectId) =>
    get().savedProjects.some((p) => p.id === projectId),
}));
