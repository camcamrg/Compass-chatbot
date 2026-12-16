import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Typography from "@mui/material/Typography";
import { STARTER_OPTIONS, type StarterOption } from "./starter-options";

interface StarterOptionsProps {
  /** Called with the chosen option so the caller can seed the composer. */
  onChoose: (option: StarterOption) => void;
}

/** Entry-point cards for people who aren't sure where to begin. */
export default function StarterOptions({ onChoose }: StarterOptionsProps) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
        gap: 2,
      }}
    >
      {STARTER_OPTIONS.map(({ id, label, hint, Icon, ...rest }) => (
        <Card key={id} variant="outlined" sx={{ borderRadius: 3 }}>
          <CardActionArea
            aria-label={label}
            onClick={() => onChoose({ id, label, hint, Icon, ...rest })}
            sx={{ p: 2, display: "flex", alignItems: "center", gap: 2, justifyContent: "flex-start" }}
          >
            <Box
              aria-hidden
              sx={(theme) => ({
                flexShrink: 0,
                width: 44,
                height: 44,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                backgroundColor: theme.palette.action.hover,
                color: theme.palette.text.primary,
              })}
            >
              <Icon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                {label}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {hint}
              </Typography>
            </Box>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}
