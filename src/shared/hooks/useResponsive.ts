import { Dimensions, useWindowDimensions } from "react-native";

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const isTabletLayout = isLandscape && width >= 768 && height >= 600;

  return {
    width,
    height,
    isLandscape,
    isTabletLayout,
  };
}

// A keyboard resize must not turn a tablet transaction form into a mobile form.
export function useStableFormColumns() {
  const { width } = useWindowDimensions();
  const screen = Dimensions.get("screen");
  return width >= 768 && Math.min(screen.width, screen.height) >= 600;
}
