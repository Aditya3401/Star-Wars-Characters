"use client";

import { ReactNode } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { directoryTheme } from "@/theme";
import { StoreProvider } from "@/state/StoreProvider";

interface ProvidersProps {
  children: ReactNode;
}

export const Providers = ({ children }: ProvidersProps) => {
  return (
    <StoreProvider>
      <ThemeProvider theme={directoryTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </StoreProvider>
  );
};
