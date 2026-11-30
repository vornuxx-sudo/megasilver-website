import { useEffect, useState } from "react";

export interface TelegramUserInfo {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
  languageCode?: string;
}

export interface TelegramContextState {
  isTelegram: boolean;
  initData: string;
  user: TelegramUserInfo | null;
  hapticImpact: (style?: "light" | "medium" | "heavy") => void;
  hapticNotification: (type?: "success" | "warning" | "error") => void;
  setBackButton: (visible: boolean, onClick?: () => void) => void;
  setMainButton: (opts: { visible: boolean; text?: string; onClick?: () => void }) => void;
}

export function useTelegram(): TelegramContextState {
  const [isTelegram, setIsTelegram] = useState(false);
  const [initData, setInitData] = useState("");
  const [user, setUser] = useState<TelegramUserInfo | null>(null);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      try {
        const mod = await import("@twa-dev/sdk");
        const WebApp = mod.default;
        if (!mounted || !WebApp) return;

        const hasInitData = Boolean(WebApp.initData && WebApp.initData.length > 0);
        const platform = WebApp.platform;
        const inTma = hasInitData || (platform !== "unknown" && Boolean(platform));

        if (inTma) {
          WebApp.ready();
          WebApp.expand();
          setIsTelegram(true);
          setInitData(WebApp.initData ?? "");

          const u = WebApp.initDataUnsafe?.user;
          if (u) {
            const info: TelegramUserInfo = {
              id: u.id,
              firstName: u.first_name,
            };
            if (u.last_name) info.lastName = u.last_name;
            if (u.username) info.username = u.username;
            if (u.language_code) info.languageCode = u.language_code;
            setUser(info);
          }

          const inset = (WebApp as unknown as { safeAreaInset?: { bottom?: number } }).safeAreaInset;
          if (inset?.bottom) {
            document.documentElement.style.setProperty("--tg-safe-area-bottom", `${inset.bottom}px`);
          }
        }
      } catch {
        // Regular browser fallback
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const hapticImpact = (style: "light" | "medium" | "heavy" = "light") => {
    if (!isTelegram) return;
    void import("@twa-dev/sdk").then((m) => {
      try {
        m.default?.HapticFeedback?.impactOccurred(style);
      } catch {
        // Ignore unsupported platform
      }
    });
  };

  const hapticNotification = (type: "success" | "warning" | "error" = "success") => {
    if (!isTelegram) return;
    void import("@twa-dev/sdk").then((m) => {
      try {
        m.default?.HapticFeedback?.notificationOccurred(type);
      } catch {
        // Ignore unsupported platform
      }
    });
  };

  const setBackButton = (visible: boolean, onClick?: () => void) => {
    if (!isTelegram) return;
    void import("@twa-dev/sdk").then((m) => {
      const bb = m.default?.BackButton;
      if (!bb) return;
      try {
        if (visible && onClick) {
          bb.show();
          bb.onClick(onClick);
        } else {
          bb.hide();
        }
      } catch {
        // Ignore unsupported platform
      }
    });
  };

  const setMainButton = (opts: { visible: boolean; text?: string; onClick?: () => void }) => {
    if (!isTelegram) return;
    void import("@twa-dev/sdk").then((m) => {
      const mb = m.default?.MainButton;
      if (!mb) return;
      try {
        if (opts.visible && opts.text) {
          mb.setText(opts.text);
          mb.show();
          if (opts.onClick) mb.onClick(opts.onClick);
        } else {
          mb.hide();
        }
      } catch {
        // Ignore unsupported platform
      }
    });
  };

  return {
    isTelegram,
    initData,
    user,
    hapticImpact,
    hapticNotification,
    setBackButton,
    setMainButton,
  };
}