import {
  createTheme,
  virtualColor,
  type DefaultMantineColor,
  type MantineColorsTuple,
} from "@mantine/core";

type AppColor = "success" | "warning" | "error" | DefaultMantineColor;

declare module "@mantine/core" {
  export interface MantineThemeColorsOverride {
    colors: Record<AppColor, MantineColorsTuple>;
  }
}

export const theme = createTheme({
  colors: {
    success: virtualColor({ name: "success", light: "green", dark: "green" }),
    warning: virtualColor({ name: "warning", light: "yellow", dark: "yellow" }),
    error: virtualColor({ name: "error", light: "red", dark: "red" }),
  },
});
