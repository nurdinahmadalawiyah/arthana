import type { ComponentProps } from "react";
import { Card } from "heroui-native/card";
import { Surface } from "heroui-native/surface";
import { twMerge } from "tailwind-merge";

const panelClassName = "rounded-3xl border border-border bg-surface";

export type ArthanaCardProps = ComponentProps<typeof Card>;
export type ArthanaSurfaceProps = ComponentProps<typeof Surface>;

export function ArthanaCard({ variant = "default", className, ...props }: ArthanaCardProps) {
  return <Card variant={variant} className={twMerge(panelClassName, className)} {...props} />;
}

ArthanaCard.Body = Card.Body;
ArthanaCard.Title = Card.Title;
ArthanaCard.Description = Card.Description;

export function ArthanaSurface({ className, ...props }: ArthanaSurfaceProps) {
  return <Surface className={twMerge(panelClassName, className)} {...props} />;
}
