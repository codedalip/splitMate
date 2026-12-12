import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Plus, Trash2, MapPin, Users } from 'lucide-react';
import { toast } from 'sonner';

const DEFAULT_AVATARS = [
  '#1E6EF3', '#155cbf', '#3D86F5', '#0E3E85', '#334155', '#475569', '#64748B', '#1E293B'
];

export const EditGroupModal = ({ isOpen, onClose, group, onGroupUpdated }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (group) {
      setName(group.name || '');
      setDescription(group.description || '');
      setDestination(group.destination || '');
      setStartDate(group.startDate || '');
      setEndDate(group.endDate || '');
      setMembers(group.members ? [...group.members] : []);
    }
  }, [group]);

  const handleMemberNameChange = (index, val) => {
    const updated = [...members];
    updated[index].name = val;
    setMembers(updated);
  };

  const handleAddMemberSlot = () => {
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
      toast.error('Group name is required');
      return;
    }

    const validMembers = members
      .map((m) => ({ ...m, name: m.name.trim() }))
      .filter((m) => m.name.length > 0);

    if (validMembers.length === 0) {
      toast.error('Please keep at least one member');
      return;
    }

    try {
      setLoading(true);
      await onGroupUpdated(group._id || group.id, {
        name: name.trim(),
        description: description.trim(),
        destination: destination.trim(),
        startDate,
        endDate,
        members: validMembers,
      });
      toast.success('Group updated successfully!');
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to update group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Group Details"
      subtitle="Update name, destination, trip dates or member list"
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Group Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Destination"
            icon={MapPin}
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Currency
            </label>
            <input
              type="text"
              disabled
              value={`${group?.currency || 'INR'} (${group?.currencySymbol || '₹'})`}
              className="w-full rounded-xl border border-white/[0.08] bg-[#161a23] px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            type="date"
            label="Start Date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            type="date"
            label="End Date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Description
          </label>
          <textarea
            rows="2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
          />
        </div>

        {/* Member Management */}
        <div className="pt-2 border-t border-white/[0.08]">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#1E6EF3]" />
              Members ({members.length})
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

          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
            {members.map((member, index) => (
              <div key={member.id || index} className="flex items-center gap-2">
                <div
                  style={{ backgroundColor: member.avatarColor || '#1E6EF3' }}
                  className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 border border-white/10"
                >
                  {member.name ? member.name.charAt(0).toUpperCase() : index + 1}
                </div>
                <input
                  type="text"
                  value={member.name}
                  onChange={(e) => handleMemberNameChange(index, e.target.value)}
                  className="flex-1 rounded-xl border border-white/[0.1] bg-[#111111] px-3 py-1.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveMemberSlot(index)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/[0.08]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
