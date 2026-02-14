"use client";

import {
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
  ToggleButtonGroup,
  ToggleButton,
  Stack,
  Divider,
  Button,
  Typography,
} from "@mui/material";
import SortIcon from "@mui/icons-material/ImportExport";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { SortCriterion, SortDirection, SortField } from "@/utils/sorting";

const sortOptions: { field: SortField; label: string }[] = [
  { field: "name", label: "Name" },
  { field: "height", label: "Height" },
  { field: "mass", label: "Mass" },
  { field: "birth_year", label: "Birth Year" },
];

interface SortMenuProps {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  criteria: SortCriterion[];
  onChange: (criteria: SortCriterion[]) => void;
}

const defaultSort: SortCriterion[] = [{ field: "name", direction: "asc", order: 0 }];

export const SortMenu = ({ anchorEl, onClose, criteria, onChange }: SortMenuProps) => {
  const open = Boolean(anchorEl);

  const handleCheckbox = (field: SortField, checked: boolean) => {
    if (checked) {
      const next = [
        ...criteria,
        { field, direction: "asc" as SortDirection, order: criteria.length },
      ];
      onChange(next);
      return;
    }
    const next = criteria
      .filter((criterion) => criterion.field !== field)
      .map((criterion, index) => ({ ...criterion, order: index }));
    onChange(next.length ? next : defaultSort);
  };

  const handleDirection = (field: SortField, direction: SortDirection | null) => {
    if (!direction) return;
    const next = criteria.map((criterion) =>
      criterion.field === field ? { ...criterion, direction } : criterion
    );
    onChange(next);
  };

  const handleReset = () => {
    onChange(defaultSort);
  };

  return (
    <Menu anchorEl={anchorEl} open={open} onClose={onClose} keepMounted>
      <Stack sx={{ minWidth: 300 }} spacing={1} p={1.5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="subtitle2" fontWeight={600}>
            Sorting
          </Typography>
          <Button
            size="small"
            startIcon={<RestartAltIcon fontSize="small" />}
            onClick={handleReset}
          >
            Reset
          </Button>
        </Stack>
        <Divider />
        {sortOptions.map((option) => {
          const isActive = criteria.some((criterion) => criterion.field === option.field);
          const direction = criteria.find((criterion) => criterion.field === option.field)?.direction ?? "asc";
          return (
            <MenuItem key={option.field} disableGutters sx={{ gap: 1 }}>
              <ListItemIcon>
                <Checkbox
                  edge="start"
                  checked={isActive}
                  onChange={(event) => handleCheckbox(option.field, event.target.checked)}
                />
              </ListItemIcon>
              <ListItemText
                primary={option.label}
                secondary={isActive ? `Order #${
                  criteria.find((criterion) => criterion.field === option.field)?.order ?? 0
                }` : ""}
              />
              <ToggleButtonGroup
                size="small"
                exclusive
                value={direction}
                onChange={(_, value) => handleDirection(option.field, value)}
                aria-label="sort direction"
                disabled={!isActive}
              >
                <ToggleButton value="asc" aria-label="ascending">
                  <SortIcon fontSize="small" sx={{ transform: "rotate(180deg)" }} />
                </ToggleButton>
                <ToggleButton value="desc" aria-label="descending">
                  <SortIcon fontSize="small" />
                </ToggleButton>
              </ToggleButtonGroup>
            </MenuItem>
          );
        })}
      </Stack>
    </Menu>
  );
};
