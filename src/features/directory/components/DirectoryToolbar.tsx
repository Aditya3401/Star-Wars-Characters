"use client";

import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Stack,
  Paper,
  InputBase,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Checkbox,
  Divider,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import FilterListIcon from "@mui/icons-material/FilterList";
import DownloadIcon from "@mui/icons-material/Download";
import SortIcon from "@mui/icons-material/Sort";
import GridViewIcon from "@mui/icons-material/GridView";
import TableRowsIcon from "@mui/icons-material/TableRows";
import SearchIcon from "@mui/icons-material/Search";
import { ChangeEvent, MouseEvent } from "react";
import { ViewMode } from "@/state/directorySlice";

interface DirectoryToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onFilterClick: () => void;
  onSortClick: (event: MouseEvent<HTMLButtonElement>) => void;
  onExport: () => void;
  disableExport: boolean;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  selectedCount: number;
  totalVisible: number;
  onToggleSelectAll: (checked: boolean) => void;
}

export const DirectoryToolbar = ({
  searchTerm,
  onSearchChange,
  onFilterClick,
  onSortClick,
  onExport,
  disableExport,
  viewMode,
  onViewModeChange,
  selectedCount,
  totalVisible,
  onToggleSelectAll,
}: DirectoryToolbarProps) => {
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value);
  };

  const allSelected = totalVisible > 0 && selectedCount === totalVisible;

  return (
    <AppBar position="static" elevation={0} color="transparent" sx={{ mb: 3 }}>
      <Toolbar
        sx={{
          borderRadius: 1,
          px: { xs: 2, md: 3 },
          py: { xs: 1.5, md: 2 },
          flexWrap: "wrap",
          gap: 2,
          bgcolor: "background.paper",
          boxShadow: "0 12px 24px rgba(15, 23, 42, 0.08)",
          border: "1px solid",
          borderColor: "rgba(15,23,42,0.05)",
          color: "text.primary",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
          <IconButton
            edge="start"
            aria-label="menu"
            color="inherit"
            sx={{ bgcolor: "rgba(92,108,255,0.12)", color: "primary.main", borderRadius: 1 }}
          >
            <MenuIcon />
          </IconButton>
          <Stack>
            <Typography variant="h6" fontWeight={600} color="text.primary">
              Characters
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {selectedCount > 0
                ? `${selectedCount} selected`
                : `${totalVisible} visible`}
            </Typography>
          </Stack>
          <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
          <Stack direction="row" alignItems="center" spacing={1}>
            <Checkbox
              size="small"
              checked={allSelected}
              indeterminate={selectedCount > 0 && selectedCount < totalVisible}
              disabled={!totalVisible}
              onChange={(event) => onToggleSelectAll(event.target.checked)}
            />
            <Typography variant="body2" color="text.secondary">
              Select all
            </Typography>
          </Stack>
        </Stack>

        <Paper
          component="form"
          onSubmit={(event) => event.preventDefault()}
          sx={{
            flex: 1,
            minWidth: 200,
            px: 2,
            py: 0.5,
            display: "flex",
            alignItems: "center",
            gap: 1,
            borderRadius: 0.75,
            bgcolor: "rgba(92,108,255,0.08)",
            border: "1px solid rgba(92,108,255,0.16)",
          }}
        >
          <SearchIcon fontSize="small" color="primary" />
          <InputBase
            placeholder="Search characters"
            fullWidth
            value={searchTerm}
            onChange={handleSearchChange}
            inputProps={{ "aria-label": "search characters" }}
          />
        </Paper>

        <Stack direction="row" spacing={1} alignItems="center">
          <ToggleButtonGroup
            size="small"
            value={viewMode}
            exclusive
            onChange={(_, next) => next && onViewModeChange(next)}
            aria-label="view toggle"
            sx={{
              bgcolor: "rgba(92,108,255,0.08)",
              borderRadius: 4,
              "& .MuiToggleButton-root": {
                border: "none",
                color: "text.secondary",
                borderRadius: 4,
                "&.Mui-selected": {
                  bgcolor: "rgba(92,108,255,0.18)",
                  color: "primary.main",
                },
              },
            }}
          >
            <ToggleButton value="card" aria-label="card view">
              <GridViewIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="list" aria-label="list view">
              <TableRowsIcon fontSize="small" />
            </ToggleButton>
          </ToggleButtonGroup>

          <Tooltip title="Filter">
            <span>
              <IconButton
                onClick={onFilterClick}
                aria-label="open filters"
                sx={{
                  bgcolor: "rgba(15,23,42,0.04)",
                  borderRadius: 1,
                }}
              >
                <FilterListIcon />
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Sort">
            <span>
              <IconButton
                onClick={onSortClick}
                aria-label="open sorting"
                sx={{
                  bgcolor: "rgba(15,23,42,0.04)",
                  borderRadius: 1,
                }}
              >
                <SortIcon />
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Export selection">
            <span>
              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={onExport}
                disabled={disableExport}
                sx={{ borderRadius: 1 }}
              >
                Export
              </Button>
            </span>
          </Tooltip>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};
