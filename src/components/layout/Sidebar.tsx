import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import AddRounded from "@mui/icons-material/AddRounded";

export interface ChatSummary {
  id: string;
  title: string;
}

interface SidebarProps {
  chats?: ChatSummary[];
  onNewChat?: () => void;
  onSelectChat?: (id: string) => void;
}

/**
 * Left navigation: start a new chat and revisit this session's chats.
 *
 * v1 is login-free with session-only memory (ADR-0003), so there is no
 * cross-visit history — the list reflects the current session only and starts
 * empty. (Persistent history would be a fast-follow needing accounts.)
 */
export default function Sidebar({ chats = [], onNewChat, onSelectChat }: SidebarProps) {
  return (
    <Box
      component="nav"
      aria-label="Chats"
      sx={{ display: "flex", flexDirection: "column", gap: 3, height: "100%", p: 2 }}
    >
      <Button
        variant="outlined"
        color="inherit"
        startIcon={<AddRounded />}
        onClick={onNewChat}
        fullWidth
        sx={(theme) => ({
          justifyContent: "flex-start",
          borderColor: theme.palette.divider,
          color: theme.palette.text.primary,
        })}
      >
        New Chat
      </Button>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1, minHeight: 0 }}>
        <Typography variant="subtitle2" color="text.secondary" component="h2">
          Previous Chats
        </Typography>

        {chats.length === 0 ? (
          <Typography variant="caption" color="text.secondary">
            Your chats from this session will appear here.
          </Typography>
        ) : (
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 0.5 }}>
            {chats.map((c) => (
              <li key={c.id}>
                <Button
                  variant="text"
                  color="inherit"
                  onClick={() => onSelectChat?.(c.id)}
                  fullWidth
                  sx={{
                    justifyContent: "flex-start",
                    textTransform: "none",
                    fontWeight: 400,
                    color: "text.primary",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "block",
                    textAlign: "left",
                  }}
                >
                  {c.title}
                </Button>
              </li>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
