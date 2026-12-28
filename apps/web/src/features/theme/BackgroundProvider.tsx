import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyBackground,
  DEFAULT_BACKGROUND,
  getStoredBackground,
  persistBackground,
  type BackgroundMode,
  type BackgroundState,
} from "./shareLogic/background";

type BackgroundContextValue = {
  background: BackgroundState;
  setMode: (mode: BackgroundMode) => void;
  setColor: (color: string) => void;
  setImage: (image: string) => void;
  resetBackground: () => void;
};

const BackgroundContext = createContext<BackgroundContextValue | null>(null);

export function BackgroundProvider({ children }: { children: ReactNode }) {
  const [background, setBackground] = useState<BackgroundState>(() => {
    const stored = getStoredBackground();
    applyBackground(stored);
    return stored;
  });

  const commit = useCallback((next: BackgroundState) => {
    setBackground(next);
    persistBackground(next);
    applyBackground(next);
  }, []);

  const setMode = useCallback(
    (mode: BackgroundMode) => {
      commit({
        ...background,
        mode: mode === "image" && !background.image ? "default" : mode,
      });
    },
    [background, commit],
  );

  const setColor = useCallback(
    (color: string) => {
      commit({ ...background, mode: "color", color });
    },
    [background, commit],
  );

  const setImage = useCallback(
    (image: string) => {
      commit({ ...background, mode: "image", image });
    },
    [background, commit],
  );

  const resetBackground = useCallback(() => {
    commit({ ...DEFAULT_BACKGROUND, color: background.color });
  }, [background.color, commit]);

  const value = useMemo(
    () => ({ background, setMode, setColor, setImage, resetBackground }),
    [background, setMode, setColor, setImage, resetBackground],
  );

  return (
    <BackgroundContext.Provider value={value}>{children}</BackgroundContext.Provider>
  );
}

export function useBackground() {
  const context = useContext(BackgroundContext);
  if (!context) {
    throw new Error("useBackground 必須在 BackgroundProvider 內使用");
  }
  return context;
}
