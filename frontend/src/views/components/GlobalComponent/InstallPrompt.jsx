import React, { useState, useEffect, useCallback } from "react";
import { registerSW } from "virtual:pwa-register";
import { X, Download, RefreshCw, Zap } from "lucide-react";

const INSTALLED_KEY = "aura-pwa-installed";
const DISMISSED_AT_KEY = "aura-pwa-install-dismissed-at";
const INSTALL_DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
const PROMPT_DELAY_MS = 3500;

const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch { /* ignore */ }
  },
};

const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches ||
  window.matchMedia?.("(display-mode: fullscreen)").matches ||
  window.navigator.standalone === true;

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installVisible, setInstallVisible] = useState(false);
  const [updateVisible, setUpdateVisible] = useState(false);
  const [updateSW, setUpdateSW] = useState(() => () => {});
  const [reloadAccepted, setReloadAccepted] = useState(false);

  // ---- Service worker registration + update detection (via vite-plugin-pwa) ----
  useEffect(() => {
    let ignore = false;
    const updater = registerSW({
      immediate: true,
      onNeedRefresh: (_updateSW) => {
        if (ignore) return;
        setUpdateSW(() => _updateSW);
        setUpdateVisible(true);
      },
    });
    return () => {
      ignore = true;
    };
  }, []);

  // Reload after a skipped waiting worker becomes active
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onControllerChange = () => {
      if (reloadAccepted) {
        setReloadAccepted(false);
        window.location.reload();
      }
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    return () => navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
  }, [reloadAccepted]);

  // ---- beforeinstallprompt: capture event, schedule popup ----
  useEffect(() => {
    if (isStandalone()) {
      storage.set(INSTALLED_KEY, "true");
      return;
    }

    const onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);

      if (!storage.get(INSTALLED_KEY) && !isStandalone()) {
        const dismissedAt = Number(storage.get(DISMISSED_AT_KEY) || 0);
        if (!dismissedAt || Date.now() - dismissedAt > INSTALL_DISMISS_MS) {
          window.setTimeout(() => {
            setInstallVisible(true);
          }, PROMPT_DELAY_MS);
        }
      }
    };

    const onAppInstalled = () => {
      storage.set(INSTALLED_KEY, "true");
      setInstallVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const dismissInstall = useCallback(() => {
    storage.set(DISMISSED_AT_KEY, String(Date.now()));
    setInstallVisible(false);
  }, []);

  const acceptInstall = useCallback(async () => {
    if (!deferredPrompt) {
      setInstallVisible(false);
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      storage.set(INSTALLED_KEY, "true");
    } else {
      storage.set(DISMISSED_AT_KEY, String(Date.now()));
    }
    setDeferredPrompt(null);
    setInstallVisible(false);
  }, [deferredPrompt]);

  const acceptUpdate = useCallback(() => {
    setUpdateVisible(false);
    setReloadAccepted(true);
    updateSW(true);
    window.setTimeout(() => {
      setReloadAccepted(false);
      window.location.reload();
    }, 2000);
  }, [updateSW]);

  const dismissUpdate = useCallback(() => setUpdateVisible(false), []);

  return (
    <>
      {/* ---- Install App popup (MST-style bottom card) ---- */}
      {installVisible && (
        <div
          className={`fixed z-[9998] inset-x-3 sm:inset-x-auto sm:right-6 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:bottom-6 max-w-sm mx-auto sm:mx-0
            bg-base-100/95 backdrop-blur-2xl border border-base-300 rounded-3xl shadow-2xl p-5
            animate-in fade-in slide-in-from-bottom-5 duration-300`}
          role="dialog"
          aria-labelledby="pwa-install-title"
        >
          <button
            onClick={dismissInstall}
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-base-200 text-base-content/60 hover:text-base-content transition"
            aria-label="Close install prompt"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3">
            <img
              src="/pwa-192x192.png"
              alt=""
              className="w-14 h-14 rounded-2xl object-cover border border-base-300 shadow-lg shrink-0"
            />
            <div className="min-w-0">
              <h2 id="pwa-install-title" className="text-sm font-bold tracking-wide uppercase text-base-content">
                Aura Manga
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-base-content/70">
                Install the Aura Manga app for fast access, offline browsing, and a native mobile experience.
              </p>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={acceptInstall}
              className="flex-1 min-h-11 px-4 py-2.5 rounded-full bg-amber-500 text-zinc-950 text-xs font-bold uppercase tracking-wider hover:bg-amber-400 transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Install App
            </button>
            <button
              onClick={dismissInstall}
              className="flex-1 min-h-11 px-4 py-2.5 rounded-full bg-base-200 text-base-content text-xs font-bold uppercase tracking-wider hover:bg-base-300 transition"
            >
              Maybe Later
            </button>
          </div>
        </div>
      )}

      {/* ---- Update available toast ---- */}
      {updateVisible && (
        <div
          className={`fixed z-[9999] inset-x-3 sm:inset-x-auto sm:right-6 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:bottom-6 max-w-sm mx-auto sm:mx-0
            bg-base-100/95 backdrop-blur-2xl border border-amber-500/40 rounded-3xl shadow-2xl p-5
            animate-in fade-in slide-in-from-bottom-5 duration-300`}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold tracking-wide uppercase text-base-content">Update Available</h2>
              <p className="mt-1 text-xs leading-relaxed text-base-content/70">
                A new version of Aura Manga is ready. Update now to get the latest experience — the page reloads only after you accept.
              </p>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={acceptUpdate}
              className="flex-1 min-h-11 px-4 py-2.5 rounded-full bg-amber-500 text-zinc-950 text-xs font-bold uppercase tracking-wider hover:bg-amber-400 transition flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Update Now
            </button>
            <button
              onClick={dismissUpdate}
              className="flex-1 min-h-11 px-4 py-2.5 rounded-full bg-base-200 text-base-content text-xs font-bold uppercase tracking-wider hover:bg-base-300 transition"
            >
              Later
            </button>
          </div>
        </div>
      )}
    </>
  );
}
