import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import { radii } from "@/theme/palette";

export interface Citation {
  onetSocCode: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  grounded?: boolean;
}

function onetUrl(code: string) {
  return `https://www.onetonline.org/link/summary/${encodeURIComponent(code)}`;
}

export default function MessageList({
  messages,
  pending,
}: {
  messages: ChatMessage[];
  pending: boolean;
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {messages.map((m) =>
        m.role === "user" ? (
          <Box
            key={m.id}
            sx={(theme) => ({
              alignSelf: "flex-end",
              maxWidth: "85%",
              p: 2,
              borderRadius: `${radii.bubble}px`,
              backgroundColor: theme.palette.chat.userBubble,
              color: theme.palette.chat.userBubbleText,
            })}
          >
            <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
              {m.content}
            </Typography>
          </Box>
        ) : (
          <Box key={m.id} sx={{ alignSelf: "flex-start", maxWidth: "85%" }}>
            <Paper
              elevation={0}
              sx={(theme) => ({
                p: 2,
                borderRadius: `${radii.bubble}px`,
                border: `1px solid ${theme.palette.chat.botBubbleBorder}`,
                backgroundColor: theme.palette.chat.botBubble,
              })}
            >
              <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
                {m.content}
              </Typography>
            </Paper>
            {m.citations && m.citations.length > 0 && (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mt: 1, pl: 0.5 }}>
                {m.citations.map((c) => (
                  <Chip
                    key={c.onetSocCode}
                    size="small"
                    variant="outlined"
                    color="secondary"
                    clickable
                    component="a"
                    href={onetUrl(c.onetSocCode)}
                    target="_blank"
                    rel="noopener noreferrer"
                    label={`O*NET ${c.onetSocCode} · ${c.title}`}
                  />
                ))}
              </Box>
            )}
          </Box>
        ),
      )}

      {pending && (
        <Paper
          elevation={0}
          sx={(theme) => ({
            alignSelf: "flex-start",
            p: 2,
            borderRadius: `${radii.bubble}px`,
            border: `1px solid ${theme.palette.chat.botBubbleBorder}`,
            backgroundColor: theme.palette.chat.botBubble,
          })}
        >
          <Typography variant="body2" color="text.secondary">
            Thinking…
          </Typography>
        </Paper>
      )}
    </Box>
  );
}
