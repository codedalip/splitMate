import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Plus, Trash2, MapPin, Calendar, Users, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

const DEFAULT_AVATARS = [
  '#1E6EF3', '#155cbf', '#3D86F5', '#0E3E85', '#334155', '#475569', '#64748B', '#1E293B'
];

export const CreateGroupModal = ({ isOpen, onClose, onGroupCreated }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [members, setMembers] = useState([
    { name: 'You (Organizer)', avatarColor: DEFAULT_AVATARS[0] },
    { name: '', avatarColor: DEFAULT_AVATARS[1] },
    { name: '', avatarColor: DEFAULT_AVATARS[2] },
  ]);
  const [loading, setLoading] = useState(false);

  const handleMemberChange = (index, value) => {
    const updated = [...members];
    updated[index].name = value;
    setMembers(updated);
  };

  const handleAddMemberSlot = () => {
    if (members.length >= 15) {
      toast.error('Maximum 15 members per group reached.');
      return;
    }
    const color = DEFAULT_AVATARS[members.length % DEFAULT_AVATARS.length];
    setMembers([...members, { name: '', avatarColor: color }]);
  };

  const handleRemoveMemberSlot = (index) => {
    if (members.length <= 1) {
      toast.error('A group must have at least one member.');
      return;
    }
    setMembers(members.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    const validMembers = members
      .map((m) => ({ ...m, name: m.name.trim() }))
      .filter((m) => m.name.length > 0);

    if (validMembers.length === 0) {
      toast.error('Please add at least one member to the group');
      return;
    }

    try {
      setLoading(true);
      await onGroupCreated({
        name: name.trim(),
        description: description.trim(),
        destination: destination.trim(),
        startDate,
        endDate,
        currency,
        members: validMembers,
      });
      // Reset form
      setName('');
      setDescription('');
      setDestination('');
      setStartDate('');
      setEndDate('');
      setMembers([
        { name: 'You (Organizer)', avatarColor: DEFAULT_AVATARS[0] },
        { name: '', avatarColor: DEFAULT_AVATARS[1] },
        { name: '', avatarColor: DEFAULT_AVATARS[2] },
      ]);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Expense Group"
      subtitle="Track trip expenses, rent, or shared bills with roommates & friends"
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Group Name */}
        <Input
          label="Group Name *"
          placeholder="e.g. Goa Beach Trip 🏖️, Flat 402 Roommates"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        {/* Destination & Currency */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Destination (Optional)"
            icon={MapPin}
            placeholder="e.g. Goa, Manali, Bangalore"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
            >
              <option value="INR">INR (₹) - Indian Rupee</option>
              <option value="USD">USD ($) - US Dollar</option>
              <option value="EUR">EUR (€) - Euro</option>
            </select>
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            type="date"
            label="Start Date (Optional)"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            type="date"
            label="End Date (Optional)"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Description (Optional)
          </label>
          <textarea
            rows="2"
            placeholder="Add notes about your trip or shared apartment expenses..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
          />
        </div>

        {/* Group Members Section */}
        <div className="pt-2 border-t border-white/[0.08]">
          <div className="flex items-center justify-between mb-2.5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#1E6EF3]" />
              Group Members ({members.filter((m) => m.name.trim()).length})
            </label>
            <button
              type="button"
              onClick={handleAddMemberSlot}
              className="text-xs text-[#1E6EF3] hover:text-white font-semibold flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Member
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {members.map((member, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  style={{ backgroundColor: member.avatarColor }}
                  className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 border border-white/10"
                >
                  {member.name ? member.name.charAt(0).toUpperCase() : index + 1}
                </div>
                <input
                  type="text"
                  placeholder={`Member ${index + 1} name (e.g. Dalip, Rahul)`}
                  value={member.name}
                  onChange={(e) => handleMemberChange(index, e.target.value)}
                  className="flex-1 rounded-xl border border-white/[0.1] bg-[#111111] px-3 py-1.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
                />
                {members.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMemberSlot(index)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/[0.08] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Create Group
          </Button>
        </div>
      </form>
    </Modal>
  );
};
