import { act, render, screen, fireEvent } from "@testing-library/react-native";
import "@/core/i18n";
import { ArthanaBottomSheet } from "@/shared/components/ui/ArthanaBottomSheet";
import type { SettingsOptionPickerSheetProps } from "@/features/settings/presentation/components/SettingsOptionPickerSheet";

jest.mock("@/shared/components/ui/ArthanaBottomSheet", () => ({
  ArthanaBottomSheet: jest.fn(({ children, footer }) => (
    <>
      {children}
      {footer}
    </>
  )),
}));

const { SettingsOptionPickerSheet } = jest.requireActual<
  typeof import("@/features/settings/presentation/components/SettingsOptionPickerSheet")
>("@/features/settings/presentation/components/SettingsOptionPickerSheet");

test.each(["language", "theme", "tab-navigation"])(
  "%s picker uses the native scrollable sheet even during an asynchronous confirmation",
  async (title) => {
    const renderSheet = jest.mocked(ArthanaBottomSheet);
    const onSelect = jest.fn().mockResolvedValue(undefined);
    const onOpenChange = jest.fn();
    const onDismiss = jest.fn();
    const props: SettingsOptionPickerSheetProps = {
      isOpen: true,
      onOpenChange,
      onDismiss,
      title,
      options: [
        { id: "one", title: "First" },
        { id: "two", title: "Second" },
      ],
      selectedValue: "one",
      onSelect,
      confirmLabel: "Apply",
    };
    await render(<SettingsOptionPickerSheet {...props} />);
    expect(renderSheet.mock.lastCall?.[0]).toMatchObject({
      scrollable: true,
      androidScrollMode: "native",
    });
    expect(renderSheet.mock.lastCall?.[0].onBeforeDismiss).toBeUndefined();
    await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
    expect(onSelect).toHaveBeenCalledWith("one");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await act(async () => renderSheet.mock.lastCall?.[0].onDismiss?.());
    expect(onDismiss).not.toHaveBeenCalled();
  }
);

test("cancel or failed confirmation allows the language preview to roll back", async () => {
  const onSelect = jest.fn().mockRejectedValue(new Error("storage failure"));
  const onDismiss = jest.fn();
  const onOpenChange = jest.fn();
  await render(
    <SettingsOptionPickerSheet
      isOpen
      onOpenChange={onOpenChange}
      title="Language"
      options={[{ id: "id", title: "Indonesia" }]}
      selectedValue="id"
      onSelect={onSelect}
      onDismiss={onDismiss}
      confirmLabel="Apply"
    />
  );
  await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
  expect(onOpenChange).not.toHaveBeenCalled();
  await act(async () => jest.mocked(ArthanaBottomSheet).mock.lastCall?.[0].onDismiss?.());
  expect(onDismiss).toHaveBeenCalledTimes(1);
});
