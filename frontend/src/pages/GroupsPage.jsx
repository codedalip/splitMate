import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Avatar } from '../components/ui/Avatar';
import {
  Plus,
  Trash2,
  ArrowRight,
  Users,
  Share2,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { toast } from 'sonner';

const AVATAR_COLORS = [
  '#1E6EF3', '#155cbf', '#3D86F5', '#0E3E85', '#334155', '#475569', '#64748B', '#1E293B',
];

export const GroupsPage = ({
  groups = [],
  onCreateGroup,
  onOpenGroup,
  onDeleteGroup,
  onShareGroup,
}) => {
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState(
    localStorage.getItem('splitmate_currency') || 'INR'
  );
  const [members, setMembers] = useState([
    { name: 'You', avatarColor: AVATAR_COLORS[0] },
    { name: '', avatarColor: AVATAR_COLORS[1] },
    { name: '', avatarColor: AVATAR_COLORS[2] },
  ]);
  const [creating, setCreating] = useState(false);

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
    const color = AVATAR_COLORS[members.length % AVATAR_COLORS.length];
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
      toast.error('Please add at least one member');
      return;
    }

    try {
      setCreating(true);
      await onCreateGroup({
        name: name.trim(),
        currency,
        members: validMembers,
      });
      setName('');
      setMembers([
        { name: 'You', avatarColor: AVATAR_COLORS[0] },
        { name: '', avatarColor: AVATAR_COLORS[1] },
        { name: '', avatarColor: AVATAR_COLORS[2] },
      ]);
    } catch (err) {
      toast.error(err.message || 'Failed to create group');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="w-full py-2 sm:py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Direct Inline Create Group Card */}
        <Card className="lg:col-span-6 p-6 sm:p-7">
          <div className="mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Create a Group
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Add friends, split bills, and see who owes whom instantly.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  label="Group Name *"
                  placeholder="e.g. Goa Trip, Flat 402"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
            </div>

            {/* Members */}
            <div className="pt-2 border-t border-white/[0.08]">
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#1E6EF3]" />
                  Members ({members.filter((m) => m.name.trim()).length})
                </label>
                <button
                  type="button"
                  onClick={handleAddMemberSlot}
                  className="text-xs text-[#1E6EF3] hover:text-white font-semibold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Person
                </button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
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
                      placeholder={`Friend ${index + 1} name`}
                      value={member.name}
                      onChange={(e) => handleMemberChange(index, e.target.value)}
                      className="flex-1 rounded-xl border border-white/[0.1] bg-[#111111] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
                    />
                    {members.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMemberSlot(index)}
                        className="p-1.5 text-slate-500 hover:text-white rounded-lg hover:bg-white/[0.08] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={creating}
              className="w-full text-sm font-bold"
            >
              <span>Create Group & Open</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </Card>

        {/* RIGHT: Saved Groups */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              Your Groups ({groups.length})
            </h3>
          </div>

          {groups.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-white/[0.12]">
              <div className="w-12 h-12 rounded-2xl bg-[#1E6EF3]/15 border border-[#1E6EF3]/30 text-[#1E6EF3] flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-white">No groups yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Create your first group on the left to start splitting expenses.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {groups.map((group) => {
                const gId = group._id || group.id;
                const gMembers = group.members || [];
                const symbol = group.currencySymbol || '₹';

                return (
                  <Card
                    key={gId}
                    hoverEffect
                    onClick={() => onOpenGroup(gId)}
                    className="p-4 sm:p-5 flex items-center justify-between gap-4 group"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="text-base font-bold text-white group-hover:text-[#7EBDF7] transition-colors truncate">
                        {group.name}
                      </h4>
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center -space-x-1.5">
                          {gMembers.slice(0, 4).map((m, idx) => (
                            <Avatar
                              key={m.id || idx}
                              name={m.name}
                              color={m.avatarColor}
                              size="xs"
                              className="ring-2 ring-[#080808]"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-slate-400">
                          {gMembers.length} member{gMembers.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span className="text-sm sm:text-base font-extrabold text-[#1E6EF3] block">
                          {formatCurrency(group.totalAmount || 0, group.currency, symbol)}
                        </span>
                        <span className="text-[11px] text-slate-500">Total spent</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onShareGroup(group);
                          }}
                          className="p-1.5 text-slate-400 hover:text-[#1E6EF3] hover:bg-[#1E6EF3]/15 rounded-lg transition-colors"
                          title="Copy share link"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteGroup(group);
                          }}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
                          title="Delete group"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
