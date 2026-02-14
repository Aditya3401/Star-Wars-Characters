"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import { useAppDispatch, useAppSelector } from "@/state/hooks";
import {
  addTag,
  clearSelection,
  fetchCharactersPage,
  markNoteSaved,
  removeTag,
  selectFilters,
  selectPagination,
  selectSelection,
  selectSortedCharacters,
  selectSortCriteria,
  selectViewMode,
  setFilters,
  setNote,
  setSearchTerm,
  setSelection,
  setSortCriteria,
  setViewMode,
  toggleExpanded,
  toggleListMembership,
  toggleSelection,
} from "@/state/directorySlice";
import { DirectoryToolbar } from "./components/DirectoryToolbar";
import { SortMenu } from "./components/SortMenu";
import { FilterDrawer } from "./components/FilterDrawer";
import { CharacterCard } from "./components/CharacterCard";
import { CharacterList } from "./components/CharacterList";
import { PaginationFooter } from "./components/PaginationFooter";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export const DirectoryPage = () => {
  const dispatch = useAppDispatch();
  const characters = useAppSelector(selectSortedCharacters);
  const characterEntities = useAppSelector((state) => state.directory.characters.entities);
  const status = useAppSelector((state) => state.directory.characters.status);
  const error = useAppSelector((state) => state.directory.characters.error);
  const selection = useAppSelector(selectSelection);
  const viewMode = useAppSelector(selectViewMode);
  const filters = useAppSelector(selectFilters);
  const sortCriteria = useAppSelector(selectSortCriteria);
  const pagination = useAppSelector(selectPagination);
  const searchTerm = useAppSelector((state) => state.directory.searchTerm);
  const notes = useAppSelector((state) => state.directory.notes);
  const expanded = useAppSelector((state) => state.directory.expanded);
  const listMembership = useAppSelector((state) => state.directory.listMembership);
  const resourceCacheEntries = useAppSelector((state) => state.resourceCache.entries);
  const debouncedSearch = useDebouncedValue(searchTerm, 500);
  const [sortAnchor, setSortAnchor] = useState<HTMLElement | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchCharactersPage({ search: debouncedSearch || undefined }));
  }, [dispatch, debouncedSearch]);

  const selectedCharacters = useMemo(() => {
    return selection.map((id) => characterEntities[id]).filter(Boolean);
  }, [selection, characterEntities]);

  const handleExport = () => {
    if (!selectedCharacters.length) return;
    const headers = [
      "Name",
      "Homeworld",
      "Height",
      "Mass",
      "Birth Year",
      "Films",
      "Vehicles",
      "Starships",
    ];
    const rows = selectedCharacters.map((character) => {
      const homeworldName = resourceCacheEntries[character.homeworld]?.data?.name ?? character.homeworld;
      return [
        character.name,
        homeworldName,
        character.height,
        character.mass,
        character.birth_year,
        character.films.length,
        character.vehicles.length,
        character.starships.length,
      ].join(",");
    });
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "star-wars-characters.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const handleToggleSelectAll = (checked: boolean) => {
    if (checked) {
      dispatch(setSelection(characters.map((character) => character.id)));
    } else {
      dispatch(clearSelection());
    }
  };

  const handlePagination = (targetUrl?: string | null) => {
    if (!targetUrl) return;
    dispatch(fetchCharactersPage({ pageUrl: targetUrl, search: debouncedSearch || undefined }));
  };

  const isLoadingWithoutData = status === "loading" && characters.length === 0;
  const isRefreshing = status === "loading" && characters.length > 0;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <DirectoryToolbar
        searchTerm={searchTerm}
        onSearchChange={(value) => dispatch(setSearchTerm(value))}
        onFilterClick={() => setFiltersOpen(true)}
        onSortClick={(event) => setSortAnchor(event.currentTarget)}
        onExport={handleExport}
        disableExport={!selection.length}
        viewMode={viewMode}
        onViewModeChange={(mode) => dispatch(setViewMode(mode))}
        selectedCount={selection.length}
        totalVisible={characters.length}
        onToggleSelectAll={handleToggleSelectAll}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {isLoadingWithoutData && (
        <Stack alignItems="center" justifyContent="center" sx={{ py: 10 }}>
          <CircularProgress />
        </Stack>
      )}

      {!isLoadingWithoutData && characters.length === 0 && status !== "loading" && (
        <Stack alignItems="center" justifyContent="center" sx={{ py: 10 }}>
          <Typography variant="h6" color="text.secondary">
            No characters match this search yet.
          </Typography>
        </Stack>
      )}

      {!isLoadingWithoutData && characters.length > 0 && viewMode === "card" && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              selected={selection.includes(character.id)}
              expanded={Boolean(expanded[character.id])}
              note={notes[character.id] ?? { note: "", tags: [] }}
              inList={Boolean(listMembership[character.id])}
              onToggleSelect={() => dispatch(toggleSelection(character.id))}
              onToggleExpand={() => dispatch(toggleExpanded(character.id))}
              onNoteChange={(value) => dispatch(setNote({ id: character.id, note: value }))}
              onAddTag={(tag) => dispatch(addTag({ id: character.id, tag }))}
              onRemoveTag={(tag) => dispatch(removeTag({ id: character.id, tag }))}
              onSaveNote={() => dispatch(markNoteSaved(character.id))}
              onToggleList={() => dispatch(toggleListMembership(character.id))}
            />
          ))}
        </Box>
      )}

      {!isLoadingWithoutData && characters.length > 0 && viewMode === "list" && (
        <CharacterList
          characters={characters}
          selection={selection}
          expanded={expanded}
          notes={notes}
          listMembership={listMembership}
          onToggleSelect={(id) => dispatch(toggleSelection(id))}
          onToggleExpand={(id) => dispatch(toggleExpanded(id))}
          onToggleList={(id) => dispatch(toggleListMembership(id))}
          onNoteChange={(id, value) => dispatch(setNote({ id, note: value }))}
          onAddTag={(id, tag) => dispatch(addTag({ id, tag }))}
          onRemoveTag={(id, tag) => dispatch(removeTag({ id, tag }))}
          onSaveNote={(id) => dispatch(markNoteSaved(id))}
        />
      )}

      <PaginationFooter
        count={pagination.count}
        rangeStart={pagination.rangeStart}
        rangeEnd={pagination.rangeEnd}
        hasPrevious={Boolean(pagination.previous)}
        hasNext={Boolean(pagination.next)}
        status={status}
        onPrevious={() => handlePagination(pagination.previous)}
        onNext={() => handlePagination(pagination.next)}
      />

      <FilterDrawer
        open={filtersOpen}
        filters={filters}
        onClose={() => setFiltersOpen(false)}
        onChange={(next) => dispatch(setFilters(next))}
      />

      <SortMenu
        anchorEl={sortAnchor}
        criteria={sortCriteria}
        onClose={() => setSortAnchor(null)}
        onChange={(criteria) => dispatch(setSortCriteria(criteria))}
      />

      {isRefreshing && (
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="center" sx={{ mt: 3 }}>
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">
            Refreshing characters...
          </Typography>
        </Stack>
      )}
    </Container>
  );
};
