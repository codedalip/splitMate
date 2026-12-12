import { v4 as uuidv4 } from 'uuid';
import { dataStore } from '../services/dataStore.js';
import { calculateGroupBalances } from '../services/balanceEngine.js';

const AVATAR_COLORS = [
  '#6366F1', // Indigo
  '#06B6D4', // Cyan
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#3B82F6', // Blue
  '#EF4444', // Red
];

export const createGroup = async (req, res) => {
  try {
    const { name, description, destination, startDate, endDate, currency, members } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Group name is required' });
    }

    const groupId = `grp_${uuidv4().slice(0, 8)}`;
    
    // Parse members
    let formattedMembers = [];
    if (Array.isArray(members) && members.length > 0) {
      formattedMembers = members
        .filter((m) => m && m.name && m.name.trim())
        .map((m, idx) => ({
          id: m.id || `mem_${uuidv4().slice(0, 8)}`,
          name: m.name.trim(),
          avatarColor: m.avatarColor || AVATAR_COLORS[idx % AVATAR_COLORS.length],
          createdAt: new Date().toISOString(),
        }));
    }

    const newGroup = await dataStore.createGroup({
      _id: groupId,
      id: groupId,
      name: name.trim(),
      description: (description || '').trim(),
      destination: (destination || '').trim(),
      startDate: startDate || '',
      endDate: endDate || '',
      currency: currency || 'INR',
      currencySymbol: currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹',
      members: formattedMembers,
    });

    res.status(201).json({ success: true, data: newGroup });
  } catch (err) {
    console.error('Error in createGroup:', err);
    res.status(500).json({ error: err.message || 'Failed to create group' });
  }
};

export const getGroups = async (req, res) => {
  try {
    const groups = await dataStore.getGroups();
    
    // Enrich with count and balance summaries
    const enrichedGroups = await Promise.all(
      groups.map(async (group) => {
        const id = group._id || group.id;
        const expenses = await dataStore.getExpenses(id);
        const settlements = await dataStore.getSettlements(id);
        const { totalAmount, totalExpensesCount } = calculateGroupBalances(
          group.members || [],
          expenses,
          settlements
        );

        return {
          ...group,
          totalAmount,
          totalExpensesCount,
          memberCount: group.members?.length || 0,
        };
      })
    );

    res.json({ success: true, data: enrichedGroups });
  } catch (err) {
    console.error('Error in getGroups:', err);
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
};

export const getGroupById = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await dataStore.getGroupById(id);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const expenses = await dataStore.getExpenses(id);
    const settlements = await dataStore.getSettlements(id);
    const balanceData = calculateGroupBalances(group.members || [], expenses, settlements);

    res.json({
      success: true,
      data: {
        ...group,
        stats: {
          totalAmount: balanceData.totalAmount,
          totalExpensesCount: balanceData.totalExpensesCount,
          averagePerMember: balanceData.averagePerMember,
        },
        balances: balanceData.balances,
      },
    });
  } catch (err) {
    console.error('Error in getGroupById:', err);
    res.status(500).json({ error: 'Failed to fetch group details' });
  }
};

export const updateGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, destination, startDate, endDate, currency, members } = req.body;

    const existing = await dataStore.getGroupById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const updateFields = {};
    if (name) updateFields.name = name.trim();
    if (description !== undefined) updateFields.description = description.trim();
    if (destination !== undefined) updateFields.destination = destination.trim();
    if (startDate !== undefined) updateFields.startDate = startDate;
    if (endDate !== undefined) updateFields.endDate = endDate;
    if (currency) {
      updateFields.currency = currency;
      updateFields.currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
    }
    if (Array.isArray(members)) {
      updateFields.members = members.map((m, idx) => ({
        id: m.id || `mem_${uuidv4().slice(0, 8)}`,
        name: m.name.trim(),
        avatarColor: m.avatarColor || AVATAR_COLORS[idx % AVATAR_COLORS.length],
        createdAt: m.createdAt || new Date().toISOString(),
      }));
    }

    const updated = await dataStore.updateGroup(id, updateFields);
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Error in updateGroup:', err);
    res.status(500).json({ error: 'Failed to update group' });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await dataStore.deleteGroup(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json({ success: true, message: 'Group deleted successfully', data: deleted });
  } catch (err) {
    console.error('Error in deleteGroup:', err);
    res.status(500).json({ error: 'Failed to delete group' });
  }
};

export const addMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, avatarColor } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Member name is required' });
    }

    const group = await dataStore.getGroupById(id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Check if member name exists
    if (group.members.some((m) => m.name.toLowerCase() === name.trim().toLowerCase())) {
      return res.status(400).json({ error: 'A member with this name already exists in the group' });
    }

    const memberId = `mem_${uuidv4().slice(0, 8)}`;
    const newMember = {
      id: memberId,
      name: name.trim(),
      avatarColor: avatarColor || AVATAR_COLORS[group.members.length % AVATAR_COLORS.length],
      createdAt: new Date().toISOString(),
    };

    const updated = await dataStore.addMember(id, newMember);
    res.status(201).json({ success: true, data: updated, member: newMember });
  } catch (err) {
    console.error('Error in addMember:', err);
    res.status(500).json({ error: 'Failed to add member' });
  }
};

export const removeMember = async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const group = await dataStore.getGroupById(id);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Check if member has active expenses
    const expenses = await dataStore.getExpenses(id);
    const hasExpenses = expenses.some(
      (e) => e.paidById === memberId || (e.splits && e.splits.some((s) => s.memberId === memberId))
    );

    if (hasExpenses) {
      return res.status(400).json({
        error: 'Cannot remove member who has recorded expenses or shares. Please reassign or delete their expenses first.',
      });
    }

    const updated = await dataStore.removeMember(id, memberId);
    res.json({ success: true, message: 'Member removed successfully', data: updated });
  } catch (err) {
    console.error('Error in removeMember:', err);
    res.status(500).json({ error: 'Failed to remove member' });
  }
};

export const clearGroupData = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await dataStore.getGroupById(id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    await dataStore.clearGroupData(id);
    res.json({ success: true, message: 'All group expenses and settlements cleared successfully.' });
  } catch (err) {
    console.error('Error in clearGroupData:', err);
    res.status(500).json({ error: 'Failed to clear group data' });
  }
};
