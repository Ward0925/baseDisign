import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  NAV_STORAGE_KEY,
  getStoredNavMode,
  nextNavMode,
  type NavMode,
} from "./shareLogic/nav";

type NavContextValue = {
  mode: NavMode;
  cycleMode: () => void;
};

const NavContext = createContext<NavContextValue | null>(null);

export function NavProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<NavMode>(() => getStoredNavMode());

  const cycleMode = useCallback(() => {
    setMode((current) => {
      const next = nextNavMode(current);
      try {
        localStorage.setItem(NAV_STORAGE_KEY, next);
      } catch {
        // Ignore storage failures and keep the in-memory mode.
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ mode, cycleMode }), [mode, cycleMode]);

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNavMode() {
  const context = useContext(NavContext);
  if (!context) {
    throw new Error("useNavMode 必須在 NavProvider 內使用。");
  }
  return context;
}
