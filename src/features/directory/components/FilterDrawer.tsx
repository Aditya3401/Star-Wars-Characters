"use client";

import {
  Drawer,
  Stack,
  Typography,
  FormControlLabel,
  Checkbox,
  Button,
  Divider,
} from "@mui/material";
import { ChangeEvent } from "react";
import { FilterState } from "@/state/directorySlice";

interface FilterDrawerProps {
  open: boolean;
  filters: FilterState;
  onClose: () => void;
  onChange: (next: FilterState) => void;
}

export const FilterDrawer = ({ open, filters, onClose, onChange }: FilterDrawerProps) => {
  const handleToggle = (key: keyof FilterState) => (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    onChange({
      ...filters,
      [key]: event.target.checked,
    });
  };

  const handleClear = () => {
    onChange({ hasFilms: false, hasVehicles: false, hasStarships: false });
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: 320, p: 3 } }}>
      <Stack spacing={2} height="100%">
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Filters</Typography>
          <Button size="small" onClick={handleClear}>
            Clear
          </Button>
        </Stack>
        <Divider />
        <FormControlLabel
          control={<Checkbox checked={filters.hasFilms} onChange={handleToggle("hasFilms")} />}
          label="Has film appearances"
        />
        <FormControlLabel
          control={<Checkbox checked={filters.hasVehicles} onChange={handleToggle("hasVehicles")} />}
          label="Has vehicles"
        />
        <FormControlLabel
          control={<Checkbox checked={filters.hasStarships} onChange={handleToggle("hasStarships")} />}
          label="Has starships"
        />
        <Stack flexGrow={1} />
        <Button variant="contained" onClick={onClose}>
          Close
        </Button>
      </Stack>
    </Drawer>
  );
};
