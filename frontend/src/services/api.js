const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_BASE = rawApiUrl ? `${rawApiUrl.replace(/\/+$/, '')}/api` : '/api';

const handleResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP error! status: ${res.status}`);
  }
  return data;
};

export const api = {
  // Groups
  async getGroups() {
    const res = await fetch(`${API_BASE}/groups`);
    return handleResponse(res);
  },

  async getGroupById(id) {
    const res = await fetch(`${API_BASE}/groups/${id}`);
    return handleResponse(res);
  },

  async createGroup(groupData) {
    const res = await fetch(`${API_BASE}/groups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(groupData),
    });
    return handleResponse(res);
  },

  async updateGroup(id, groupData) {
    const res = await fetch(`${API_BASE}/groups/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(groupData),
    });
    return handleResponse(res);
  },

  async deleteGroup(id) {
    const res = await fetch(`${API_BASE}/groups/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  async addMember(groupId, memberData) {
    const res = await fetch(`${API_BASE}/groups/${groupId}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(memberData),
    });
    return handleResponse(res);
  },

  async removeMember(groupId, memberId) {
    const res = await fetch(`${API_BASE}/groups/${groupId}/members/${memberId}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  async clearGroupData(groupId) {
    const res = await fetch(`${API_BASE}/groups/${groupId}/clear`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Expenses
  async getGroupExpenses(groupId, query = {}) {
    const params = new URLSearchParams();
    if (query.search) params.append('search', query.search);
    if (query.category) params.append('category', query.category);
    if (query.memberId) params.append('memberId', query.memberId);
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.sortOrder) params.append('sortOrder', query.sortOrder);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${API_BASE}/groups/${groupId}/expenses${qs}`);
    return handleResponse(res);
  },

  async getAllExpenses() {
    const res = await fetch(`${API_BASE}/expenses`);
    return handleResponse(res);
  },

  async createExpense(groupId, expenseData) {
    const res = await fetch(`${API_BASE}/groups/${groupId}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expenseData),
    });
    return handleResponse(res);
  },

  async updateExpense(expenseId, expenseData) {
    const res = await fetch(`${API_BASE}/expenses/${expenseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expenseData),
    });
    return handleResponse(res);
  },

  async deleteExpense(expenseId) {
    const res = await fetch(`${API_BASE}/expenses/${expenseId}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Settlements & Balances
  async getGroupBalances(groupId) {
    const res = await fetch(`${API_BASE}/groups/${groupId}/balances`);
    return handleResponse(res);
  },

  async getSettlements(groupId) {
    const res = await fetch(`${API_BASE}/groups/${groupId}/settlements`);
    return handleResponse(res);
  },

  async createSettlement(groupId, settlementData) {
    const res = await fetch(`${API_BASE}/groups/${groupId}/settlements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settlementData),
    });
    return handleResponse(res);
  },

  async updateSettlement(settlementId, data) {
    const res = await fetch(`${API_BASE}/settlements/${settlementId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async deleteSettlement(settlementId) {
    const res = await fetch(`${API_BASE}/settlements/${settlementId}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  // Reports
  async getGroupReports(groupId) {
    const res = await fetch(`${API_BASE}/groups/${groupId}/reports`);
    return handleResponse(res);
  },

  // Dashboard
  async getDashboardStats() {
    const res = await fetch(`${API_BASE}/dashboard/stats`);
    return handleResponse(res);
  },
};
