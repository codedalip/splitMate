import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { MapPin, Calendar, Users, ArrowRight, Share2, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const GroupCard = ({
  group,
  onOpen,
  onEdit,
  onDelete,
  onShare,
}) => {
  const members = group.members || [];
  const symbol = group.currencySymbol || '₹';

  return (
    <Card hoverEffect className="group relative flex flex-col justify-between overflow-hidden">
      <div>
        {/* Top Badges & Destination */}
        <div className="p-5 pb-3 flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {group.destination && (
              <div className="flex items-center gap-1 text-xs font-semibold text-[#1E6EF3] mb-1 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{group.destination}</span>
              </div>
            )}
            <h3
              onClick={() => onOpen(group._id || group.id)}
              className="text-base font-bold text-white group-hover:text-[#7EBDF7] transition-colors cursor-pointer truncate"
            >
              {group.name}
            </h3>
            {group.description && (
              <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {group.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onShare(group);
              }}
              className="p-1.5 text-slate-400 hover:text-[#1E6EF3] hover:bg-[#1E6EF3]/15 rounded-lg transition-colors"
              title="Copy group share link"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(group);
              }}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
              title="Edit group details"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(group);
              }}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
              title="Delete group"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Member Avatars Stack */}
        <div className="px-5 py-3 border-t border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center -space-x-2">
            {members.slice(0, 4).map((m, idx) => (
              <Avatar
                key={m.id || idx}
                name={m.name}
                color={m.avatarColor}
                size="sm"
                className="ring-2 ring-[#0A0E17]"
              />
            ))}
            {members.length > 4 && (
              <div className="w-8 h-8 rounded-full bg-[#161a23] text-slate-300 ring-2 ring-[#0A0E17] text-[11px] font-bold flex items-center justify-center">
                +{members.length - 4}
              </div>
            )}
          </div>
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-500" />
            {members.length} member{members.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Footer Stats & Open CTA */}
      <div className="p-5 pt-3 bg-[#080808]/60 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
            Total Spent
          </span>
          <span className="text-base font-extrabold text-white">
            {formatCurrency(group.totalAmount || 0, group.currency, symbol)}
          </span>
        </div>

        <Button
          size="xs"
          variant="secondary"
          icon={ArrowRight}
          onClick={() => onOpen(group._id || group.id)}
          className="group-hover:bg-[#1E6EF3] group-hover:text-white transition-all"
        >
          View
        </Button>
      </div>
    </Card>
  );
};
