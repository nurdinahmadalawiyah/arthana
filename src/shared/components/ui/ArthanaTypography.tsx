import React from "react";
import { Text, type TextProps } from "react-native";
import { twMerge } from "tailwind-merge";

export const arthanaTypography = {
  pageTitle: "text-[26px] font-extrabold tracking-tight text-foreground",
  metricValue: "text-[26px] font-extrabold tracking-tight text-foreground",
  amount: "text-sm font-semibold tabular-nums text-foreground",
  caption: "text-[12px] text-muted",
  cardTitle: "shrink text-base font-bold text-foreground",
  groupTitle: "px-1 text-[13px] font-bold text-muted",
  fieldSectionTitle: "text-[15px] font-bold text-foreground",
  sectionTitle: "shrink text-[18px] font-bold tracking-tight text-foreground",
  compactSectionTitle: "px-1 text-[12px] font-bold text-muted",
  rowTitle: "text-[15px] font-semibold",
  rowDescription: "text-[12px] leading-4 text-muted",
  overlayTitle: "text-[20px] font-extrabold leading-7 tracking-tight text-foreground",
  dialogDescription: "text-[14px] leading-5 text-muted",
  sheetDescription: "text-[13px] leading-5 text-muted",
} as const;

export function ArthanaLogo({ className = "", ...props }: TextProps) {
  return (
    <Text
      className={twMerge(
        "mb-6 text-[34px] font-extrabold leading-10 tracking-tight text-foreground tablet:text-[38px]",
        className
      )}
      {...props}
    >
      arthana
      <Text className="text-accent">.</Text>
    </Text>
  );
}

export function ArthanaHeadline({ className = "", children, ...props }: TextProps) {
  return (
    <Text
      className={twMerge(
        "mb-5 text-[42px] font-extrabold leading-12 tracking-tight text-foreground tablet:text-[48px] tablet:leading-13.5",
        className
      )}
      {...props}
    >
      {children}
    </Text>
  );
}

export function ArthanaSubtitle({ className = "", children, ...props }: TextProps) {
  return (
    <Text
      className={twMerge(
        "pr-2 text-[16px] font-normal leading-6 text-muted tablet:text-[18px] tablet:leading-7",
        className
      )}
      {...props}
    >
      {children}
    </Text>
  );
}
