/**
 * Smart Balance Calculation Engine
 * Operates on integer paise (1 INR = 100 paise) to prevent floating point inaccuracies.
 */

export const toPaise = (amount) => {
  if (typeof amount !== 'number') {
    amount = parseFloat(amount) || 0;
  }
  return Math.round(amount * 100);
};

export const toRupees = (paise) => {
  return (paise / 100).toFixed(2);
};

export const toRupeesNumber = (paise) => {
  return parseFloat((paise / 100).toFixed(2));
};

/**
 * Split an amount equally among participants, allocating remainder paise fairly.
 */
export const splitEqually = (totalAmountPaise, participants) => {
  if (!participants || participants.length === 0) {
    throw new Error('At least one participant must be selected.');
  }

  const n = participants.length;
  const baseShare = Math.floor(totalAmountPaise / n);
  const remainder = totalAmountPaise % n;

  return participants.map((p, index) => {
    // Distribute remainder 1 paisa to the first `remainder` participants
    const sharePaise = baseShare + (index < remainder ? 1 : 0);
    return {
      memberId: p.id || p.memberId,
      memberName: p.name || p.memberName,
      amountPaise: sharePaise,
      amount: toRupeesNumber(sharePaise),
      percentage: parseFloat(((sharePaise / totalAmountPaise) * 100).toFixed(2)),
    };
  });
};

/**
 * Validate and format unequal split
 */
export const splitUnequally = (totalAmountPaise, splits) => {
  if (!splits || splits.length === 0) {
    throw new Error('At least one participant must be specified.');
  }

  let totalAllocatedPaise = 0;
  const formattedSplits = splits.map((s) => {
    const amountPaise = toPaise(s.amount);
    totalAllocatedPaise += amountPaise;
    return {
      memberId: s.memberId,
      memberName: s.memberName,
      amountPaise,
      amount: toRupeesNumber(amountPaise),
      percentage: totalAmountPaise > 0 ? parseFloat(((amountPaise / totalAmountPaise) * 100).toFixed(2)) : 0,
    };
  });

  if (totalAllocatedPaise !== totalAmountPaise) {
    const diff = (totalAmountPaise - totalAllocatedPaise) / 100;
    throw new Error(
      `Unequal split amounts (₹${(totalAllocatedPaise / 100).toFixed(2)}) must equal total expense amount (₹${(
        totalAmountPaise / 100
      ).toFixed(2)}). Discrepancy: ₹${Math.abs(diff).toFixed(2)}.`
    );
  }

  return formattedSplits;
};

/**
 * Validate and compute percentage split
 */
export const splitByPercentage = (totalAmountPaise, splits) => {
  if (!splits || splits.length === 0) {
    throw new Error('At least one participant must be specified.');
  }

  const totalPercentage = splits.reduce((acc, s) => acc + (parseFloat(s.percentage) || 0), 0);
  if (Math.abs(totalPercentage - 100) > 0.01) {
    throw new Error(`Total percentage must equal exactly 100%. Current sum: ${totalPercentage.toFixed(2)}%`);
  }

  let allocatedPaise = 0;
  let maxIdx = 0;
  let maxVal = -1;

  const formattedSplits = splits.map((s, index) => {
    const pct = parseFloat(s.percentage) || 0;
    const sharePaise = Math.round((totalAmountPaise * pct) / 100);
    allocatedPaise += sharePaise;
    if (sharePaise > maxVal) {
      maxVal = sharePaise;
      maxIdx = index;
    }
    return {
      memberId: s.memberId,
      memberName: s.memberName,
      amountPaise: sharePaise,
      amount: toRupeesNumber(sharePaise),
      percentage: pct,
    };
  });

  // Adjust rounding differences on the largest share
  const diffPaise = totalAmountPaise - allocatedPaise;
  if (diffPaise !== 0) {
    formattedSplits[maxIdx].amountPaise += diffPaise;
    formattedSplits[maxIdx].amount = toRupeesNumber(formattedSplits[maxIdx].amountPaise);
  }

  return formattedSplits;
};

