import {
  createContext,
  useContext,
  useImperativeHandle,
  type ComponentPropsWithRef,
  type ComponentRef,
} from "react";
import { ScrollView } from "react-native";
import {
  GestureDetector,
  GestureStateManager,
  ScrollView as GestureScrollView,
  usePanGesture,
} from "react-native-gesture-handler";
import { useAnimatedRef, useScrollOffset, type SharedValue } from "react-native-reanimated";

interface SheetDrag {
  move: (translationY: number) => void;
  release: (dismiss: boolean) => void;
}

export const SheetDragContext = createContext<SheetDrag | null>(null);

export function useSheetPanGesture({ move, release }: SheetDrag, scrollY?: SharedValue<number>) {
  return usePanGesture({
    activeOffsetY: 8,
    failOffsetX: [-16, 16],
    failOffsetY: -8,
    onTouchesDown: (event) => {
      "worklet";
      // A gesture that begins in a scrolled list stays with the list until lift.
      if (scrollY && scrollY.get() > 0) GestureStateManager.fail(event.handlerTag);
    },
    onUpdate: (event) => {
      "worklet";
      move(event.translationY);
    },
    onDeactivate: (event) => {
      "worklet";
      const dismiss = scrollY
        ? event.translationY > 96
        : event.translationY > 56 || event.velocityY > 650;
      release(!event.canceled && dismiss);
    },
  });
}

type ScrollProps = ComponentPropsWithRef<typeof ScrollView>;

function DraggableScrollView({ drag, ref, ...props }: ScrollProps & { drag: SheetDrag }) {
  const scrollRef = useAnimatedRef<ComponentRef<typeof ScrollView>>();
  useImperativeHandle(ref, () => scrollRef.current!, [scrollRef]);
  const scrollY = useScrollOffset(scrollRef);
  const pan = useSheetPanGesture(drag, scrollY);

  return (
    <GestureDetector gesture={pan}>
      <GestureScrollView
        scrollEventThrottle={16}
        {...props}
        ref={scrollRef}
        requireToFail={pan}
        disallowInterruption={false}
      />
    </GestureDetector>
  );
}

export function ArthanaSheetScrollView(props: ScrollProps) {
  const drag = useContext(SheetDragContext);
  return drag ? <DraggableScrollView {...props} drag={drag} /> : <ScrollView {...props} />;
}
