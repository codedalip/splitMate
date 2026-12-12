import { dataStore } from '../services/dataStore.js';
import { calculateGroupBalances, toPaise, toRupeesNumber } from '../services/balanceEngine.js';

export const getDashboardStats = async (req, res) => {
  try {
    const groups = await dataStore.getGroups();
    const allExpenses = await dataStore.getAllExpenses();

    let totalSpendingPaise = 0;
    const categoryTotals = {};
    const monthlyTotals = {};

    allExpenses.forEach((exp) => {
      const paise = exp.amountPaise || toPaise(exp.amount);
      totalSpendingPaise += paise;

      // Category breakdown
      const cat = exp.category || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + paise;

      // Monthly breakdown (YYYY-MM)
      const monthKey = (exp.date || '').slice(0, 7) || 'Current';
      monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + paise;
    });

    // Format category distribution
    const categoryDistribution = Object.entries(categoryTotals).map(([name, paise]) => ({
      name,
      amount: toRupeesNumber(paise),
      percentage: totalSpendingPaise > 0 ? parseFloat(((paise / totalSpendingPaise) * 100).toFixed(1)) : 0,
    }));

    // Format monthly trend
    const monthlyTrend = Object.entries(monthlyTotals)
      .map(([month, paise]) => ({
        month,
        amount: toRupeesNumber(paise),
      }))
      .sort((a, b) => a.month.localeCompare(b.month));

    // Groups with brief stats
    const enrichedGroups = await Promise.all(
      groups.slice(0, 5).map(async (group) => {
        const id = group._id || group.id;
        const expenses = await dataStore.getExpenses(id);
        const settlements = await dataStore.getSettlements(id);
        const { totalAmount, totalExpensesCount } = calculateGroupBalances(
          group.members || [],
          expenses,
          settlements
        );
        return {
          id,
          name: group.name,
          destination: group.destination,
          memberCount: group.members?.length || 0,
          totalAmount,
          totalExpensesCount,
          currencySymbol: group.currencySymbol || '₹',
          createdAt: group.createdAt,
        };
      })
    );

    // Recent 8 transactions
    const recentTransactions = allExpenses.slice(0, 8).map((e) => ({
      id: e._id || e.id,
      groupId: e.groupId,
      description: e.description,
      amount: e.amount,
      category: e.category,
      paidByName: e.paidByName,
      date: e.date,
      splitType: e.splitType,
      memberCount: e.splits?.length || 0,
    }));

    res.json({
      success: true,
      data: {
        totalGroups: groups.length,
        totalExpenses: allExpenses.length,
        totalSpending: toRupeesNumber(totalSpendingPaise),
        recentGroups: enrichedGroups,
        recentTransactions,
        monthlyTrend,
        categoryDistribution,
      },
    });
  } catch (err) {
    console.error('Error in getDashboardStats:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};
