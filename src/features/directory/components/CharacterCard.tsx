"use client";

import {
  Box,
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Checkbox,
  Chip,
  Stack,
  Typography,
  IconButton,
  Button,
  Collapse,
  Divider,
  Skeleton,
  List,
  ListItem,
  ListItemText,
  Tooltip,
} from "@mui/material";
import { ReactNode } from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
import CheckIcon from "@mui/icons-material/Check";
import { DirectoryCharacter } from "@/state/directorySlice";
import { useAppSelector } from "@/state/hooks";
import { selectResourceEntry } from "@/state/resourceCacheSlice";
import { CharacterNote } from "@/types/swapi";
import { NotesPanel } from "./NotesPanel";
import { formatHeight, formatMass, formatUpdatedDistance } from "@/utils/format";
import { styled } from "@mui/material/styles";

interface CharacterCardProps {
  character: DirectoryCharacter;
  selected: boolean;
  expanded: boolean;
  note: CharacterNote;
  inList: boolean;
  onToggleSelect: () => void;
  onToggleExpand: () => void;
  onNoteChange: (value: string) => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onSaveNote: () => void;
  onToggleList: () => void;
}

const DataLabel = styled(Typography)(({ theme }) => ({
  fontSize: theme.typography.pxToRem(12),
  textTransform: "uppercase",
  letterSpacing: 0.5,
  color: theme.palette.text.secondary,
}));

const DataValue = styled(Typography)(({ theme }) => ({
  fontSize: theme.typography.pxToRem(18),
  fontWeight: 600,
  color: theme.palette.text.primary,
}));

