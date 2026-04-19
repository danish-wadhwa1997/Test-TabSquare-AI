import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function generateSessionId(): string {
  return 'sess_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const useSessionStore = create<{
  customerSessionId: string;
  getOrCreateSessionId: () => string;
}>()(
  persist(
    (set, get) => ({
      customerSessionId: '',
      getOrCreateSessionId: () => {
        let id = get().customerSessionId;
        if (!id) {
          id = generateSessionId();
          set({ customerSessionId: id });
        }
        return id;
      },
    }),
    { name: 'session' }
  )
);
