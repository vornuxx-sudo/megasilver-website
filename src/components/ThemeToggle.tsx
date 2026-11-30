import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

const KEY = "mega-theme";

/** Day / night switch. Sets data-theme on <html>; the choice is remembered on this device. */
export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.dataset["theme"] === "light"), []);
  const toggle = () => {
    const next = light ? "dark" : "light";
    document.documentElement.dataset["theme"] = next;
    try {
      localStorage.setItem(KEY, next);
    } catch { /* private mode: still switches for this visit */ }
    setLight(!light);
  };
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={light ? "Night mode" : "Day mode"} title={light ? "Night" : "Day"}>
      {light ? <Moon /> : <Sun />}
    </Button>
  );
}
