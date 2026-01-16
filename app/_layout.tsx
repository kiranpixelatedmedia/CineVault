import { ThemeProvider } from "@/context/ThemeContext";
import { WatchlistProvider } from "@/context/WatchlistContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <WatchlistProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </WatchlistProvider>
    </ThemeProvider>
  );
}
