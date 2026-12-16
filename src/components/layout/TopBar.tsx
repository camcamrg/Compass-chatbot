import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ExploreRounded from "@mui/icons-material/ExploreRounded";

/**
 * App header: brand mark + name, and a status pill.
 *
 * NOTE: the status pill is a static placeholder for now — there is no live
 * backend to report health yet. Wire it to real service/health state when the
 * conversation engine lands.
 */
export default function TopBar() {
  return (
    <Box
      component="header"
      sx={(theme) => ({
        height: 64,
        px: { xs: 2, md: 3 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
      })}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box
          sx={(theme) => ({
            width: 36,
            height: 36,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            backgroundColor: theme.palette.text.primary,
            color: theme.palette.background.paper,
          })}
        >
          <ExploreRounded fontSize="small" aria-hidden />
        </Box>
        <Typography variant="h6" component="span" sx={{ fontWeight: 600 }}>
          Compass
        </Typography>
      </Box>

      <Box
        role="status"
        aria-label="Status: connected"
        sx={(theme) => ({
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          px: 1.25,
          py: 0.5,
          borderRadius: 999,
          border: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
        })}
      >
        <Box
          aria-hidden
          sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "success.main" }}
        />
        <Typography variant="caption" color="text.secondary">
          Connected
        </Typography>
      </Box>
    </Box>
  );
}
