import { createTheme } from "@mui/material/styles";

export const directoryTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#5C6CFF",
      light: "#8A96FF",
      dark: "#323FD4",
    },
    secondary: {
      main: "#FFB377",
    },
    background: {
      default: "#F7F8FD",
      paper: "#FFFFFF",
    },
  },
  typography: {
    fontFamily: "var(--font-geist-sans), 'Space Grotesk', 'Segoe UI', system-ui, sans-serif",
    h5: {
      fontWeight: 600,
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 4,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          paddingInline: 18,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          boxShadow: "0 14px 35px rgba(52, 63, 131, 0.08)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 6,
        },
      },
    },
  },
});
