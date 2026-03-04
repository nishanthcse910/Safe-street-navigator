
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Navigation from '@/components/Navigation';
import { Phone, Plus, Trash2 } from 'lucide-react';

interface Contact {
  id: number;
  name: string;
  number: string;
  type: 'emergency' | 'personal';
}

const Emergency = () => {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<Contact[]>([
    { id: 1, name: 'Emergency Services', number: '911', type: 'emergency' },
    { id: 2, name: 'Police', number: '911', type: 'emergency' },
    { id: 3, name: 'Ambulance', number: '911', type: 'emergency' },
    { id: 4, name: 'Women\'s Helpline', number: '1-800-799-7233', type: 'emergency' }
  ]);
  
  const [newContact, setNewContact] = useState({ name: '', number: '' });
  const [isAdding, setIsAdding] = useState(false);

  const handleCall = (contact: Contact) => {
    // In a real app, this would initiate a phone call
    window.open(`tel:${contact.number}`);
    toast({
      title: `Calling ${contact.name}`,
      description: `Dialing ${contact.number}...`
    });
  };

  const addContact = () => {
    if (!newContact.name || !newContact.number) {
      toast({
        title: "Missing information",
        description: "Please enter both name and number.",
        variant: "destructive"
      });
      return;
    }

    const contact: Contact = {
      id: Date.now(),
      name: newContact.name,
      number: newContact.number,
      type: 'personal'
    };

    setContacts(prev => [...prev, contact]);
    setNewContact({ name: '', number: '' });
    setIsAdding(false);
    
    toast({
      title: "Contact added",
      description: `${contact.name} has been added to your emergency contacts.`
    });
  };

  const removeContact = (id: number) => {
    setContacts(prev => prev.filter(contact => contact.id !== id));
    toast({
      title: "Contact removed",
      description: "Emergency contact has been removed."
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto animate-fade-in">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center flex items-center justify-center space-x-2">
              <Phone className="w-6 h-6" />
              <span>Emergency Contacts</span>
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300">
              Quick access to help when you need it most
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Emergency Banner */}
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <div>
                  <h3 className="font-semibold text-red-800 dark:text-red-200">
                    In Case of Emergency
                  </h3>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    If you're in immediate danger, call emergency services immediately.
                  </p>
                </div>
              </div>
            </div>

            {/* Emergency Contacts */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Emergency Services</h3>
              
              {contacts.filter(c => c.type === 'emergency').map((contact) => (
                <div key={contact.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{contact.name}</h4>
                      <p className="text-gray-600 dark:text-gray-300">{contact.number}</p>
                    </div>
                    <Button
                      onClick={() => handleCall(contact)}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Call
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Personal Contacts */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">Personal Emergency Contacts</h3>
                <Button
                  onClick={() => setIsAdding(!isAdding)}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Contact
                </Button>
              </div>

              {/* Add Contact Form */}
              {isAdding && (
                <Card className="bg-blue-50 dark:bg-blue-900/20">
                  <CardContent className="p-4 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        placeholder="Contact name"
                        value={newContact.name}
                        onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="number">Phone Number</Label>
                      <Input
                        id="number"
                        placeholder="Phone number"
                        type="tel"
                        value={newContact.number}
                        onChange={(e) => setNewContact(prev => ({ ...prev, number: e.target.value }))}
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button onClick={addContact} className="flex-1">
                        Add Contact
                      </Button>
                      <Button
                        onClick={() => {
                          setIsAdding(false);
                          setNewContact({ name: '', number: '' });
                        }}
                        variant="outline"
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Personal Contacts List */}
              {contacts.filter(c => c.type === 'personal').map((contact) => (
                <div key={contact.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{contact.name}</h4>
                      <p className="text-gray-600 dark:text-gray-300">{contact.number}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleCall(contact)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Phone className="w-4 h-4 mr-2" />
                        Call
                      </Button>
                      <Button
                        onClick={() => removeContact(contact.id)}
                        variant="outline"
                        size="sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              {contacts.filter(c => c.type === 'personal').length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Phone className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No personal emergency contacts added yet.</p>
                  <p className="text-sm">Add trusted contacts for quick access in emergencies.</p>
                </div>
              )}
            </div>

            {/* Safety Tips */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                💡 Emergency Tips
              </h4>
              <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                <li>• Keep your phone charged and accessible</li>
                <li>• Share your location with trusted contacts</li>
                <li>• Know your location or nearby landmarks</li>
                <li>• Stay calm and speak clearly when calling for help</li>
                <li>• Update your emergency contacts regularly</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Emergency;
