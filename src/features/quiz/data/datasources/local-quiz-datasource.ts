// Published with the app. Increment the version when questions, mappings or tie-break rules change.
export const LOCAL_QUIZ_CONFIG = {
  version: 1,
  questions: [
    {
      id: "q1",
      optionOrder: ["kakeibo", "rule_50_30_20", "zero_based", "sinking_fund", "fire_mode"],
    },
    {
      id: "q2",
      optionOrder: ["zero_based", "sinking_fund", "fire_mode", "rule_50_30_20", "kakeibo"],
    },
    {
      id: "q3",
      optionOrder: ["sinking_fund", "fire_mode", "rule_50_30_20", "kakeibo", "zero_based"],
    },
    {
      id: "q4",
      optionOrder: ["rule_50_30_20", "kakeibo", "zero_based", "fire_mode", "sinking_fund"],
    },
    {
      id: "q5",
      optionOrder: ["fire_mode", "zero_based", "kakeibo", "sinking_fund", "rule_50_30_20"],
    },
  ],
  tieBreakOrder: ["q3", "q4", "q5", "q1", "q2"],
} as const;