/**
 * Calculate complete balances for a group:
 * Individual Balance = Total Amount Paid - Total Expense Share + Settlements Paid - Settlements Received
 */
export const calculateGroupBalances = (members, expenses, settlements = []) => {
  const memberMap = {};

  // Initialize ledger for all members
  members.forEach((m) => {
    const id = m.id || m._id;
    memberMap[id] = {
      memberId: id,
      memberName: m.name,
      avatarColor: m.avatarColor || '#6366F1',
      totalPaidPaise: 0,
      totalSharePaise: 0,
      settlementsPaidPaise: 0,
      settlementsReceivedPaise: 0,
      netBalancePaise: 0,
      expensesPaidCount: 0,
      expensesInvolvedCount: 0,
    };
  });

  // Process all expenses
  expenses.forEach((expense) => {
    const expenseAmountPaise = expense.amountPaise || toPaise(expense.amount);
    
    // Add to payer's contribution
    if (memberMap[expense.paidById]) {
      memberMap[expense.paidById].totalPaidPaise += expenseAmountPaise;
      memberMap[expense.paidById].expensesPaidCount += 1;
    }

    // Process each participant's share
    if (Array.isArray(expense.splits)) {
      expense.splits.forEach((split) => {
        const splitPaise = split.amountPaise || toPaise(split.amount);
        if (memberMap[split.memberId]) {
          memberMap[split.memberId].totalSharePaise += splitPaise;
          memberMap[split.memberId].expensesInvolvedCount += 1;
        }
      });
    }
  });

  // Process settlements marked as 'settled'
  settlements.forEach((s) => {
    if (s.status === 'settled') {
      const amountPaise = s.amountPaise || toPaise(s.amount);
      if (memberMap[s.fromMemberId]) {
        memberMap[s.fromMemberId].settlementsPaidPaise += amountPaise;
      }
      if (memberMap[s.toMemberId]) {
        memberMap[s.toMemberId].settlementsReceivedPaise += amountPaise;
      }
    }
  });

  // Compute final net balance for each member
  const balances = Object.values(memberMap).map((m) => {
    // Net balance = (paid - share) + (settled out - settled in)
    const rawBalancePaise = m.totalPaidPaise - m.totalSharePaise;
    const netBalancePaise = rawBalancePaise + m.settlementsPaidPaise - m.settlementsReceivedPaise;

    let status = 'settled';
    if (netBalancePaise > 0) {
      status = 'owes_money'; // Creditor: should receive money
    } else if (netBalancePaise < 0) {
      status = 'needs_to_pay'; // Debtor: needs to pay money
    }

    return {
      memberId: m.memberId,
      memberName: m.memberName,
      avatarColor: m.avatarColor,
      totalPaid: toRupeesNumber(m.totalPaidPaise),
      totalShare: toRupeesNumber(m.totalSharePaise),
      settlementsPaid: toRupeesNumber(m.settlementsPaidPaise),
      settlementsReceived: toRupeesNumber(m.settlementsReceivedPaise),
      netBalance: toRupeesNumber(netBalancePaise),
      netBalancePaise,
      rawBalance: toRupeesNumber(rawBalancePaise),
      status, // 'owes_money' (receive) | 'needs_to_pay' (owes) | 'settled'
      expensesPaidCount: m.expensesPaidCount,
      expensesInvolvedCount: m.expensesInvolvedCount,
    };
  });

  const totalExpensePaise = expenses.reduce(
    (acc, e) => acc + (e.amountPaise || toPaise(e.amount)),
    0
  );

  return {
    balances,
    totalExpensesCount: expenses.length,
    totalAmount: toRupeesNumber(totalExpensePaise),
    totalAmountPaise: totalExpensePaise,
    averagePerMember: members.length > 0 ? toRupeesNumber(Math.round(totalExpensePaise / members.length)) : 0,
  };
};
