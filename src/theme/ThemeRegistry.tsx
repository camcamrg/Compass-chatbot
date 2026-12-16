"use client";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "./theme";

/**
 * Client-side provider that applies the MUI theme and CssBaseline to the app.
 * Pair with <AppRouterCacheProvider> in the root layout so emotion styles are
 * flushed correctly during server-side rendering (App Router).
 */
export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      {children}
    </ThemeProvider>
  );
}
