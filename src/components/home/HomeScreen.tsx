"use client";

import { useRef, useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import Snackbar from "@mui/material/Snackbar";
import TopBar from "@/components/layout/TopBar";
import Sidebar from "@/components/layout/Sidebar";
import StarterOptions from "@/components/home/StarterOptions";
import Composer from "@/components/chat/Composer";
import { radii } from "@/theme/palette";
import type { StarterOption } from "@/components/home/starter-options";

const CONTENT_MAX = 880;

/**
 * Home / entry screen. Gives first-time users clear starting points so they
 * don't have to know what to ask. Choosing an option seeds the composer; it
 * never sends on its own. Sending is not wired to O*NET yet (the conversation
 * engine is the next build), so send shows an honest notice for now.
 */
export default function HomeScreen() {
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function seed(text: string) {
    setValue(text);
    // focus after the value is applied
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function handleChoose(option: StarterOption) {
    seed(option.prompt);
  }

  function handleSend() {
    if (value.trim().length === 0) return;
    setNotice(true);
  }

  function handleNewChat() {
    setValue("");
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <Box sx={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      <TopBar />

      <Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
        <Box
          sx={(theme) => ({
            width: 264,
            flexShrink: 0,
            borderRight: `1px solid ${theme.palette.divider}`,
            overflowY: "auto",
            display: { xs: "none", md: "block" },
          })}
        >
          <Sidebar onNewChat={handleNewChat} />
        </Box>

        <Box component="main" sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <Box sx={{ flex: 1, overflowY: "auto", px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 } }}>
            <Box sx={{ maxWidth: CONTENT_MAX, mx: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
              <Paper
                elevation={0}
                sx={(theme) => ({
                  p: 2.5,
                  borderRadius: `${radii.bubble}px`,
                  border: `1px solid ${theme.palette.chat.botBubbleBorder}`,
                  backgroundColor: theme.palette.chat.botBubble,
                })}
              >
                <Typography variant="body1">
                  Hi! I&apos;m Compass. Tell me what you&apos;re curious about and I&apos;ll
                  help you explore careers, pay, and the skills to help get you there.
                </Typography>
              </Paper>

              <StarterOptions onChoose={handleChoose} />
            </Box>
          </Box>

          <Box sx={{ px: { xs: 2, md: 4 }, pt: 1, pb: { xs: 2, md: 3 } }}>
            <Box sx={{ maxWidth: CONTENT_MAX, mx: "auto" }}>
              <Composer value={value} onChange={setValue} onSend={handleSend} inputRef={inputRef} />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mt: 1.5, textAlign: "center" }}
              >
                Grounded in{" "}
                <Link href="https://www.onetonline.org/" target="_blank" rel="noopener noreferrer">
                  O*NET
                </Link>{" "}
                data by the U.S. Department of Labor (USDOL/ETA), used under CC BY 4.0. O*NET® is a
                trademark of USDOL/ETA.
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={notice}
        autoHideDuration={4000}
        onClose={() => setNotice(false)}
        message="Compass isn't connected to O*NET yet — answers are the next build."
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </Box>
  );
}
