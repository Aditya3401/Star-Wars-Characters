"use client";

import { useState, KeyboardEvent } from "react";
import {
  Stack,
  Typography,
  TextField,
  Chip,
  Button,
  IconButton,
  Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import { CharacterNote } from "@/types/swapi";

interface NotesPanelProps {
  characterName: string;
  note: CharacterNote;
  onNoteChange: (value: string) => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onSave: () => void;
}

export const NotesPanel = ({
  characterName,
  note,
  onNoteChange,
  onAddTag,
  onRemoveTag,
  onSave,
}: NotesPanelProps) => {
  const [tagInput, setTagInput] = useState("");

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    onAddTag(trimmed);
    setTagInput("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddTag();
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle1" fontWeight={600}>
          Notes & Tags
        </Typography>
        {note.savedAt && (
          <Chip color="success" label="Saved" size="small" />
        )}
      </Stack>

      <TextField
        label={`Notes about ${characterName}`}
        multiline
        minRows={3}
        value={note.note}
        onChange={(event) => onNoteChange(event.target.value)}
      />

      <Stack spacing={1}>
        <Typography variant="body2" color="text.secondary">
          Tags
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {note.tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              onDelete={() => onRemoveTag(tag)}
              deleteIcon={<DeleteIcon fontSize="small" />}
              sx={{ mb: 1 }}
            />
          ))}
        </Stack>
        <Stack direction="row" spacing={1}>
          <TextField
            fullWidth
            size="small"
            placeholder="Add tag"
            value={tagInput}
            onChange={(event) => setTagInput(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <Tooltip title="Add tag">
            <span>
              <IconButton color="primary" onClick={handleAddTag} disabled={!tagInput.trim()}>
                <AddIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      <Button
        variant="contained"
        startIcon={<SaveIcon />}
        onClick={onSave}
        disabled={!note.note.trim() && note.tags.length === 0}
      >
        Save notes
      </Button>
    </Stack>
  );
};
