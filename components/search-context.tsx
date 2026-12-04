"use client";

/* Search state lives OUTSIDE App (perf pass 2026-12-04): typing
   used to re-render the whole 16k-line App on every keystroke
   (~220 ms/key, 15 long tasks per 5 keys) because `search` was
   App state. Now the provider owns the query; only the SearchBox
   subtree (and the small query consumers) re-render per keystroke.
   App itself subscribes ONLY to two cheap signals:
   - `searchActive` (boolean) — flips on empty↔non-empty only,
     so the list gates re-render twice per search, not per key;
   - `deferredSearch` — the deferred query drives the list filter
     + card highlights, exactly as before, but the deferred render
     is background work instead of the urgent keystroke commit.
   The contexts are split so a component that only needs the
   setters (App's navigation handlers, shortcut chips) never
   re-renders when the query changes: actions are memoized once.
   The query itself is split in TWO contexts on purpose: the
   urgent `search` (the box's input value, the count line, the
   crumbs) and the `deferredSearch` (list filter, highlights,
   suggestion matching). They MUST stay separate — if App read
   both from one object, the object identity would change on
   every keystroke and App would re-render its whole tree in
   the urgent commit, which is exactly the bug this pass fixes
   (measured: typing stayed ~220–330 ms/key after the first
   split, because App still re-rendered per keystroke). */
import {
  createContext,
  useCallback,
  useContext,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type SearchQueryValue = { search: string };
type SearchDeferredValue = { deferredSearch: string };
type SearchActiveValue = { active: boolean };
type SearchUIValue = {
  searchFocused: boolean;
  activeSugg: number | null;
  recentSearches: string[];
  chipPulse: boolean;
};
type SearchActionsValue = {
  setSearch: (q: string) => void;
  clearSearch: () => void;
  setSearchFocused: (v: boolean) => void;
  setActiveSugg: React.Dispatch<React.SetStateAction<number | null>>;
  pickTrigger: (trigger: string) => void;
  recordRecent: (q: string) => void;
  removeRecent: (q: string) => void;
  clearRecent: () => void;
};

const SearchQueryContext = createContext<SearchQueryValue>({ search: "" });
const SearchDeferredContext = createContext<SearchDeferredValue>({ deferredSearch: "" });
const SearchActiveContext = createContext<SearchActiveValue>({ active: false });
const SearchUIContext = createContext<SearchUIValue>({
  searchFocused: false,
  activeSugg: null,
  recentSearches: [],
  chipPulse: false,
});
const SearchActionsContext = createContext<SearchActionsValue>({
  setSearch: () => {},
  clearSearch: () => {},
  setSearchFocused: () => {},
  setActiveSugg: () => {},
  pickTrigger: () => {},
  recordRecent: () => {},
  removeRecent: () => {},
  clearRecent: () => {},
});

export function useSearchQuery(): SearchQueryValue {
  return useContext(SearchQueryContext);
}
export function useSearchDeferred(): SearchDeferredValue {
  return useContext(SearchDeferredContext);
}
export function useSearchActive(): SearchActiveValue {
  return useContext(SearchActiveContext);
}
export function useSearchUI(): SearchUIValue {
  return useContext(SearchUIContext);
}
export function useSearchActions(): SearchActionsValue {
  return useContext(SearchActionsContext);
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [search, setSearchState] = useState("");
  /* Typing stays instant in the box; the heavy matching (ranking,
     preview, list filter) runs on the deferred value — React 19
     updates it in the background instead of per keystroke. */
  const deferredSearch = useDeferredValue(search);
  /* Recent searches — this device only (localStorage, 6 max).
     Recorded when a search leads somewhere: a copy from the
     panel, a suggestion pick, or Enter on a query. */
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("is-recent-searches");
      const arr = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(arr)
        ? arr.filter((x): x is string => typeof x === "string").slice(0, 6)
        : [];
    } catch {
      return [];
    }
  });
  const saveRecent = (list: string[]) => {
    try {
      localStorage.setItem("is-recent-searches", JSON.stringify(list));
    } catch {
      /* ignore */
    }
  };
  const recordRecent = useCallback((q: string) => {
    const t = q.trim();
    if (!t) return;
    setRecentSearches((prev) => {
      const next = [t, ...prev.filter((x) => x !== t)].slice(0, 6);
      saveRecent(next);
      return next;
    });
  }, []);
  const removeRecent = useCallback((q: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((x) => x !== q);
      saveRecent(next);
      return next;
    });
  }, []);
  const clearRecent = useCallback(() => {
    saveRecent([]);
    setRecentSearches([]);
  }, []);
  /* The search panel's focus + keyboard-selection state: arrows
     and Enter live on the search box itself (never a global
     hotkey — there is no global hotkey system anywhere). */
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeSugg, setActiveSugg] = useState<number | null>(null);
  /* Chip tap → search box answers: one ring pulse on the box so
     the tap visibly lands before the preview grows. */
  const [chipPulse, setChipPulse] = useState(false);
  const chipPulseTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(chipPulseTimer.current), []);
  const pickTrigger = useCallback((trigger: string) => {
    setSearchState(trigger);
    setChipPulse(true);
    window.clearTimeout(chipPulseTimer.current);
    chipPulseTimer.current = window.setTimeout(() => setChipPulse(false), 700);
  }, []);
  const clearSearch = useCallback(() => {
    setSearchState("");
    setActiveSugg(null);
  }, []);

  const active = search.trim() !== "";
  const queryValue = useMemo(() => ({ search }), [search]);
  const deferredValue = useMemo(
    () => ({ deferredSearch }),
    [deferredSearch],
  );
  const activeValue = useMemo(() => ({ active }), [active]);
  const uiValue = useMemo(
    () => ({ searchFocused, activeSugg, recentSearches, chipPulse }),
    [searchFocused, activeSugg, recentSearches, chipPulse],
  );
  const actionsValue = useMemo(
    () => ({
      setSearch: setSearchState,
      clearSearch,
      setSearchFocused,
      setActiveSugg,
      pickTrigger,
      recordRecent,
      removeRecent,
      clearRecent,
    }),
    [clearSearch, pickTrigger, recordRecent, removeRecent, clearRecent],
  );

  return (
    <SearchQueryContext.Provider value={queryValue}>
      <SearchDeferredContext.Provider value={deferredValue}>
        <SearchActiveContext.Provider value={activeValue}>
          <SearchUIContext.Provider value={uiValue}>
            <SearchActionsContext.Provider value={actionsValue}>
              {children}
            </SearchActionsContext.Provider>
          </SearchUIContext.Provider>
        </SearchActiveContext.Provider>
      </SearchDeferredContext.Provider>
    </SearchQueryContext.Provider>
  );
}
