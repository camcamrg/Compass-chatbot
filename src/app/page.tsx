import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";

/**
 * PLACEHOLDER landing page — scaffold only.
 * Confirms the Next.js + MUI toolchain renders end to end. The real
 * conversational UI is built later (see docs/product/03-epics-and-features.md,
 * epic E4). The design system (palette, type, layout) is not yet defined.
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
          gap: 2,
          py: 8,
        }}
      >
        <Typography variant="h3" component="h1">
          Compass
        </Typography>
        <Typography variant="h6" component="p" color="text.secondary">
          A conversational career coach, grounded in U.S. Department of Labor
          O*NET data.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Scaffold is running. The conversational experience and design system
          are not built yet.
        </Typography>

        <Box component="footer" sx={{ mt: 6 }}>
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
