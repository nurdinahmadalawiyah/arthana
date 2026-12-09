import { Tabs } from "heroui-native/tabs";

const TRACK_INSET = 3;

export interface ArthanaTabProps<Value extends string> {
  items: readonly { value: Value; label: string }[];
  value: Value;
  onValueChange: (value: Value) => void;
  accessibilityLabel?: string;
  triggerClassName?: string;
}

export function ArthanaTab<Value extends string>({
  items,
  value,
  onValueChange,
  accessibilityLabel,
  triggerClassName = "min-h-8",
}: ArthanaTabProps<Value>) {
  return (
    <Tabs
      value={value}
      onValueChange={(nextValue) => {
        const item = items.find(({ value }) => value === nextValue);
        if (item) onValueChange(item.value);
      }}
    >
      <Tabs.List
        accessibilityLabel={accessibilityLabel}
        className="w-full items-stretch gap-0.5 rounded-full"
        style={{ padding: TRACK_INSET }}
      >
        <Tabs.Indicator
          className="rounded-full bg-accent shadow-none"
          style={{ top: TRACK_INSET }}
        />
        {items.map((item) => (
          <Tabs.Trigger
            key={item.value}
            value={item.value}
            className={`min-w-0 flex-1 px-0.5 py-1 ${triggerClassName}`}
          >
            <Tabs.Label
              className={`shrink text-center text-sm leading-5 ${item.value === value ? "text-accent-foreground" : ""}`}
            >
              {item.label}
            </Tabs.Label>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs>
  );
}
