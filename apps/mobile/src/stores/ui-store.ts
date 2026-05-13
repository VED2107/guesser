import { create } from 'zustand';

interface UIState {
  isModalOpen: boolean;
  modalContent: string | null;
  isMenuOpen: boolean;
  theme: 'dark' | 'light';
  openModal: (content: string) => void;
  closeModal: () => void;
  toggleMenu: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
}

export const useUIStore = create<UIState>((set) => ({
  isModalOpen: false,
  modalContent: null,
  isMenuOpen: false,
  theme: 'dark',
  openModal: (content) => set({ isModalOpen: true, modalContent: content }),
  closeModal: () => set({ isModalOpen: false, modalContent: null }),
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  setTheme: (theme) => set({ theme }),
}));
