"use client";

import { Stack, Typography, Button } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { RequestStatus } from "@/state/directorySlice";

interface PaginationFooterProps {
  count: number;
  rangeStart: number;
  rangeEnd: number;
  hasPrevious: boolean;
  hasNext: boolean;
  status: RequestStatus;
  onPrevious: () => void;
  onNext: () => void;
}

export const PaginationFooter = ({
  count,
  rangeStart,
  rangeEnd,
  hasPrevious,
  hasNext,
  status,
  onPrevious,
  onNext,
}: PaginationFooterProps) => {
  const rangeLabel = count
    ? `${Math.min(rangeStart, count)}-${Math.min(rangeEnd, count)} of ${count} characters`
    : "No characters yet";

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      justifyContent="space-between"
      alignItems="center"
      spacing={2}
      sx={{ mt: 4 }}
    >
      <Typography variant="body2" color="text.secondary">
        {rangeLabel}
      </Typography>
      <Stack direction="row" spacing={1}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={onPrevious}
          disabled={!hasPrevious || status === "loading"}
        >
          Previous
        </Button>
        <Button
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          onClick={onNext}
          disabled={!hasNext || status === "loading"}
        >
          Next
        </Button>
      </Stack>
    </Stack>
  );
};
