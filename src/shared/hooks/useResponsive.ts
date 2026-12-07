import { useWindowDimensions } from "react-native";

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
