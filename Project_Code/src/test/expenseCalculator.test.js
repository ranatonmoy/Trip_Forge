import { describe, expect, it } from 'vitest';
import { calculateExpenseSummary } from '../utils/expenseCalculator';

const MEMBERS = [
  { id: 'u1', name: 'Alice' },
  { id: 'u2', name: 'Bob' },
  { id: 'u3', name: 'Charlie' },
];

describe('calculateExpenseSummary', () => {
  it('returns zero totals and no settlements when there are no expenses', () => {
    const summary = calculateExpenseSummary([], MEMBERS);

    expect(summary.totalSpent).toBe(0);
    expect(summary.settlements).toEqual([]);
    expect(summary.balances).toHaveLength(3);
    summary.balances.forEach((b) => {
      expect(b.paid).toBe(0);
      expect(b.share).toBe(0);
      expect(b.net).toBe(0);
    });
  });

  it('splits expenses equally and simplifies settlements across multiple payers', () => {
    const expenses = [
      { id: 'e1', payerId: 'u1', amount: 300, participantIds: ['u1', 'u2', 'u3'] },
      { id: 'e2', payerId: 'u2', amount: 150, participantIds: ['u1', 'u2', 'u3'] },
    ];

    const summary = calculateExpenseSummary(expenses, MEMBERS);

    expect(summary.totalSpent).toBe(450);
    expect(summary.balances).toEqual([
      { memberId: 'u1', name: 'Alice', paid: 300, share: 150, net: 150, netCents: 15000 },
      { memberId: 'u2', name: 'Bob', paid: 150, share: 150, net: 0, netCents: 0 },
      { memberId: 'u3', name: 'Charlie', paid: 0, share: 150, net: -150, netCents: -15000 },
    ]);
    expect(summary.settlements).toEqual([
      {
        id: 'u3-u1',
        fromId: 'u3',
        fromName: 'Charlie',
        toId: 'u1',
        toName: 'Alice',
        amount: 150,
      },
    ]);
  });

  it('distributes odd cents without losing precision', () => {
    const expenses = [
      { id: 'e1', payerId: 'u1', amount: 10, participantIds: ['u1', 'u2', 'u3'] },
    ];

    const summary = calculateExpenseSummary(expenses, MEMBERS);

    const totalNetCents = summary.balances.reduce((acc, b) => acc + b.netCents, 0);
    expect(totalNetCents).toBe(0);
    expect(summary.totalSpent).toBe(10);
    expect(summary.settlements).toEqual([
      {
        id: 'u2-u1',
        fromId: 'u2',
        fromName: 'Bob',
        toId: 'u1',
        toName: 'Alice',
        amount: 3.33,
      },
      {
        id: 'u3-u1',
        fromId: 'u3',
        fromName: 'Charlie',
        toId: 'u1',
        toName: 'Alice',
        amount: 3.33,
      },
    ]);
  });
});
