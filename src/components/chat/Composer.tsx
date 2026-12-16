import Paper from "@mui/material/Paper";
import InputBase from "@mui/material/InputBase";
import IconButton from "@mui/material/IconButton";
import SendRounded from "@mui/icons-material/SendRounded";
import type { RefObject, KeyboardEvent } from "react";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  /** True while a reply is in flight — blocks sending. */
  busy?: boolean;
}

/** Message input. Enter sends; the send button is the primary (terracotta) CTA. */
export default function Composer({ value, onChange, onSend, inputRef, busy = false }: ComposerProps) {
  const canSend = value.trim().length > 0 && !busy;

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) onSend();
    }
  }

  return (
    <Paper
      elevation={0}
      sx={(theme) => ({
        display: "flex",
        alignItems: "center",
        gap: 1,
        p: 0.5,
        pl: 2,
        borderRadius: 999,
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
      })}
    >
      <InputBase
        inputRef={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Start typing"
        inputProps={{ "aria-label": "Message Compass" }}
        sx={{ flex: 1, fontSize: "1rem" }}
      />
      <IconButton
        aria-label="Send message"
        onClick={onSend}
        disabled={!canSend}
        sx={(theme) => ({
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
          "&:hover": { backgroundColor: theme.palette.primary.dark },
          "&.Mui-disabled": {
            backgroundColor: theme.palette.action.disabledBackground,
            color: theme.palette.action.disabled,
          },
        })}
      >
        <SendRounded fontSize="small" />
      </IconButton>
    </Paper>
  );
}
