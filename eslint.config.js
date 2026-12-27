const expoConfig = require("eslint-config-expo/flat");

const heroUIMessage = "Use an Arthana reusable widget from @/shared/components/ui.";

function restrictUIImports({ allowProvider = false, allowHueSlider = false } = {}) {
  return [
    "error",
    {
      paths: [
        {
          name: "heroui-native",
          allowTypeImports: true,
          ...(allowProvider ? { allowImportNames: ["HeroUINativeProvider"] } : {}),
          message: heroUIMessage,
        },
        ...(allowHueSlider
          ? [
              {
                name: "heroui-native/slider",
                allowTypeImports: true,
                allowImportNames: ["Slider"],
                message: heroUIMessage,
              },
            ]
          : []),
      ],
      patterns: [
        {
          regex: `^heroui-native/(?!(?:hooks|utils${allowHueSlider ? "|slider" : ""})$).+`,
          allowTypeImports: true,
          message: heroUIMessage,
        },
        {
          regex: "(?:^|/)shared/components/ui(?:/.*)?$",
          importNames: ["Button", "Chip", "LinkButton", "BottomSheet", "Dialog"],
          message: "Use the Arthana component or its named slots instead of raw HeroUI exports.",
        },
      ],
    },
  ];
}

module.exports = [
  ...expoConfig,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { arthana: { rules: { architecture: require("./scripts/architecture-rule.cjs") } } },
    rules: { "arthana/architecture": "error" },
  },
  {
    ignores: ["dist/*", ".expo/*", "node_modules/*", "expo-env.d.ts", "uniwind-types.d.ts"],
  },
  {
    files: ["src/features/**/*.{ts,tsx}", "app/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": restrictUIImports() },
  },
  {
    files: ["app/_layout.tsx"],
    rules: { "no-restricted-imports": restrictUIImports({ allowProvider: true }) },
  },
  {
    // The hue picker has a custom gradient track and native slider gesture.
    files: ["src/features/pockets/presentation/components/PocketIconColorPicker.tsx"],
    rules: { "no-restricted-imports": restrictUIImports({ allowHueSlider: true }) },
  },
];
