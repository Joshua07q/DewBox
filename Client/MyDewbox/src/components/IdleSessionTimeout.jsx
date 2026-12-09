import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authstore";

export const IDLE_TIMEOUT_MS = 150 * 1000;
const CHECK_INTERVAL_MS = 1000;
const LAST_ACTIVITY_KEY = "auth-last-activity";
const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "scroll", "touchstart"];

const IdleSessionTimeout = () => {
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!isSignedIn || !sessionStorage.getItem("token")) return undefined;

    let lastActivity = Number(sessionStorage.getItem(LAST_ACTIVITY_KEY));
    if (!Number.isFinite(lastActivity) || lastActivity <= 0) lastActivity = Date.now();

    sessionStorage.setItem(LAST_ACTIVITY_KEY, String(lastActivity));
    // Throttle pointermove/scroll writes to storage
    let lastWrite = Date.now();
    const onActivity = () => {
      const now = Date.now();
      lastActivity = now;
      if (now - lastWrite > 5000) {
        lastWrite = now;
        sessionStorage.setItem(LAST_ACTIVITY_KEY, String(now));
      }
    };

    // Compare timestamps on a short interval instead of one long timer, so a
    // throttled background tab or a sleeping laptop still logs out promptly.
    const check = () => {
      if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem(LAST_ACTIVITY_KEY);
        setExpired(true);
        logout();
      }
    };

    ACTIVITY_EVENTS.forEach((name) =>
      window.addEventListener(name, onActivity, { passive: true, capture: true }),
    );
    document.addEventListener("visibilitychange", check);
    const intervalId = window.setInterval(check, CHECK_INTERVAL_MS);
    check();

    return () => {
      window.clearInterval(intervalId);
      ACTIVITY_EVENTS.forEach((name) =>
        window.removeEventListener(name, onActivity, { capture: true }),
      );
      document.removeEventListener("visibilitychange", check);
    };
  }, [isSignedIn, logout]);

  if (!expired) return null;

  const leave = (path) => {
    setExpired(false);
    navigate(path, { replace: true });
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="idle-title"
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
        <h2 id="idle-title" className="text-xl font-semibold text-gray-900">
          You were logged out due to inactivity
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          For your security, we signed you out after 2 minutes 30 seconds without activity.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => leave("/")}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Log out
          </button>
          <button
            type="button"
            onClick={() => leave("/signin")}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Log back in
          </button>
        </div>
      </div>
    </div>
  );
};

export default IdleSessionTimeout;
