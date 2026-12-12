import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { toast } from 'sonner';

const AVATAR_COLORS = [
  '#1E6EF3',
  '#3D86F5',
  '#155CBF',
  '#0E3E85',
  '#64748B',
  '#475569',
  '#334155',
  '#1E293B',
];

export const AddMemberModal = ({ isOpen, onClose, onMemberAdded }) => {
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter member name');
      return;
    }

    try {
      setLoading(true);
      await onMemberAdded({
        name: name.trim(),
        avatarColor: selectedColor,
      });
      setName('');
      setSelectedColor(AVATAR_COLORS[0]);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Member"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name Input with Live Avatar Preview */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">
            Name
          </label>
          <div className="flex items-center gap-3">
            <Avatar
              name={name.trim() || 'M'}
              color={selectedColor}
              size="md"
              className="ring-1 ring-white/[0.1]"
            />
            <input
              type="text"
              placeholder="e.g. Vikram, Ananya, Kabir"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 rounded-xl border border-white/[0.1] bg-[#111111] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
              required
              autoFocus
            />
          </div>
        </div>

        {/* Clean Color Swatch Picker */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2.5">
            Badge color
          </label>
          <div className="flex items-center gap-3">
            {AVATAR_COLORS.map((color) => {
              const isSelected = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Select color ${color}`}
                  style={{ backgroundColor: color }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-[#080808]'
                      : 'opacity-80 hover:opacity-100 ring-1 ring-white/[0.12]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Add Member
          </Button>
        </div>
      </form>
    </Modal>
  );
};
