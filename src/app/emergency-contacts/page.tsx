// src/app/emergency-contacts/page.tsx
"use client";

import { useState } from "react";
import PageHeader from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useContacts, type Contact } from "@/hooks/use-contacts";
import { Plus, Trash2, Edit, X, Check, Phone, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

export default function EmergencyContactsPage() {
  const { contacts, addContact, removeContact, updateContact } = useContacts();
  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  const handleAddContact = () => {
    if (newContactName.trim() && newContactPhone.trim()) {
      addContact({ name: newContactName, phone: newContactPhone });
      setNewContactName("");
      setNewContactPhone("");
    }
  };

  const handleUpdateContact = () => {
    if (editingContact && editingContact.name.trim() && editingContact.phone.trim()) {
      updateContact(editingContact);
      setEditingContact(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Emergency Contacts</CardTitle>
              <CardDescription>
                Manage the contacts who will be notified in an emergency.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {contacts.length > 0 ? (
                <ul className="space-y-3">
                  {contacts.map((contact) => (
                    <li
                      key={contact.id}
                      className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-background rounded-full">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{contact.name}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1.5"><Phone className="w-3 h-3" /> {contact.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => setEditingContact(contact)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit Contact</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                               <div className="space-y-2">
                                <Label htmlFor="edit-name">Name</Label>
                                <Input
                                  id="edit-name"
                                  value={editingContact?.name || ''}
                                  onChange={(e) => setEditingContact(c => c ? {...c, name: e.target.value} : null)}
                                />
                               </div>
                               <div className="space-y-2">
                                <Label htmlFor="edit-phone">Phone</Label>
                                <Input
                                  id="edit-phone"
                                  value={editingContact?.phone || ''}
                                  onChange={(e) => setEditingContact(c => c ? {...c, phone: e.target.value} : null)}
                                />
                               </div>
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button variant="outline">Cancel</Button>
                                </DialogClose>
                                <Button onClick={handleUpdateContact}>
                                  <Check className="mr-2 h-4 w-4" />
                                  Save Changes
                                </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => removeContact(contact.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center text-muted-foreground py-6">
                  You haven&apos;t added any emergency contacts yet.
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
             <CardHeader>
                <CardTitle>Add New Contact</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="new-name">Name</Label>
                    <Input
                        id="new-name"
                        value={newContactName}
                        onChange={(e) => setNewContactName(e.target.value)}
                        placeholder="e.g., Jane Doe"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="new-phone">Phone Number</Label>
                    <Input
                        id="new-phone"
                        type="tel"
                        value={newContactPhone}
                        onChange={(e) => setNewContactPhone(e.target.value)}
                        placeholder="e.g., 123-456-7890"
                    />
                </div>
                <Button onClick={handleAddContact} className="w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Contact
                </Button>
             </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
