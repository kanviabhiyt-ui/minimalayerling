"use client";

import { Download, RefreshCw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  checkForDesktopUpdate,
  desktopUpdatesAutoCheck,
  getDesktopUpdateStatus,
  installDesktopUpdate,
  isMinimalayerlingDesktop,
  setDesktopUpdatesAutoCheck,
  type DesktopUpdateInfo,
} from "@/lib/desktopUpdate";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/lib/useLanguage";

type CheckState = "idle" | "checking" | "current" | "available" | "installing" | "error";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function DesktopUpdateControl({ version }: { version: string }) {
  useLanguage();
  const [desktop, setDesktop] = useState(false);
  const [open, setOpen] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [automaticChecks, setAutomaticChecks] = useState(true);
  const [installedVersion, setInstalledVersion] = useState(version);
  const [state, setState] = useState<CheckState>("idle");
  const [update, setUpdate] = useState<DesktopUpdateInfo | null>(null);
  const [error, setError] = useState("");

  const check = async (showCurrent = true, knownConfigured = false) => {
    if (!configured && !knownConfigured) return;
    setState("checking");
    setError("");
    try {
      const next = await checkForDesktopUpdate();
      setUpdate(next);
      setState(next ? "available" : showCurrent ? "current" : "idle");
    } catch (caught) {
      setState("error");
      setError(errorMessage(caught));
    }
  };

  useEffect(() => {
    if (!isMinimalayerlingDesktop()) return;
    let cancelled = false;
    setDesktop(true);
    const automatic = desktopUpdatesAutoCheck();
    setAutomaticChecks(automatic);
    void getDesktopUpdateStatus()
      .then((status) => {
        if (cancelled) return;
        setConfigured(status.configured);
        setInstalledVersion(status.currentVersion);
        if (status.configured && automatic) void check(false, true);
      })
      .catch(() => {
        if (!cancelled) setConfigured(false);
      });
    return () => {
      cancelled = true;
    };
    // The desktop runtime and saved preference are read once at launch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeAutomaticChecks = (enabled: boolean) => {
    setAutomaticChecks(enabled);
    setDesktopUpdatesAutoCheck(enabled);
  };

  const install = async () => {
    setState("installing");
    setError("");
    try {
      await installDesktopUpdate();
    } catch (caught) {
      setState("error");
      setError(errorMessage(caught));
    }
  };

  if (!desktop) return null;

  return (
    <>
      <button
        className={`dashboard-legal-desktop-update ${state === "available" ? "available" : ""}`}
        type="button"
        onClick={() => setOpen(true)}
        title={state === "available" && update ? t("desktopUpdate.availableTitle", { version: update.version }) : t("desktopUpdate.check")}
      >
        <RefreshCw size={13} aria-hidden="true" className={state === "checking" ? "spinning" : undefined} />
        <span>{state === "available" && update ? t("desktopUpdate.available", { version: update.version }) : t("desktopUpdate.check")}</span>
      </button>

      {/* The editor footer is a fixed, shallow stacking context. Keep the
          entire update dialog and its backdrop in the viewport instead. */}
      {open ? createPortal(
        <div className="workspace-modal desktop-update-modal" role="dialog" aria-modal="true" aria-labelledby="desktop-update-title">
          <button className="workspace-modal-backdrop" aria-label={t("desktopUpdate.close")} onClick={() => setOpen(false)} />
          <section className="workspace-modal-card desktop-update-card">
            <header className="workspace-modal-header">
              <strong id="desktop-update-title">{t("desktopUpdate.title")}</strong>
              <button type="button" aria-label={t("desktopUpdate.close")} onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </header>
            <div className="desktop-update-body">
              <p>{t("desktopUpdate.installed", { version: installedVersion })}</p>
              <label className="desktop-update-auto-check">
                <input type="checkbox" checked={automaticChecks} onChange={(event) => changeAutomaticChecks(event.currentTarget.checked)} />
                <span>
                  <strong>{t("desktopUpdate.autoCheck")}</strong>
                  <small>{t("desktopUpdate.autoCheckHint")}</small>
                </span>
              </label>

              {!configured ? <p className="desktop-update-note">{t("desktopUpdate.notConfigured")}</p> : null}
              {configured && state === "current" ? <p className="desktop-update-success">{t("desktopUpdate.current")}</p> : null}
              {configured && state === "available" && update ? (
                <div className="desktop-update-available">
                  <strong>{t("desktopUpdate.available", { version: update.version })}</strong>
                  {update.body ? <p>{update.body}</p> : <p>{t("desktopUpdate.ready")}</p>}
                </div>
              ) : null}
              {state === "error" ? <p className="desktop-update-error">{t("desktopUpdate.failed", { message: error })}</p> : null}

              <div className="desktop-update-actions">
                <button type="button" onClick={() => void check()} disabled={!configured || state === "checking" || state === "installing"}>
                  <RefreshCw size={15} className={state === "checking" ? "spinning" : undefined} aria-hidden="true" />
                  {state === "checking" ? t("desktopUpdate.checking") : t("desktopUpdate.check")}
                </button>
                {(state === "available" || state === "installing") && update ? (
                  <button type="button" className="primary" onClick={() => void install()} disabled={state === "installing"}>
                    <Download size={15} aria-hidden="true" />
                    {state === "installing" ? t("desktopUpdate.installing") : t("desktopUpdate.install")}
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
