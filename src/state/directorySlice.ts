import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { fetchPeople, getPageIndexFromUrl } from "@/services/swapiClient";
import { SwapiCharacter, CharacterNote } from "@/types/swapi";
import { primeResourceCache } from "./resourceCacheSlice";
import { sortCharacters, SortCriterion, SortField, SortDirection } from "@/utils/sorting";
import type { AppDispatch, RootState } from "./store";

export type RequestStatus = "idle" | "loading" | "succeeded" | "failed";
export type ViewMode = "card" | "list";

export interface DirectoryCharacter extends SwapiCharacter {
  id: string;
  updatedAt: string;
}

export interface FilterState {
  hasFilms: boolean;
  hasVehicles: boolean;
  hasStarships: boolean;
}

export interface DirectoryState {
  characters: {
    ids: string[];
    entities: Record<string, DirectoryCharacter>;
    status: RequestStatus;
    error?: string;
    lastFetchedAt?: string;
    currentPageUrl?: string | null;
  };
  pagination: {
    count: number;
    next: string | null;
    previous: string | null;
    pageIndex: number;
    pageSize: number;
    rangeStart: number;
    rangeEnd: number;
  };
  filters: FilterState;
  sort: SortCriterion[];
  viewMode: ViewMode;
  searchTerm: string;
  activeSearchTerm: string;
  selection: string[];
  expanded: Record<string, boolean>;
  notes: Record<string, CharacterNote>;
  listMembership: Record<string, boolean>;
}

const initialState: DirectoryState = {
  characters: {
    ids: [],
    entities: {},
    status: "idle",
    currentPageUrl: null,
  },
  pagination: {
    count: 0,
    next: null,
    previous: null,
    pageIndex: 1,
    pageSize: 0,
    rangeStart: 0,
    rangeEnd: 0,
  },
  filters: {
    hasFilms: false,
    hasVehicles: false,
    hasStarships: false,
  },
  sort: [
    { field: "name", direction: "asc", order: 0 }
  ],
  viewMode: "card",
  searchTerm: "",
  activeSearchTerm: "",
  selection: [],
  expanded: {},
  notes: {},
  listMembership: {},
};

interface FetchCharactersArgs {
  pageUrl?: string | null;
  search?: string;
}

interface FetchCharactersPayload {
  characters: DirectoryCharacter[];
  count: number;
  next: string | null;
  previous: string | null;
  pageSize: number;
  pageIndex: number;
  currentPageUrl?: string | null;
  search?: string;
}

const buildCharacterId = (character: SwapiCharacter) => character.url ?? character.name;

export const fetchCharactersPage = createAsyncThunk<
  FetchCharactersPayload,
  FetchCharactersArgs | undefined,
  { dispatch: AppDispatch; state: RootState }
>("directory/fetchCharacters", async (args, { dispatch }) => {
  const pageUrl = args?.pageUrl ?? null;
  const search = args?.search ?? "";
  const response = await fetchPeople(pageUrl, search);
  const timestamp = new Date().toISOString();
  const characters: DirectoryCharacter[] = response.results.map((character) => ({
    ...character,
    id: buildCharacterId(character),
    updatedAt: timestamp,
  }));

  const relatedUrls = characters.flatMap((character) => {
    const urls = [
      character.homeworld,
      ...character.species,
      ...character.films,
      ...character.vehicles,
      ...character.starships,
    ];
    return urls.filter(Boolean);
  });

  dispatch(primeResourceCache(relatedUrls));

  const pageIndex = pageUrl ? getPageIndexFromUrl(pageUrl) : 1;
  const currentPageUrl =
    pageUrl ?? `https://swapi.py4e.com/api/people/?page=1${search ? `&search=${encodeURIComponent(search)}` : ""}`;

  return {
    characters,
    count: response.count,
    next: response.next,
    previous: response.previous,
    pageSize: characters.length,
    pageIndex,
    currentPageUrl,
    search,
  };
});

