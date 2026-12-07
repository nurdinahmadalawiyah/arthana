import React from "react";
import { Text, type TextProps } from "react-native";
import { twMerge } from "tailwind-merge";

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
