import { dataStore } from '../services/dataStore.js';
import { calculateGroupBalances, toPaise, toRupeesNumber } from '../services/balanceEngine.js';

export const getGroupReports = async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const group = await dataStore.getGroupById(groupId);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const expenses = await dataStore.getExpenses(groupId);
    const settlements = await dataStore.getSettlements(groupId);
    const balanceData = calculateGroupBalances(group.members || [], expenses, settlements);

    // 1. Spending by Category
    const categoryMap = {};
    expenses.forEach((e) => {
      const cat = e.category || 'Other';
      if (!categoryMap[cat]) {
        categoryMap[cat] = { category: cat, totalAmountPaise: 0, count: 0 };
      }
      categoryMap[cat].totalAmountPaise += e.amountPaise || toPaise(e.amount);
      categoryMap[cat].count += 1;
    });

    const categoryBreakdown = Object.values(categoryMap)
      .map((item) => ({
        category: item.category,
        count: item.count,
        amount: toRupeesNumber(item.totalAmountPaise),
        percentage:
          balanceData.totalAmountPaise > 0
            ? parseFloat(((item.totalAmountPaise / balanceData.totalAmountPaise) * 100).toFixed(1))
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    // 2. Spending by Member (Who paid)
    const memberPaidMap = {};
    const memberShareMap = {};

    group.members.forEach((m) => {
      memberPaidMap[m.id] = { id: m.id, name: m.name, color: m.avatarColor, amountPaise: 0 };
      memberShareMap[m.id] = { id: m.id, name: m.name, color: m.avatarColor, amountPaise: 0 };
    });

    expenses.forEach((e) => {
      if (memberPaidMap[e.paidById]) {
        memberPaidMap[e.paidById].amountPaise += e.amountPaise || toPaise(e.amount);
      }
      if (Array.isArray(e.splits)) {
        e.splits.forEach((s) => {
          if (memberShareMap[s.memberId]) {
            memberShareMap[s.memberId].amountPaise += s.amountPaise || toPaise(s.amount);
          }
        });
      }
    });

    const memberContributions = Object.values(memberPaidMap).map((m) => ({
      memberId: m.id,
      name: m.name,
      avatarColor: m.color,
      paidAmount: toRupeesNumber(m.amountPaise),
      shareAmount: toRupeesNumber(memberShareMap[m.id]?.amountPaise || 0),
    }));

    // 3. Daily Spending Timeline
    const dailyMap = {};
    expenses.forEach((e) => {
      const date = e.date || 'Unknown';
      if (!dailyMap[date]) {
        dailyMap[date] = { date, amountPaise: 0, count: 0 };
      }
      dailyMap[date].amountPaise += e.amountPaise || toPaise(e.amount);
      dailyMap[date].count += 1;
    });

    const dailySpending = Object.values(dailyMap)
      .map((d) => ({
        date: d.date,
        amount: toRupeesNumber(d.amountPaise),
        count: d.count,
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    // 4. Statistics: Highest, Lowest, Average
    let highestExpense = null;
    let lowestExpense = null;

    if (expenses.length > 0) {
      const sortedByAmount = [...expenses].sort((a, b) => (b.amountPaise || 0) - (a.amountPaise || 0));
      highestExpense = sortedByAmount[0];
      lowestExpense = sortedByAmount[sortedByAmount.length - 1];
    }

    res.json({
      success: true,
      data: {
        group: {
          id: group._id || group.id,
          name: group.name,
          destination: group.destination,
          currencySymbol: group.currencySymbol || '₹',
          memberCount: group.members?.length || 0,
        },
        summary: {
          totalSpending: balanceData.totalAmount,
          totalExpensesCount: balanceData.totalExpensesCount,
          averagePerMember: balanceData.averagePerMember,
          highestExpense: highestExpense
            ? {
                id: highestExpense._id || highestExpense.id,
                description: highestExpense.description,
                amount: highestExpense.amount,
                paidByName: highestExpense.paidByName,
                category: highestExpense.category,
                date: highestExpense.date,
              }
            : null,
          lowestExpense: lowestExpense
            ? {
                id: lowestExpense._id || lowestExpense.id,
                description: lowestExpense.description,
                amount: lowestExpense.amount,
                paidByName: lowestExpense.paidByName,
                category: lowestExpense.category,
                date: lowestExpense.date,
              }
            : null,
        },
        categoryBreakdown,
        memberContributions,
        dailySpending,
        balances: balanceData.balances,
      },
    });
  } catch (err) {
    console.error('Error in getGroupReports:', err);
    res.status(500).json({ error: 'Failed to generate report' });
  }
};
