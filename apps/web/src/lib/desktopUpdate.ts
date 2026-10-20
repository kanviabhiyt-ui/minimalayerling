export type DesktopUpdateStatus = {
  configured: boolean;
  currentVersion: string;
};

export type DesktopUpdateInfo = {
  version: string;
  currentVersion: string;
  body?: string | null;
  date?: string | null;
};

export const DESKTOP_UPDATE_AUTOCHECK_KEY = "minimalayerling.desktopUpdate.autoCheck";

/** The web build must never try to load Tauri's IPC bindings. */
export function isMinimalayerlingDesktop(): boolean {
  if (typeof window === "undefined") return false;
  const runtime = window as Window & { isTauri?: unknown };
  return runtime.isTauri === true || "__TAURI_INTERNALS__" in window;
}

async function desktopInvoke<T>(command: string): Promise<T> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(command);
}

export async function getDesktopUpdateStatus(): Promise<DesktopUpdateStatus> {
  return desktopInvoke<DesktopUpdateStatus>("desktop_update_status");
}

export async function checkForDesktopUpdate(): Promise<DesktopUpdateInfo | null> {
  return desktopInvoke<DesktopUpdateInfo | null>("check_for_desktop_update");
}

export async function installDesktopUpdate(): Promise<void> {
  await desktopInvoke<void>("install_desktop_update");
}

export function desktopUpdatesAutoCheck(storage: Pick<Storage, "getItem"> | null = typeof window !== "undefined" ? window.localStorage : null): boolean {
  try {
    return storage?.getItem(DESKTOP_UPDATE_AUTOCHECK_KEY) !== "false";
  } catch {
    return true;
  }
}

export function setDesktopUpdatesAutoCheck(enabled: boolean, storage: Pick<Storage, "setItem"> | null = typeof window !== "undefined" ? window.localStorage : null): void {
  try {
    storage?.setItem(DESKTOP_UPDATE_AUTOCHECK_KEY, String(enabled));
  } catch {
    // Storage can be unavailable in a private or locked-down profile.
  }
}
