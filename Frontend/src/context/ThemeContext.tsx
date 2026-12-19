import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ThemeContextType = {
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({
  children,
}: ThemeProviderProps) {
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem("stem-theme");

    if (savedTheme === "light") {
      return false;
    }

    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    root.setAttribute(
      "data-theme",
      isDark ? "dark" : "light"
    );

    body.setAttribute(
      "data-theme",
      isDark ? "dark" : "light"
    );

    root.classList.toggle("dark", isDark);
    root.classList.toggle("light", !isDark);

    localStorage.setItem(
      "stem-theme",
      isDark ? "dark" : "light"
    );
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((current) => !current);
  };

  const value = useMemo(
    () => ({
      isDark,
      toggleTheme,
    }),
    [isDark]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
}