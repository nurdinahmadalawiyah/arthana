import React from "react";
import { View, type PressableProps } from "react-native";
import { ArthanaListRow } from "./ArthanaListRow";
import { ArthanaCard } from "./ArthanaCard";

export interface ArthanaGroupedCardProps {
  children: React.ReactNode;
  className?: string;
}

export function ArthanaGroupedCard({ children, className = "" }: ArthanaGroupedCardProps) {
  return (
    <ArthanaCard className={`w-full overflow-hidden p-0 ${className}`}>
      <ArthanaCard.Body className="p-0">{children}</ArthanaCard.Body>
    </ArthanaCard>
  );
}

export interface ArthanaGroupedRowProps extends Omit<PressableProps, "children"> {
  children: React.ReactNode;
  className?: string;
  pressable?: boolean;
}

function GroupedRow({ children, className = "", ...props }: ArthanaGroupedRowProps) {
  return (
    <ArthanaListRow {...props} className={className}>
      {children}
    </ArthanaListRow>
  );
}

function GroupedDivider({ className = "" }: { className?: string }) {
  return <View className={`mx-4 h-px bg-border/50 ${className}`} />;
}

ArthanaGroupedCard.Row = GroupedRow;
ArthanaGroupedCard.Divider = GroupedDivider;
