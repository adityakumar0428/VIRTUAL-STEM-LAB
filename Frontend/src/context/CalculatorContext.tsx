import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type CalculatorContextType = {
  isCalculatorOpen: boolean;
  openCalculator: () => void;
  closeCalculator: () => void;
  toggleCalculator: () => void;
};

const CalculatorContext = createContext<
  CalculatorContextType | undefined
>(undefined);

type CalculatorProviderProps = {
  children: ReactNode;
};

export function CalculatorProvider({
  children,
}: CalculatorProviderProps) {
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  const openCalculator = () => {
    setIsCalculatorOpen(true);
  };

  const closeCalculator = () => {
    setIsCalculatorOpen(false);
  };

  const toggleCalculator = () => {
    setIsCalculatorOpen((current) => !current);
  };

  const value = useMemo(
    () => ({
      isCalculatorOpen,
      openCalculator,
      closeCalculator,
      toggleCalculator,
    }),
    [isCalculatorOpen]
  );

  return (
    <CalculatorContext.Provider value={value}>
      {children}
    </CalculatorContext.Provider>
  );
}

export function useCalculator(): CalculatorContextType {
  const context = useContext(CalculatorContext);

  if (!context) {
    throw new Error(
      "useCalculator must be used inside CalculatorProvider"
    );
  }

  return context;
}