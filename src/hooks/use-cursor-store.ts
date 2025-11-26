import { create } from 'zustand';

interface CursorState {
  isHovering: boolean;
  setIsHovering: (isHovering: boolean) => void;
}

export const useCursorStore = create<CursorState>((set) => ({
  isHovering: false,
  setIsHovering: (isHovering) => set({ isHovering }),
}));
