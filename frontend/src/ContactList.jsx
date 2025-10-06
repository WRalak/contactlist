import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ContactList = ({ onLogout }) => {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await axios.get('/contacts');
      setContacts(res.data);
    } catch (err) {
      if (err.response.status === 401) onLogout();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('/contacts', form);
    setForm({ name: '', email: '', phone: '' });
    fetchContacts();
  };

  const updateContact = async (id, updates) => {
    await axios.put(`/contacts/${id}`, updates);
    fetchContacts();
  };

  const deleteContact = async (id) => {
    await axios.delete(`/contacts/${id}`);
    fetchContacts();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h2 className="text-2xl font-bold">Contacts</h2>
        <button onClick={onLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
      </div>
      <form onSubmit={handleSubmit} className="mb-6 bg-white p-4 rounded shadow">
        <input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Name" className="p-2 border mr-2" required />
        <input value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="Email" className="p-2 border mr-2" required />
        <input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} placeholder="Phone" className="p-2 border mr-2" />
        <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded">Add</button>
      </form>
      <ul className="bg-white rounded shadow">
        {contacts.map(c => (
          <li key={c.id} className="p-4 border-b flex justify-between">
            <span>{c.name} - {c.email} {c.phone}</span>
            <div>
              <button onClick={() => updateContact(c.id, { name: prompt('New name', c.name) ? {name: prompt()} : {} })} className="bg-yellow-500 text-white px-2 py-1 mr-2 rounded">Edit</button>
              <button onClick={() => deleteContact(c.id)} className="bg-red-500 text-white px-2 py-1 rounded">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ContactList;