/** All monetary amounts are integer paise, never floating point rupees. */
export function equalSplit(amount: number, members: string[]) {
  if (
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    members.length === 0 ||
    new Set(members).size !== members.length
  )
    throw new Error("Invalid split");
  const base = Math.floor(amount / members.length);
  const rem = amount % members.length;
  return members.map((userId, i) => ({
    userId,
    amountPaise: base + (i < rem ? 1 : 0),
  }));
}
export type LedgerExpense = {
  payerId: string;
  amountPaise: number;
  shares: { userId: string; amountPaise: number }[];
};
export type LedgerSettlement = {
  fromId: string;
  toId: string;
  amountPaise: number;
  status: string;
};
export type MemberLedger = {
  spentPaise: number;
  sharePaise: number;
  sentPaise: number;
  receivedPaise: number;
};
export function calculateLedger(
  members: { userId: string }[],
  expenses: LedgerExpense[],
  settlements: LedgerSettlement[],
) {
  const balances = Object.fromEntries(
    members.map((m) => [m.userId, 0]),
  ) as Record<string, number>;
  const memberTotals = Object.fromEntries(
    members.map(({ userId }) => [
      userId,
      { spentPaise: 0, sharePaise: 0, sentPaise: 0, receivedPaise: 0 },
    ]),
  ) as Record<string, MemberLedger>;
  for (const e of expenses) {
    if (
      !(e.payerId in balances) ||
      e.shares.reduce((a, s) => a + s.amountPaise, 0) !== e.amountPaise
    )
      throw new Error("Invalid expense ledger");
    balances[e.payerId] += e.amountPaise;
    memberTotals[e.payerId].spentPaise += e.amountPaise;
    for (const s of e.shares) {
      if (!(s.userId in balances)) throw new Error("Unknown participant");
      balances[s.userId] -= s.amountPaise;
      memberTotals[s.userId].sharePaise += s.amountPaise;
    }
  }
  for (const s of settlements.filter((v) => v.status === "CONFIRMED")) {
    if (!(s.fromId in balances) || !(s.toId in balances))
      throw new Error("Unknown participant");
    balances[s.fromId] += s.amountPaise;
    balances[s.toId] -= s.amountPaise;
    memberTotals[s.fromId].sentPaise += s.amountPaise;
    memberTotals[s.toId].receivedPaise += s.amountPaise;
  }
  const debtors = Object.entries(balances)
    .filter(([, v]) => v < 0)
    .map(([id, v]) => ({ id, left: -v }))
    .sort((a, b) => b.left - a.left);
  const creditors = Object.entries(balances)
    .filter(([, v]) => v > 0)
    .map(([id, v]) => ({ id, left: v }))
    .sort((a, b) => b.left - a.left);
  const transfers: { fromId: string; toId: string; amountPaise: number }[] = [];
  let i = 0,
    j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amountPaise = Math.min(debtors[i].left, creditors[j].left);
    transfers.push({
      fromId: debtors[i].id,
      toId: creditors[j].id,
      amountPaise,
    });
    debtors[i].left -= amountPaise;
    creditors[j].left -= amountPaise;
    if (!debtors[i].left) i++;
    if (!creditors[j].left) j++;
  }
  return {
    balances,
    memberTotals,
    transfers,
    totalSpentPaise: expenses.reduce((sum, e) => sum + e.amountPaise, 0),
  };
}
