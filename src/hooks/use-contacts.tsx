// src/hooks/use-contacts.tsx
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';


export interface Contact {
  id: string;
  name: string;
  phone: string;
}

interface ContactsContextType {
  contacts: Contact[];
  addContact: (contact: Omit<Contact, 'id'>) => void;
  removeContact: (id: string) => void;
  updateContact: (contact: Contact) => void;
}

const ContactsContext = createContext<ContactsContextType | undefined>(undefined);

export const ContactsProvider = ({ children }: { children: ReactNode }) => {
  const [contacts, setContacts] = useState<Contact[]>([]);

   useEffect(() => {
    try {
      const item = window.localStorage.getItem('safepulse-contacts');
      if (item) {
        setContacts(JSON.parse(item));
      }
    } catch (error) {
      console.error("Failed to load contacts from local storage", error);
      setContacts([]);
    }
  }, []);

  const saveContacts = (updatedContacts: Contact[]) => {
    try {
      window.localStorage.setItem('safepulse-contacts', JSON.stringify(updatedContacts));
      setContacts(updatedContacts);
    } catch (error) {
      console.error("Failed to save contacts to local storage", error);
    }
  };

  const addContact = (contact: Omit<Contact, 'id'>) => {
    const newContact = { ...contact, id: uuidv4() };
    const updatedContacts = [...contacts, newContact];
    saveContacts(updatedContacts);
  };

  const removeContact = (id: string) => {
    const updatedContacts = contacts.filter(contact => contact.id !== id);
    saveContacts(updatedContacts);
  };

  const updateContact = (updatedContact: Contact) => {
    const updatedContacts = contacts.map(contact =>
      contact.id === updatedContact.id ? updatedContact : contact
    );
    saveContacts(updatedContacts);
  };

  return (
    <ContactsContext.Provider value={{ contacts, addContact, removeContact, updateContact }}>
      {children}
    </ContactsContext.Provider>
  );
};

export const useContacts = () => {
  const context = useContext(ContactsContext);
  if (context === undefined) {
    throw new Error('useContacts must be used within a ContactsProvider');
  }
  return context;
};
