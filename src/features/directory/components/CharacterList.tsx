"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  IconButton,
  Collapse,
  Box,
  Typography,
  Button,
  Chip,
  Stack,
  Paper,
  Skeleton,
} from "@mui/material";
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

interface CharacterListProps {
  characters: DirectoryCharacter[];
  selection: string[];
  expanded: Record<string, boolean>;
  notes: Record<string, CharacterNote>;
  listMembership: Record<string, boolean>;
  onToggleSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onToggleList: (id: string) => void;
  onNoteChange: (id: string, value: string) => void;
  onAddTag: (id: string, tag: string) => void;
  onRemoveTag: (id: string, tag: string) => void;
  onSaveNote: (id: string) => void;
}

export const CharacterList = ({
  characters,
  selection,
  expanded,
  notes,
  listMembership,
  onToggleSelect,
  onToggleExpand,
  onToggleList,
  onNoteChange,
  onAddTag,
  onRemoveTag,
  onSaveNote,
}: CharacterListProps) => {
  return (
    <TableContainer
      component={Paper}
      sx={{
        borderRadius: 1,
        border: "1px solid rgba(15,23,42,0.06)",
        boxShadow: "0 12px 24px rgba(15,23,42,0.05)",
      }}
    >
      <Table>
        <TableHead>
          <TableRow>
            <TableCell padding="checkbox" />
            <TableCell>Name</TableCell>
            <TableCell>Homeworld</TableCell>
            <TableCell>Height</TableCell>
            <TableCell>Mass</TableCell>
            <TableCell>Birth Year</TableCell>
            <TableCell>Films</TableCell>
            <TableCell>Updated</TableCell>
            <TableCell>List</TableCell>
            <TableCell align="right">Details</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {characters.map((character) => (
            <CharacterListRow
              key={character.id}
              character={character}
              selected={selection.includes(character.id)}
              expanded={Boolean(expanded[character.id])}
              note={notes[character.id] ?? { note: "", tags: [] }}
              inList={Boolean(listMembership[character.id])}
              onToggleSelect={() => onToggleSelect(character.id)}
              onToggleExpand={() => onToggleExpand(character.id)}
              onToggleList={() => onToggleList(character.id)}
              onNoteChange={(value) => onNoteChange(character.id, value)}
              onAddTag={(tag) => onAddTag(character.id, tag)}
              onRemoveTag={(tag) => onRemoveTag(character.id, tag)}
              onSaveNote={() => onSaveNote(character.id)}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

interface CharacterListRowProps {
  character: DirectoryCharacter;
  selected: boolean;
  expanded: boolean;
  note: CharacterNote;
  inList: boolean;
  onToggleSelect: () => void;
  onToggleExpand: () => void;
  onToggleList: () => void;
  onNoteChange: (value: string) => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onSaveNote: () => void;
}

const CharacterListRow = ({
  character,
  selected,
  expanded,
  note,
  inList,
  onToggleSelect,
  onToggleExpand,
  onToggleList,
  onNoteChange,
  onAddTag,
  onRemoveTag,
  onSaveNote,
}: CharacterListRowProps) => {
  const homeworldEntry = useAppSelector((state) => selectResourceEntry(state, character.homeworld));
  const homeworldLabel = () => {
    if (!character.homeworld) return "Unknown";
    if (!homeworldEntry || homeworldEntry.status === "loading") return <Skeleton width={80} />;
    if (homeworldEntry.status === "failed") return "Unavailable";
    return (homeworldEntry.data?.name as string) ?? "Unknown";
  };

  return (
    <>
      <TableRow hover>
        <TableCell padding="checkbox">
          <Checkbox checked={selected} onChange={onToggleSelect} />
        </TableCell>
        <TableCell>
          <Stack spacing={0.5}>
            <Typography variant="subtitle2" fontWeight={600}>
              {character.name}
            </Typography>
            <Chip label={`${character.films.length} films`} size="small" />
          </Stack>
        </TableCell>
        <TableCell>{homeworldLabel()}</TableCell>
        <TableCell>{formatHeight(character.height)}</TableCell>
        <TableCell>{formatMass(character.mass)}</TableCell>
        <TableCell>{character.birth_year}</TableCell>
        <TableCell>
          <Stack direction="row" spacing={0.5}>
            <Chip label={`V ${character.vehicles.length}`} size="small" color="primary" variant="outlined" />
            <Chip label={`S ${character.starships.length}`} size="small" color="primary" variant="outlined" />
          </Stack>
        </TableCell>
        <TableCell>{formatUpdatedDistance(character.updatedAt)}</TableCell>
        <TableCell>
          <Button
            size="small"
            variant={inList ? "contained" : "outlined"}
            startIcon={inList ? <CheckIcon /> : <PlaylistAddIcon />}
            onClick={onToggleList}
          >
            {inList ? "Added" : "Add"}
          </Button>
        </TableCell>
        <TableCell align="right">
          <IconButton onClick={onToggleExpand}>
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={10}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ p: 3, bgcolor: "background.default" }}>
              <NotesPanel
                characterName={character.name}
                note={note}
                onNoteChange={onNoteChange}
                onAddTag={onAddTag}
                onRemoveTag={onRemoveTag}
                onSave={onSaveNote}
              />
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};
