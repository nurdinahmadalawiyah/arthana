import React from "react";
import { Pressable, View, type PressableProps } from "react-native";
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
}

function GroupedRow({ children, className = "", ...props }: ArthanaGroupedRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className={`flex-row items-center gap-3.5 px-4 py-4 active:bg-default/40 ${className}`}
      {...props}
    >
      {children}
    </Pressable>
  );
}

function GroupedDivider({ className = "" }: { className?: string }) {
  return <View className={`mx-4 h-px bg-border/50 ${className}`} />;
}

ArthanaGroupedCard.Row = GroupedRow;
ArthanaGroupedCard.Divider = GroupedDivider;
