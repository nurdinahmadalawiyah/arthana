import { getGoalDate, type Goal } from "../../domain/goal";

export function createPreviewGoals(today = new Date()): Goal[] {
  const targetDate = (months: number) =>
    getGoalDate(new Date(today.getFullYear(), today.getMonth() + months, 20));
  const contributionDate = (daysAgo: number) =>
    getGoalDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo));

  return [
    {
      id: "emergency",
      name: "",
      icon: "shieldOutline",
      targetAmount: 12_000_000,
      deadline: targetDate(8),
      contributions: [
        {
          id: "emergency-bri",
          amount: 400_000,
          date: contributionDate(0),
          timeLabel: "08:15",
          pocket: { id: "bank-bri", name: "Bank BRI" },
        },
        { id: "emergency-2", amount: 1_100_000, date: contributionDate(7) },
        { id: "emergency-1", amount: 4_500_000, date: contributionDate(26) },
      ],
    },
    {
      id: "holiday",
      name: "",
      icon: "airplane",
      targetAmount: 5_000_000,
      deadline: targetDate(4),
      contributions: [
        {
          id: "holiday-seabank",
          amount: 250_000,
          date: contributionDate(4),
          timeLabel: "12:30",
          pocket: { id: "bank-seabank", name: "SeaBank" },
        },
        { id: "holiday-1", amount: 1_500_000, date: contributionDate(12) },
      ],
    },
    {
      id: "wedding",
      name: "",
      icon: "heart",
      targetAmount: 25_000_000,
      deadline: targetDate(14),
      contributions: [{ id: "wedding-1", amount: 2_000_000, date: contributionDate(18) }],
    },
    {
      id: "laptop",
      name: "",
      icon: "laptop",
      targetAmount: 8_000_000,
      deadline: null,
      contributions: [{ id: "laptop-1", amount: 8_000_000, date: contributionDate(31) }],
    },
  ];
}
