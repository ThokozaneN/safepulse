// src/hooks/use-medical-profile.tsx
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface MedicalProfile {
  fullName: string;
  bloodType: string;
  allergies: string;
  medicalConditions: string;
  medications: string;
}

interface MedicalProfileContextType {
  profile: MedicalProfile;
  setProfile: (profile: MedicalProfile) => void;
}

const defaultProfile: MedicalProfile = {
  fullName: '',
  bloodType: '',
  allergies: '',
  medicalConditions: '',
  medications: '',
};

const MedicalProfileContext = createContext<MedicalProfileContextType>({
  profile: defaultProfile,
  setProfile: () => {},
});

export const MedicalProfileProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfileState] = useState<MedicalProfile>(() => {
    if (typeof window === 'undefined') {
      return defaultProfile;
    }
    try {
      const item = window.localStorage.getItem('safepulse-medical-profile');
      return item ? JSON.parse(item) : defaultProfile;
    } catch (error) {
      console.error("Failed to load medical profile from local storage", error);
      return defaultProfile;
    }
  });

  const setProfile = (newProfile: MedicalProfile) => {
    setProfileState(newProfile);
    try {
      window.localStorage.setItem('safepulse-medical-profile', JSON.stringify(newProfile));
    } catch (error) {
      console.error("Failed to save medical profile to local storage", error);
    }
  };
  
  useEffect(() => {
    try {
      const item = window.localStorage.getItem('safepulse-medical-profile');
      if (item) {
        setProfileState(JSON.parse(item));
      }
    } catch (error) {
      console.error(error);
    }
  }, []);


  return (
    <MedicalProfileContext.Provider value={{ profile, setProfile }}>
      {children}
    </MedicalProfileContext.Provider>
  );
};

export const useMedicalProfile = () => {
  const context = useContext(MedicalProfileContext);
  if (context === undefined) {
    throw new Error('useMedicalProfile must be used within a MedicalProfileProvider');
  }
  return context;
};