export const CharacterCard = ({
  character,
  selected,
  expanded,
  note,
  inList,
  onToggleSelect,
  onToggleExpand,
  onNoteChange,
  onAddTag,
  onRemoveTag,
  onSaveNote,
  onToggleList,
}: CharacterCardProps) => {
  const homeworldEntry = useAppSelector((state) => selectResourceEntry(state, character.homeworld));
  const speciesEntries = useAppSelector((state) =>
    character.species.map((url) => selectResourceEntry(state, url))
  );
  const filmEntries = useAppSelector((state) =>
    character.films.map((url) => selectResourceEntry(state, url))
  );
  const vehicleEntries = useAppSelector((state) =>
    character.vehicles.map((url) => selectResourceEntry(state, url))
  );
  const starshipEntries = useAppSelector((state) =>
    character.starships.map((url) => selectResourceEntry(state, url))
  );

  const speciesLabel = () => {
    if (!character.species.length) return "Human";
    const loaded = speciesEntries
      .map((entry) => entry?.data?.name)
      .filter(Boolean)
      .join(", ");
    return loaded || "Loading";
  };

  const homeworldLabel = (): ReactNode => {
    if (!character.homeworld) return "Unknown";
    if (!homeworldEntry || homeworldEntry.status === "loading") {
      return <Skeleton width={120} />;
    }
    if (homeworldEntry.status === "failed") return "Unavailable";
    return (homeworldEntry.data?.name as string) ?? "Unknown";
  };

  const renderResourceList = (entries: (ReturnType<typeof selectResourceEntry> | undefined)[], fallback: string) => {
    if (!entries.length) {
      return [
        <ListItem key="empty">
          <ListItemText primary="None" secondary={fallback} />
        </ListItem>,
      ];
    }
    return entries.map((entry, index) => {
      if (!entry || entry.status === "loading") {
        return (
          <ListItem key={`loading-${index}`}>
            <ListItemText
              primary={<Skeleton width={120} />}
              secondary="Loading details"
            />
          </ListItem>
        );
      }
      if (entry.status === "failed") {
        return (
          <ListItem key={`failed-${index}`}>
            <ListItemText primary="Unavailable" secondary="Failed to load" />
          </ListItem>
        );
      }
      const label = (entry.data?.title as string) ?? (entry.data?.name as string) ?? `Item ${index + 1}`;
      return (
        <ListItem key={`${label}-${index}`}>
          <ListItemText primary={label} secondary={(entry.data?.release_date as string) ?? undefined} />
        </ListItem>
      );
    });
  };

  return (
    <Card
      sx={{
        borderRadius: 1,
        border: "1px solid rgba(15,23,42,0.06)",
        background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
        overflow: "hidden",
        boxShadow: "0 12px 24px rgba(15,23,42,0.06)",
      }}
    >
      <CardHeader
        avatar={
          <Checkbox
            checked={selected}
            onChange={onToggleSelect}
            sx={{ color: "primary.main" }}
          />
        }
        action={
          <Stack direction="row" spacing={1} alignItems="center">
            {note.savedAt && <Chip label="Saved" color="success" size="small" />}
            <Button
              variant={inList ? "contained" : "outlined"}
              startIcon={inList ? <CheckIcon /> : <PlaylistAddIcon />}
              onClick={onToggleList}
            >
              {inList ? "Added" : "Add to List"}
            </Button>
          </Stack>
        }
        title={
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
            <Typography variant="h6" fontWeight={700} color="text.primary">
              {character.name}
            </Typography>
            <Chip
              size="small"
              color="primary"
              variant="outlined"
              label={speciesLabel()}
              sx={{ textTransform: "capitalize" }}
            />
          </Stack>
        }
        subheader={formatUpdatedDistance(character.updatedAt)}
        subheaderTypographyProps={{ sx: { color: "text.secondary" } }}
        sx={{
          background: "linear-gradient(120deg, #f8faff, #eef4ff)",
          color: "text.primary",
          pb: 2,
        }}
      />
      <CardContent>
        <Stack spacing={3}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            {[{
              label: "Homeworld",
              value: homeworldLabel(),
            },
            {
              label: "Height",
              value: formatHeight(character.height),
            },
            {
              label: "Mass",
              value: formatMass(character.mass),
            },
            {
              label: "Birth Year",
              value: character.birth_year,
            }].map((metric) => (
              <Box
                key={metric.label}
                sx={{
                  flex: 1,
                  borderRadius: 1,
                  p: 2,
                  border: "1px solid rgba(15,23,42,0.08)",
                  bgcolor: "white",
                }}
              >
                <DataLabel>{metric.label}</DataLabel>
                <DataValue>{metric.value}</DataValue>
              </Box>
            ))}
          </Stack>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={`Films ${character.films.length}`} sx={{ bgcolor: "rgba(92,108,255,0.1)" }} />
              <Chip label={`Vehicles ${character.vehicles.length}`} sx={{ bgcolor: "rgba(92,108,255,0.1)" }} />
              <Chip label={`Starships ${character.starships.length}`} sx={{ bgcolor: "rgba(92,108,255,0.1)" }} />
          </Stack>
        </Stack>
      </CardContent>
      <CardActions sx={{ justifyContent: "space-between", px: 3 }}>
        <Typography variant="body2" color="text.secondary">
          Tap to see tags, notes, and appearances
        </Typography>
        <Tooltip title={expanded ? "Show less" : "Show more"}>
          <IconButton onClick={onToggleExpand}>
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Tooltip>
      </CardActions>
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Divider />
        <CardContent>
          <Stack spacing={4}>
            <NotesPanel
              characterName={character.name}
              note={note}
              onNoteChange={onNoteChange}
              onAddTag={onAddTag}
              onRemoveTag={onRemoveTag}
              onSave={onSaveNote}
            />

            <Stack spacing={2}>
              <Typography variant="subtitle1" fontWeight={600}>
                Appearances
              </Typography>
              <Stack spacing={2}>
                <Stack>
                  <DataLabel>Films</DataLabel>
                  <List dense>
                    {renderResourceList(
                      filmEntries,
                      "No confirmed film appearances"
                    )}
                  </List>
                </Stack>
                <Stack>
                  <DataLabel>Vehicles</DataLabel>
                  <List dense>
                    {renderResourceList(
                      vehicleEntries,
                      "No vehicles associated"
                    )}
                  </List>
                </Stack>
                <Stack>
                  <DataLabel>Starships</DataLabel>
                  <List dense>
                    {renderResourceList(
                      starshipEntries,
                      "No starships associated"
                    )}
                  </List>
                </Stack>
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Collapse>
    </Card>
  );
};
