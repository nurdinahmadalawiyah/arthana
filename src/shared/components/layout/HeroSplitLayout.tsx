import React from "react";
import { Text, View } from "react-native";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaHeadline, ArthanaLogo, ArthanaSubtitle } from "@/shared/components/ui";

export interface HeroSplitLayoutProps {
  headline: string;
  subtitle: string;
  illustration?: React.ReactNode;
  /** Optional illustration shown above the headline on mobile screens (`< 768px`). */
  mobileIllustration?: React.ReactNode;
  /** Optional action beside the logo in the mobile hero header. */
  mobileHeaderAction?: React.ReactNode;
  showLogo?: boolean;
  eyebrow?: string;
  extraContent?: React.ReactNode;
  /** Rendered below subtitle in the left column on tablet (e.g. primary CTA & inline link). */
  tabletActions?: React.ReactNode;
  /** Optional header (e.g. AppBarWrapper) pinned at top of the left column on tablet full-bleed mode. */
  tabletHeader?: React.ReactNode;
  /** Stretches the right illustration panel to fill the right half on tablet with tight edge padding. */
  fullBleedIllustration?: boolean;
}

type HeroCopyProps = Pick<
  HeroSplitLayoutProps,
  "headline" | "subtitle" | "eyebrow" | "showLogo" | "extraContent" | "tabletActions"
> & {
  compact?: boolean;
};

function HeroCopy({
  headline,
  subtitle,
  eyebrow,
  showLogo,
  extraContent,
  tabletActions,
  compact = false,
}: HeroCopyProps) {
  return (
    <>
      {eyebrow && (
        <Text
          className={
            compact
              ? "mb-2 text-[12px] font-bold tracking-widest text-accent"
              : "mb-3 text-[12px] font-bold tracking-widest text-accent"
          }
        >
          {eyebrow}
        </Text>
      )}
      {showLogo && !compact && <ArthanaLogo />}
      <ArthanaHeadline className={compact ? "mb-3 text-[34px] leading-10" : undefined}>
        {headline}
      </ArthanaHeadline>
      <ArthanaSubtitle className={compact ? "text-[15px] leading-5.5" : undefined}>
        {subtitle}
      </ArthanaSubtitle>
      {extraContent}
      {tabletActions && <View className="mt-8 w-full max-w-95 gap-3">{tabletActions}</View>}
    </>
  );
}

export function HeroSplitLayout({
  headline,
  subtitle,
  illustration,
  mobileIllustration,
  mobileHeaderAction,
  showLogo = true,
  eyebrow,
  extraContent,
  tabletActions,
  tabletHeader,
  fullBleedIllustration = false,
}: HeroSplitLayoutProps) {
  const { isTabletLayout } = useResponsive();

  if (!isTabletLayout && mobileIllustration) {
    return (
      <View className="flex-1 justify-between pb-4 pt-3">
        <View className={mobileHeaderAction ? "flex-row items-center" : undefined}>
          {showLogo && <ArthanaLogo className="mb-0 text-[28px] leading-9" />}
          {mobileHeaderAction && <View className="ml-auto">{mobileHeaderAction}</View>}
        </View>

        <View className="items-center justify-center">{mobileIllustration}</View>

        <View>
          <HeroCopy
            compact
            headline={headline}
            subtitle={subtitle}
            eyebrow={eyebrow}
            extraContent={extraContent}
          />
        </View>
      </View>
    );
  }

  if (isTabletLayout && fullBleedIllustration) {
    return (
      <View className="flex-1 flex-row items-stretch">
        <View className="w-1/2 px-12">
          {tabletHeader && <View className="w-full">{tabletHeader}</View>}

          <View className="flex-1 items-center justify-center">
            <View className="w-full max-w-110">
              <HeroCopy
                headline={headline}
                subtitle={subtitle}
                eyebrow={eyebrow}
                showLogo={showLogo}
                extraContent={extraContent}
                tabletActions={tabletActions}
              />
            </View>
          </View>
        </View>

        {illustration && <View className="w-1/2 py-4 pr-4">{illustration}</View>}
      </View>
    );
  }

  return (
    <View className="flex-1 justify-center pb-12 tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-12 tablet:pb-0">
      <View className="tablet:max-w-115 tablet:flex-1">
        <HeroCopy
          headline={headline}
          subtitle={subtitle}
          eyebrow={eyebrow}
          showLogo={showLogo}
          extraContent={extraContent}
          tabletActions={isTabletLayout ? tabletActions : undefined}
        />
      </View>

      {isTabletLayout && illustration && (
        <View className="items-center justify-center">{illustration}</View>
      )}
    </View>
  );
}
