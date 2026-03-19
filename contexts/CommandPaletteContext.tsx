import {
  createContext,
  type PropsWithChildren,
  useContext,
  useMemo,
  useState,
} from 'react';

interface CommandPaletteContextValue {
  open: boolean;
  query: string;
  selectedIndex: number;
  openPalette: () => void;
  closePalette: () => void;
  setQuery: (query: string) => void;
  setSelectedIndex: (index: number) => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null);

export function CommandPaletteProvider({ children }: PropsWithChildren) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const value = useMemo<CommandPaletteContextValue>(
    () => ({
      open,
      query,
      selectedIndex,
      openPalette: () => setOpen(true),
      closePalette: () => {
        setOpen(false);
        setQuery('');
        setSelectedIndex(0);
      },
      setQuery,
      setSelectedIndex,
    }),
    [open, query, selectedIndex],
  );

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
    </CommandPaletteContext.Provider>
  );
}

export function useCommandPaletteContext() {
  const context = useContext(CommandPaletteContext);
  if (!context) {
    throw new Error('useCommandPaletteContext must be used inside CommandPaletteProvider');
  }

  return context;
}
