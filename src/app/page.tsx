import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import theme from "@/theme/theme";
import { radii } from "@/theme/palette";

// Theme CSS-variable references (plain strings, so this stays a Server
// Component). They resolve per colour scheme, so dark mode switches for free.
const chat = theme.vars!.palette.chat;

/**
 * Design-system showcase (scaffold). This is NOT the real conversational UI
 * (that's epic E4) — it exists to apply and verify the theme: fonts, light/dark
 * colours, chat-bubble shapes, and the "terracotta used sparingly" rule.
 */
export default function Home() {
  return (
    <Container maxWidth="sm">
      <Box
        component="main"
        sx={{
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 3,
          py: 8,
        }}
      >
        <Box>
          <Typography variant="h3" component="h1" gutterBottom>
            Compass
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            A conversational career coach, grounded in U.S. Department of Labor
            O*NET data.
          </Typography>
        </Box>

        {/* Bot bubble */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: `${radii.bubble}px`,
            border: `1px solid ${chat.botBubbleBorder}`,
            backgroundColor: chat.botBubble,
            alignSelf: "flex-start",
            maxWidth: "85%",
          }}
        >
          <Typography variant="body1">
            Hi — I&apos;m Compass. Tell me what you&apos;re curious about and
            I&apos;ll help you explore careers, pay, and the skills to get there.
          </Typography>
        </Paper>

        {/* User bubble */}
        <Box
          sx={{
            p: 2,
            borderRadius: `${radii.bubble}px`,
            backgroundColor: chat.userBubble,
            color: chat.userBubbleText,
            alignSelf: "flex-end",
            maxWidth: "85%",
          }}
        >
          <Typography variant="body1">
            What does a UX researcher actually do?
          </Typography>
        </Box>

        {/* Quick-reply pills — active one uses terracotta (sparingly) */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          <Chip label="Explore this career" color="primary" />
          <Chip label="Careers like this" variant="outlined" />
          <Chip label="Pay & outlook" variant="outlined" />
        </Box>

        {/* Primary CTA (send) + secondary accent */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Button variant="contained" color="primary" size="large">
            Send
          </Button>
          <Button variant="outlined" color="secondary">
            Skills &amp; steps
          </Button>
        </Box>

        <Box component="footer" sx={{ mt: 4 }}>
          <Typography variant="caption" color="text.secondary">
            This application incorporates information from O*NET 31.1 Database by
            the U.S. Department of Labor, Employment and Training Administration
            (USDOL/ETA), used under the{" "}
            <Link
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
            >
              CC BY 4.0
            </Link>{" "}
            license. O*NET® is a trademark of USDOL/ETA.
          </Typography>
        </Box>
      </Box>
    </Container>
  );
}
