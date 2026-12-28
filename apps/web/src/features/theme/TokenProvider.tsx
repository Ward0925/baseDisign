import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useTheme } from "./ThemeProvider";
import {
  applyTokenMap,
  captureThemeDefaults,
  clearAppliedTokens,
  deriveTokens,
  emptyStoredTokens,
  exportTokenCss,
  getStoredTokens,
  patchAlpha,
  isLayoutSizeKey,
  isTokenModified,
  patchToken,
  removeToken,
  persistTokens,
  type StoredTokens,
  type TokenMap,
} from "./shareLogic/tokens";

type TokenContextValue = {
  tokens: TokenMap;
  setToken: (key: string, value: string) => void;
  setTokenAlpha: (key: string, alpha: number) => void;
  resetTokens: () => void;
  resetToken: (key: string) => void;
  isModified: (key: string) => boolean;
  exportCss: (keys?: readonly string[]) => string;
};

const TokenContext = createContext<TokenContextValue | null>(null);

function applyThemeTokens(theme: "light" | "dark", stored: StoredTokens) {
  clearAppliedTokens();
  const current = stored[theme];
  if (Object.keys(current).length === 0) return;
  applyTokenMap(deriveTokens(current, theme));
}

export function TokenProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const [defaults, setDefaults] = useState<StoredTokens>(emptyStoredTokens);
  const [stored, setStored] = useState<StoredTokens>(() => {
    const initial = getStoredTokens();
    applyThemeTokens(theme, initial);
    return initial;
  });

  useEffect(() => {
    setDefaults(captureThemeDefaults());
    applyThemeTokens(theme, stored);
  }, []);

  useEffect(() => {
    applyThemeTokens(theme, stored);
  }, [theme, stored]);

  const commit = useCallback(
    (nextThemeTokens: TokenMap) => {
      setStored((current) => {
        const next = { ...current, [theme]: nextThemeTokens };
        persistTokens(next);
        applyThemeTokens(theme, next);
        return next;
      });
    },
    [theme],
  );

  const setToken = useCallback(
    (key: string, value: string) => {
      if (isLayoutSizeKey(key)) {
        setStored((current) => {
          const next = {
            light: patchToken(current.light, key, value, "light"),
            dark: patchToken(current.dark, key, value, "dark"),
          };
          persistTokens(next);
          applyThemeTokens(theme, next);
          return next;
        });
        return;
      }
      commit(patchToken(stored[theme], key, value, theme));
    },
    [commit, stored, theme],
  );

  const setTokenAlpha = useCallback(
    (key: string, alpha: number) => {
      commit(patchAlpha(stored[theme], key, alpha, theme));
    },
    [commit, stored, theme],
  );

  const resetTokens = useCallback(() => {
    const next = emptyStoredTokens();
    persistTokens(next);
    clearAppliedTokens();
    setStored(next);
  }, []);

  const resetToken = useCallback(
    (key: string) => {
      setStored((current) => {
        const next = isLayoutSizeKey(key)
          ? {
              light: removeToken(current.light, key, defaults.light),
              dark: removeToken(current.dark, key, defaults.dark),
            }
          : { ...current, [theme]: removeToken(current[theme], key, defaults[theme]) };
        persistTokens(next);
        applyThemeTokens(theme, next);
        return next;
      });
    },
    [defaults, theme],
  );

  const isModified = useCallback(
    (key: string) => isTokenModified(stored[theme], defaults[theme], key),
    [defaults, stored, theme],
  );

  const exportCss = useCallback(
    (keys?: readonly string[]) => exportTokenCss(stored, defaults, keys),
    [defaults, stored],
  );

  const value = useMemo(
    () => ({
      tokens: stored[theme],
      setToken,
      setTokenAlpha,
      resetTokens,
      resetToken,
      isModified,
      exportCss,
    }),
    [stored, theme, setToken, setTokenAlpha, resetTokens, resetToken, isModified, exportCss],
  );

  return <TokenContext.Provider value={value}>{children}</TokenContext.Provider>;
}

export function useTokens() {
  const context = useContext(TokenContext);
  if (!context) {
    throw new Error("useTokens 必須在 TokenProvider 內使用");
  }
  return context;
}
