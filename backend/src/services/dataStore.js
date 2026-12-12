import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getIsMongoConnected } from '../config/db.js';
import { Group } from '../models/Group.js';
import { Expense } from '../models/Expense.js';
import { Settlement } from '../models/Settlement.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '../../data/db.json');

// Ensure data folder and db.json exist
const ensureJsonDb = () => {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(
      DB_FILE,
      JSON.stringify({ groups: [], expenses: [], settlements: [] }, null, 2)
    );
  }
};

const readJsonDb = () => {
  ensureJsonDb();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw || '{"groups":[],"expenses":[],"settlements":[]}');
  } catch (err) {
    console.error('Error reading JSON DB, reinitializing:', err);
    return { groups: [], expenses: [], settlements: [] };
  }
};

const writeJsonDb = (data) => {
  ensureJsonDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

export const dataStore = {
  // GROUPS
  async getGroups() {
    if (getIsMongoConnected()) {
      return await Group.find().sort({ createdAt: -1 }).lean();
    }
    const db = readJsonDb();
    return [...db.groups].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getGroupById(id) {
    if (getIsMongoConnected()) {
      return await Group.findById(id).lean();
    }
    const db = readJsonDb();
    return db.groups.find((g) => g._id === id || g.id === id) || null;
  },

  async createGroup(data) {
    const now = new Date().toISOString();
    const groupDoc = {
      ...data,
      _id: data._id || data.id,
      createdAt: now,
      updatedAt: now,
    };
    if (getIsMongoConnected()) {
      return await Group.create(groupDoc);
    }
    const db = readJsonDb();
    db.groups.push(groupDoc);
    writeJsonDb(db);
    return groupDoc;
  },

  async updateGroup(id, updateData) {
    const now = new Date().toISOString();
    if (getIsMongoConnected()) {
      return await Group.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: now },
        { new: true }
      ).lean();
    }
    const db = readJsonDb();
    const idx = db.groups.findIndex((g) => g._id === id || g.id === id);
    if (idx === -1) return null;
    db.groups[idx] = {
      ...db.groups[idx],
      ...updateData,
      updatedAt: now,
    };
    writeJsonDb(db);
    return db.groups[idx];
  },

  async deleteGroup(id) {
    if (getIsMongoConnected()) {
      await Expense.deleteMany({ groupId: id });
      await Settlement.deleteMany({ groupId: id });
      return await Group.findByIdAndDelete(id).lean();
    }
    const db = readJsonDb();
    const group = db.groups.find((g) => g._id === id || g.id === id);
    if (!group) return null;
    db.groups = db.groups.filter((g) => g._id !== id && g.id !== id);
    db.expenses = db.expenses.filter((e) => e.groupId !== id);
    db.settlements = db.settlements.filter((s) => s.groupId !== id);
    writeJsonDb(db);
    return group;
  },

  async addMember(groupId, member) {
    const now = new Date().toISOString();
    const newMember = {
      ...member,
      createdAt: now,
    };
    if (getIsMongoConnected()) {
      return await Group.findByIdAndUpdate(
        groupId,
        { $push: { members: newMember }, updatedAt: now },
        { new: true }
      ).lean();
    }
    const db = readJsonDb();
    const group = db.groups.find((g) => g._id === groupId || g.id === groupId);
    if (!group) return null;
    group.members.push(newMember);
    group.updatedAt = now;
    writeJsonDb(db);
    return group;
  },

  async removeMember(groupId, memberId) {
    const now = new Date().toISOString();
    if (getIsMongoConnected()) {
      return await Group.findByIdAndUpdate(
        groupId,
        { $pull: { members: { id: memberId } }, updatedAt: now },
        { new: true }
      ).lean();
    }
    const db = readJsonDb();
    const group = db.groups.find((g) => g._id === groupId || g.id === groupId);
    if (!group) return null;
    group.members = group.members.filter((m) => m.id !== memberId);
    group.updatedAt = now;
    writeJsonDb(db);
    return group;
  },

  // EXPENSES
  async getExpenses(groupId, query = {}) {
    if (getIsMongoConnected()) {
      const filter = { groupId };
      if (query.category) filter.category = query.category;
      if (query.memberId) {
        filter.$or = [
          { paidById: query.memberId },
          { 'splits.memberId': query.memberId },
        ];
      }
      return await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();
    }
    const db = readJsonDb();
    let result = db.expenses.filter((e) => e.groupId === groupId);

    if (query.category) {
      result = result.filter((e) => e.category === query.category);
    }
    if (query.memberId) {
      result = result.filter(
        (e) =>
          e.paidById === query.memberId ||
          (e.splits && e.splits.some((s) => s.memberId === query.memberId))
      );
    }
    return result.sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  async getAllExpenses() {
    if (getIsMongoConnected()) {
      return await Expense.find().sort({ date: -1, createdAt: -1 }).lean();
    }
    const db = readJsonDb();
    return [...db.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  async getExpenseById(id) {
    if (getIsMongoConnected()) {
      return await Expense.findById(id).lean();
    }
    const db = readJsonDb();
    return db.expenses.find((e) => e._id === id || e.id === id) || null;
  },

  async createExpense(data) {
    const now = new Date().toISOString();
    const expenseDoc = {
      ...data,
      _id: data._id || data.id,
      createdAt: now,
      updatedAt: now,
    };
    if (getIsMongoConnected()) {
      return await Expense.create(expenseDoc);
    }
    const db = readJsonDb();
    db.expenses.push(expenseDoc);
    writeJsonDb(db);
    return expenseDoc;
  },

  async updateExpense(id, updateData) {
    const now = new Date().toISOString();
    if (getIsMongoConnected()) {
      return await Expense.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: now },
        { new: true }
      ).lean();
    }
    const db = readJsonDb();
    const idx = db.expenses.findIndex((e) => e._id === id || e.id === id);
    if (idx === -1) return null;
    db.expenses[idx] = {
      ...db.expenses[idx],
      ...updateData,
      updatedAt: now,
    };
    writeJsonDb(db);
    return db.expenses[idx];
  },

  async deleteExpense(id) {
    if (getIsMongoConnected()) {
      return await Expense.findByIdAndDelete(id).lean();
    }
    const db = readJsonDb();
    const exp = db.expenses.find((e) => e._id === id || e.id === id);
    if (!exp) return null;
    db.expenses = db.expenses.filter((e) => e._id !== id && e.id !== id);
    writeJsonDb(db);
    return exp;
  },

  // SETTLEMENTS
  async getSettlements(groupId) {
    if (getIsMongoConnected()) {
      return await Settlement.find({ groupId }).sort({ createdAt: -1 }).lean();
    }
    const db = readJsonDb();
    return db.settlements
      .filter((s) => s.groupId === groupId)
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
  },

  async createSettlement(data) {
    const now = new Date().toISOString();
    const settlementDoc = {
      ...data,
      _id: data._id || data.id,
      createdAt: now,
      settledAt: data.status === 'settled' ? now : null,
    };
    if (getIsMongoConnected()) {
      return await Settlement.create(settlementDoc);
    }
    const db = readJsonDb();
    db.settlements.push(settlementDoc);
    writeJsonDb(db);
    return settlementDoc;
  },

  async updateSettlement(id, updateData) {
    if (getIsMongoConnected()) {
      return await Settlement.findByIdAndUpdate(id, updateData, { new: true }).lean();
    }
    const db = readJsonDb();
    const idx = db.settlements.findIndex((s) => s._id === id || s.id === id);
    if (idx === -1) return null;
    db.settlements[idx] = {
      ...db.settlements[idx],
      ...updateData,
    };
    writeJsonDb(db);
    return db.settlements[idx];
  },

  async deleteSettlement(id) {
    if (getIsMongoConnected()) {
      return await Settlement.findByIdAndDelete(id).lean();
    }
    const db = readJsonDb();
    const s = db.settlements.find((item) => item._id === id || item.id === id);
    if (!s) return null;
    db.settlements = db.settlements.filter((item) => item._id !== id && item.id !== id);
    writeJsonDb(db);
    return s;
  },

  // CLEAR DATA
  async clearGroupData(groupId) {
    if (getIsMongoConnected()) {
      await Expense.deleteMany({ groupId });
      await Settlement.deleteMany({ groupId });
      return true;
    }
    const db = readJsonDb();
    db.expenses = db.expenses.filter((e) => e.groupId !== groupId);
    db.settlements = db.settlements.filter((s) => s.groupId !== groupId);
    writeJsonDb(db);
    return true;
  },

  // RESET / SEED
  async seedAll(data) {
    if (getIsMongoConnected()) {
      await Group.deleteMany({});
      await Expense.deleteMany({});
      await Settlement.deleteMany({});
      if (data.groups?.length) await Group.insertMany(data.groups);
      if (data.expenses?.length) await Expense.insertMany(data.expenses);
      if (data.settlements?.length) await Settlement.insertMany(data.settlements);
      return true;
    }
    writeJsonDb(data);
    return true;
  },
};
