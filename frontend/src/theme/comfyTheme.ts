import { createTheme } from "@mui/material/styles";

const comfyTheme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#0f766e" },
    secondary: { main: "#0e4c92" },
    background: { default: "#f9f4e7", paper: "#ffffff" },
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: "'Sora', 'Inter', sans-serif",
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid rgba(15, 118, 110, 0.12)",
          boxShadow: "0 10px 30px rgba(9, 40, 64, 0.08)",
        },
      },
    },
  },
});

export default comfyTheme;
