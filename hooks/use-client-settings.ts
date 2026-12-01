import { useState } from "react";
import { useAuth } from "@/lib/supabase/auth-context";
import { PAID_FEATURES } from "@/lib/features";

interface ClientSettings {
  clientPageTitle: string;
  clientPageLogoUrl: string;
  clientPageAccentColor: string;
  clientPagePin: string;
  clientPageIntro: string;
  clientPageContactUrl: string;
}

interface UseClientSettingsReturn {
  settings: ClientSettings;
  setClientPageTitle: (title: string) => void;
  setClientPageLogoUrl: (url: string) => void;
  setClientPageAccentColor: (color: string) => void;
  setClientPagePin: (pin: string) => void;
  setClientPageIntro: (intro: string) => void;
  setClientPageContactUrl: (url: string) => void;
  loadSettings: (data: { branding?: { clientPageTitle?: string; clientPageLogoUrl?: string; clientPageAccentColor?: string; clientPageIntro?: string; clientPageContactUrl?: string }; hasPin?: boolean }) => void;
}

export function useClientSettings(): UseClientSettingsReturn {
  const { user } = useAuth();
  const [clientPageTitle, setClientPageTitle] = useState("");
  const [clientPageLogoUrl, setClientPageLogoUrl] = useState("");
  const [clientPageAccentColor, setClientPageAccentColor] = useState("#111111");
  const [clientPagePin, setClientPagePin] = useState("");
  const [clientPageIntro, setClientPageIntro] = useState("");
  const [clientPageContactUrl, setClientPageContactUrl] = useState("");

  const saveBrandingSettings = async (overrides?: Partial<ClientSettings>) => {
    if (!user) return;
    try {
      await fetch('/api/user-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branding: {
            clientPageTitle,
            clientPageLogoUrl,
            clientPageAccentColor,
            clientPageIntro,
            clientPageContactUrl,
            ...overrides,
          },
        }),
      });
    } catch (err) {
      console.error('Failed to save branding settings:', err);
    }
  };

  const savePinSetting = async (pin: string) => {
    if (!user) return;
    try {
      await fetch('/api/user-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
    } catch (err) {
      console.error('Failed to save PIN:', err);
    }
  };

  const loadSettings = (data: { branding?: { clientPageTitle?: string; clientPageLogoUrl?: string; clientPageAccentColor?: string; clientPageIntro?: string; clientPageContactUrl?: string }; hasPin?: boolean }) => {
    if (PAID_FEATURES.CUSTOM_BRANDING && data.branding) {
      if (data.branding.clientPageTitle) setClientPageTitle(data.branding.clientPageTitle);
      if (data.branding.clientPageLogoUrl) setClientPageLogoUrl(data.branding.clientPageLogoUrl);
      if (data.branding.clientPageAccentColor) setClientPageAccentColor(data.branding.clientPageAccentColor);
      if (data.branding.clientPageIntro) setClientPageIntro(data.branding.clientPageIntro);
      if (data.branding.clientPageContactUrl) setClientPageContactUrl(data.branding.clientPageContactUrl);
    }
    if (PAID_FEATURES.PASSWORD_PROTECTION && data.hasPin) {
      setClientPagePin("••••"); // placeholder — real PIN not sent back
    }
  };

  return {
    settings: {
      clientPageTitle,
      clientPageLogoUrl,
      clientPageAccentColor,
      clientPagePin,
      clientPageIntro,
      clientPageContactUrl,
    },
    setClientPageTitle: (title: string) => {
      setClientPageTitle(title);
      saveBrandingSettings({ clientPageTitle: title });
    },
    setClientPageLogoUrl: (url: string) => {
      setClientPageLogoUrl(url);
      saveBrandingSettings({ clientPageLogoUrl: url });
    },
    setClientPageAccentColor: (color: string) => {
      setClientPageAccentColor(color);
      saveBrandingSettings({ clientPageAccentColor: color });
    },
    setClientPagePin: (pin: string) => {
      setClientPagePin(pin);
      savePinSetting(pin);
    },
    setClientPageIntro: (intro: string) => {
      setClientPageIntro(intro);
      saveBrandingSettings({ clientPageIntro: intro });
    },
    setClientPageContactUrl: (url: string) => {
      setClientPageContactUrl(url);
      saveBrandingSettings({ clientPageContactUrl: url });
    },
    loadSettings,
  };
}
