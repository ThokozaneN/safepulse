// src/hooks/use-settings.tsx
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Settings {
  backgroundListening: boolean;
  keyword: string;
  pin: string;
}

interface SettingsContextType {
  settings: Settings;
  setSettings: (settings: Settings) => void;
}

const defaultSettings: Settings = {
  backgroundListening: false,
  keyword: 'help',
  pin: '',
};

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  setSettings: () => {},
});

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettingsState] = useState<Settings>(() => {
    if (typeof window === 'undefined') {
      return defaultSettings;
    }
    try {
      const item = window.localStorage.getItem('safepulse-settings');
      return item ? JSON.parse(item) : defaultSettings;
    } catch (error) {
      console.error(error);
      return defaultSettings;
    }
  });

  const setSettings = (newSettings: Settings) => {
    setSettingsState(newSettings);
    try {
      window.localStorage.setItem('safepulse-settings', JSON.stringify(newSettings));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    // This effect ensures that the state is loaded from localStorage only on the client side.
    try {
      const item = window.localStorage.getItem('safepulse-settings');
      if (item) {
        setSettingsState(JSON.parse(item));
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