const directorySlice = createSlice({
  name: "directory",
  initialState,
  reducers: {
    setViewMode(state, action: PayloadAction<ViewMode>) {
      state.viewMode = action.payload;
    },
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
    },
    setFilters(state, action: PayloadAction<FilterState>) {
      state.filters = action.payload;
    },
    updateFilter(state, action: PayloadAction<{ key: keyof FilterState; value: boolean }>) {
      state.filters[action.payload.key] = action.payload.value;
    },
    setSortCriteria(state, action: PayloadAction<SortCriterion[]>) {
      state.sort = action.payload.map((criterion, index) => ({
        ...criterion,
        order: index,
      }));
    },
    upsertSortCriterion(
      state,
      action: PayloadAction<{ field: SortField; direction: SortDirection }>
    ) {
      const existing = state.sort.find((criterion) => criterion.field === action.payload.field);
      if (existing) {
        existing.direction = action.payload.direction;
        return;
      }
      state.sort.push({
        field: action.payload.field,
        direction: action.payload.direction,
        order: state.sort.length,
      });
    },
    removeSortCriterion(state, action: PayloadAction<SortField>) {
      state.sort = state.sort.filter((criterion) => criterion.field !== action.payload);
      state.sort.forEach((criterion, index) => {
        criterion.order = index;
      });
    },
    setSelection(state, action: PayloadAction<string[]>) {
      state.selection = action.payload;
    },
    toggleSelection(state, action: PayloadAction<string>) {
      if (state.selection.includes(action.payload)) {
        state.selection = state.selection.filter((id) => id !== action.payload);
      } else {
        state.selection.push(action.payload);
      }
    },
    clearSelection(state) {
      state.selection = [];
    },
    toggleExpanded(state, action: PayloadAction<string>) {
      state.expanded[action.payload] = !state.expanded[action.payload];
    },
    setNote(state, action: PayloadAction<{ id: string; note: string }>) {
      const existing = state.notes[action.payload.id] ?? { note: "", tags: [] };
      state.notes[action.payload.id] = {
        ...existing,
        note: action.payload.note,
      };
    },
    addTag(state, action: PayloadAction<{ id: string; tag: string }>) {
      const existing = state.notes[action.payload.id] ?? { note: "", tags: [] };
      if (existing.tags.includes(action.payload.tag)) {
        return;
      }
      state.notes[action.payload.id] = {
        ...existing,
        tags: [...existing.tags, action.payload.tag],
      };
    },
    removeTag(state, action: PayloadAction<{ id: string; tag: string }>) {
      const existing = state.notes[action.payload.id];
      if (!existing) return;
      state.notes[action.payload.id] = {
        ...existing,
        tags: existing.tags.filter((tag) => tag !== action.payload.tag),
      };
    },
    markNoteSaved(state, action: PayloadAction<string>) {
      const existing = state.notes[action.payload];
      if (!existing) return;
      state.notes[action.payload] = {
        ...existing,
        savedAt: new Date().toISOString(),
      };
    },
    toggleListMembership(state, action: PayloadAction<string>) {
      state.listMembership[action.payload] = !state.listMembership[action.payload];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCharactersPage.pending, (state) => {
      state.characters.status = "loading";
      state.characters.error = undefined;
    });
    builder.addCase(fetchCharactersPage.fulfilled, (state, action) => {
      state.characters.status = "succeeded";
      state.characters.lastFetchedAt = new Date().toISOString();
      const ids = action.payload.characters.map((character) => character.id);
      state.characters.ids = ids;
      action.payload.characters.forEach((character) => {
        state.characters.entities[character.id] = character;
      });
      state.pagination = {
        count: action.payload.count,
        next: action.payload.next,
        previous: action.payload.previous,
        pageIndex: action.payload.pageIndex,
        pageSize: action.payload.pageSize,
        rangeStart: action.payload.pageSize
          ? (action.payload.pageIndex - 1) * action.payload.pageSize + 1
          : 0,
        rangeEnd: action.payload.pageSize
          ? Math.min(
              (action.payload.pageIndex - 1) * action.payload.pageSize + action.payload.pageSize,
              action.payload.count
            )
          : 0,
      };
      state.characters.currentPageUrl = action.payload.currentPageUrl ?? null;
      state.activeSearchTerm = action.payload.search ?? state.activeSearchTerm;
      state.selection = state.selection.filter((id) => ids.includes(id));
    });
    builder.addCase(fetchCharactersPage.rejected, (state, action) => {
      state.characters.status = "failed";
      state.characters.error = action.error?.message ?? "Unable to load characters";
    });
  },
});

export const directoryReducer = directorySlice.reducer;

export const {
  setViewMode,
  setSearchTerm,
  setFilters,
  updateFilter,
  setSortCriteria,
  upsertSortCriterion,
  removeSortCriterion,
  setSelection,
  toggleSelection,
  clearSelection,
  toggleExpanded,
  setNote,
  addTag,
  removeTag,
  markNoteSaved,
  toggleListMembership,
} = directorySlice.actions;

export const selectDirectoryState = (state: RootState) => state.directory;

export const selectCharacters = (state: RootState) =>
  state.directory.characters.ids.map(
    (id) => state.directory.characters.entities[id]
  );

export const selectSortedCharacters = (state: RootState) => {
  const characters = selectCharacters(state).filter(Boolean) as DirectoryCharacter[];
  const sorted = sortCharacters(characters, state.directory.sort);
  const { filters } = state.directory;
  const filtered = sorted.filter((character) => {
    if (filters.hasFilms && character.films.length === 0) return false;
    if (filters.hasVehicles && character.vehicles.length === 0) return false;
    if (filters.hasStarships && character.starships.length === 0) return false;
    return true;
  });
  return filtered;
};

export const selectSelection = (state: RootState) => state.directory.selection;
export const selectViewMode = (state: RootState) => state.directory.viewMode;
export const selectFilters = (state: RootState) => state.directory.filters;
export const selectSortCriteria = (state: RootState) => state.directory.sort;
export const selectPagination = (state: RootState) => state.directory.pagination;
export const selectSearchTerm = (state: RootState) => state.directory.searchTerm;
export const selectActiveSearchTerm = (state: RootState) => state.directory.activeSearchTerm;
export const selectCharacterById = (state: RootState, id: string) =>
  state.directory.characters.entities[id];
export const selectExpandedState = (state: RootState, id: string) => state.directory.expanded[id];
export const selectNotesForCharacter = (state: RootState, id: string) =>
  state.directory.notes[id] ?? { note: "", tags: [] };
export const selectListMembership = (state: RootState, id: string) =>
  Boolean(state.directory.listMembership[id]);
