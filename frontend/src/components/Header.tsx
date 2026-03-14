import { AppBar, Chip, IconButton, Stack, Toolbar, Typography } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import type { AuthUser } from "../types/api";

interface Props {
  user: AuthUser;
  onLogout: () => void;
}

export default function Header({ user, onLogout }: Props) {
  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h6" fontWeight={700}>HFS</Typography>
          <Chip label={user.level} size="small" />
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2">{user.name}</Typography>
          <IconButton color="inherit" onClick={onLogout} aria-label="logout">
            <LogoutIcon />
          </IconButton>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
