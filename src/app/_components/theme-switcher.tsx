"use client";

import styles from "./switch.module.css";
import { useEffect, useState } from "react";

type ColorSchemePreference = "system" | "dark" | "light";

import { STORAGE_KEY } from "./theme-script";
const modes: ColorSchemePreference[] = ["system", "dark", "light"];
const MODE_LABEL: Record<ColorSchemePreference, string> = {
  system: "시스템",
  dark: "다크",
  light: "라이트",
};

// 깜빡임 막는 스크립트는 theme-script.ts로 옮겼다(레이아웃 <head>에서 실행: 본문 중간에 있으면 다크 모드 사용자에게 밝은 화면이 먼저 비쳤다)
let updateDOM: () => void;

/**
 * Switch button to quickly toggle user preference.
 */
const Switch = () => {
  const [mode, setMode] = useState<ColorSchemePreference>(
    () =>
      ((typeof localStorage !== "undefined" &&
        localStorage.getItem(STORAGE_KEY)) ??
        "system") as ColorSchemePreference,
  );

  useEffect(() => {
    // store global functions to local variables to avoid any interference
    updateDOM = window.updateDOM;
    /** Sync the tabs */
    addEventListener("storage", (e: StorageEvent): void => {
      e.key === STORAGE_KEY && setMode(e.newValue as ColorSchemePreference);
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
    updateDOM?.();
  }, [mode]);

  /** toggle mode */
  const handleModeSwitch = () => {
    const index = modes.indexOf(mode);
    setMode(modes[(index + 1) % modes.length]);
  };
  return (
    <button
      suppressHydrationWarning
      className={styles.switch}
      onClick={handleModeSwitch}
      aria-label={`테마 전환 (현재: ${MODE_LABEL[mode]})`}
    />
  );
};

/**
 * This component wich applies classes and transitions.
 */
export const ThemeSwitcher = () => {
  return (
    <Switch />
  );
};
