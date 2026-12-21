"use client";

import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import TopBar from "@/components/layout/TopBar";
import Sidebar from "@/components/layout/Sidebar";
import StarterOptions from "@/components/home/StarterOptions";
import Composer from "@/components/chat/Composer";
import MessageList, { type ChatMessage } from "@/components/chat/MessageList";
import { radii } from "@/theme/palette";
import type { StarterOption } from "@/components/home/starter-options";

const CONTENT_MAX = 880;

const ERROR_REPLY =
  "Sorry — something went wrong reaching O*NET just now. Please try again.";

function newId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Math.random());
}

/**
 * Home / chat screen. Starter cards seed the composer for people who don't know
 * where to begin; sending posts to /api/chat for a grounded, cited answer. The
 * thread replaces the starter cards once a conversation starts.
 */
export default function HomeScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  function focusInput() {
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function handleChoose(option: StarterOption) {
    setValue(option.prompt);
    focusInput();
  }

  function handleNewChat() {
    setMessages([]);
    setValue("");
    focusInput();
  }

  async function handleSend() {
    const text = value.trim();
    if (text === "" || sending) return;

    setMessages((prev) => [...prev, { id: newId(), role: "user", content: text }]);
    setValue("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "request failed");

      setMessages((prev) => [
        ...prev,
        {
          id: newId(),
          role: "assistant",
          content: data.answer,
          citations: data.citations,
          grounded: data.grounded,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: newId(), role: "assistant", content: ERROR_REPLY, grounded: false },
      ]);
    } finally {
      setSending(false);
      focusInput();
    }
  }

  const hasConversation = messages.length > 0;

  return (
    <Box sx={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      <TopBar />

      <Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
        <Box
          sx={{
            width: 264,
            flexShrink: 0,
            borderRight: 1,
            borderColor: "divider",
            overflowY: "auto",
            display: { xs: "none", md: "block" },
          }}
        >
          <Sidebar onNewChat={handleNewChat} />
        </Box>

        <Box component="main" sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <Box ref={scrollRef} sx={{ flex: 1, overflowY: "auto", px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 } }}>
            <Box sx={{ maxWidth: CONTENT_MAX, mx: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: `${radii.bubble}px`,
                  border: 1,
                  borderColor: "chat.botBubbleBorder",
                  bgcolor: "chat.botBubble",
                  alignSelf: "flex-start",
                  maxWidth: "85%",
                }}
              >
                <Typography variant="body1">
                  Hi! I&apos;m Compass. Tell me what you&apos;re curious about and I&apos;ll
                  help you explore careers, pay, and the skills to help get you there.
                </Typography>
              </Paper>

              {hasConversation ? (
                <MessageList messages={messages} pending={sending} />
              ) : (
                <StarterOptions onChoose={handleChoose} />
              )}
            </Box>
          </Box>

          <Box sx={{ px: { xs: 2, md: 4 }, pt: 1, pb: { xs: 2, md: 3 } }}>
            <Box sx={{ maxWidth: CONTENT_MAX, mx: "auto" }}>
              <Composer
                value={value}
                onChange={setValue}
                onSend={handleSend}
                inputRef={inputRef}
                busy={sending}
              />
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
                trademark of USDOL/ETA. Wage data from the U.S. Bureau of Labor Statistics (OEWS).
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
