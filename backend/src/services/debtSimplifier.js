import { toRupeesNumber } from './balanceEngine.js';

/**
 * Greedy Debt Simplification Algorithm
 * Minimizes the total number of transactions needed to settle all balances.
 * Operates in integer paise.
 */
export const simplifyDebts = (balances) => {
  // Extract debtors (netBalancePaise < 0) and creditors (netBalancePaise > 0)
  const debtors = [];
  const creditors = [];

  balances.forEach((b) => {
    if (b.netBalancePaise < -1) {
      // Allow 1 paisa tolerance for rounding
      debtors.push({
        memberId: b.memberId,
        memberName: b.memberName,
        avatarColor: b.avatarColor,
        amount: Math.abs(b.netBalancePaise),
      });
    } else if (b.netBalancePaise > 1) {
      creditors.push({
        memberId: b.memberId,
        memberName: b.memberName,
        avatarColor: b.avatarColor,
        amount: b.netBalancePaise,
      });
    }
  });

  const suggestions = [];
  let suggestionIndex = 1;

  // Step 1: Look for exact 1-to-1 matches to minimize transactions immediately
  for (let i = 0; i < debtors.length; i++) {
    if (debtors[i].amount <= 0) continue;
    for (let j = 0; j < creditors.length; j++) {
      if (creditors[j].amount <= 0) continue;
      if (debtors[i].amount === creditors[j].amount) {
        const settlePaise = debtors[i].amount;
        suggestions.push({
          id: `sug_${suggestionIndex++}`,
          fromMemberId: debtors[i].memberId,
          fromMemberName: debtors[i].memberName,
          toMemberId: creditors[j].memberId,
          toMemberName: creditors[j].memberName,
          amountPaise: settlePaise,
          amount: toRupeesNumber(settlePaise),
          status: 'pending',
        });
        debtors[i].amount = 0;
        creditors[j].amount = 0;
        break;
      }
    }
  }

  // Filter out resolved
  const activeDebtors = debtors.filter((d) => d.amount > 0);
  const activeCreditors = creditors.filter((c) => c.amount > 0);

  // Step 2: Greedy matching on the remainder
  while (activeDebtors.length > 0 && activeCreditors.length > 0) {
    // Sort descending by amount
    activeDebtors.sort((a, b) => b.amount - a.amount);
    activeCreditors.sort((a, b) => b.amount - a.amount);

    const debtor = activeDebtors[0];
    const creditor = activeCreditors[0];

    const settlePaise = Math.min(debtor.amount, creditor.amount);

    if (settlePaise > 0) {
      suggestions.push({
        id: `sug_${suggestionIndex++}`,
        fromMemberId: debtor.memberId,
        fromMemberName: debtor.memberName,
        toMemberId: creditor.memberId,
        toMemberName: creditor.memberName,
        amountPaise: settlePaise,
        amount: toRupeesNumber(settlePaise),
        status: 'pending',
      });
    }

    debtor.amount -= settlePaise;
    creditor.amount -= settlePaise;

    if (debtor.amount <= 1) {
      activeDebtors.shift();
    }
    if (creditor.amount <= 1) {
      activeCreditors.shift();
    }
  }

  return suggestions;
};
