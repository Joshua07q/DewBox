import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authstore";

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const LAST_ACTIVITY_KEY = "auth-last-activity";

const IdleSessionTimeout = () => {
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSignedIn || !sessionStorage.getItem("token")) return undefined;

    let timeoutId;
    let lastActivity = Number(sessionStorage.getItem(LAST_ACTIVITY_KEY));
    if (!Number.isFinite(lastActivity) || lastActivity <= 0) {
      lastActivity = Date.now();
      sessionStorage.setItem(LAST_ACTIVITY_KEY, String(lastActivity));
    }

    const endSession = () => {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem(LAST_ACTIVITY_KEY);
      logout();
      navigate("/signin", { replace: true });
    };

    const scheduleTimeout = () => {
      window.clearTimeout(timeoutId);
      const remaining = IDLE_TIMEOUT_MS - (Date.now() - lastActivity);
      if (remaining <= 0) {
        endSession();
        return;
      }
      timeoutId = window.setTimeout(endSession, remaining);
    };

    const recordActivity = () => {
      lastActivity = Date.now();
      sessionStorage.setItem(LAST_ACTIVITY_KEY, String(lastActivity));
      scheduleTimeout();
    };

    const handleStorage = (event) => {
      if (event.key === LAST_ACTIVITY_KEY && event.newValue) {
        const sharedActivity = Number(event.newValue);
        if (Number.isFinite(sharedActivity)) {
          lastActivity = Math.max(lastActivity, sharedActivity);
          scheduleTimeout();
        }
      }
      if (event.key === "token" && !event.newValue) endSession();
    };

    const activityEvents = ["pointerdown", "keydown", "scroll", "touchstart"];
    activityEvents.forEach((eventName) =>
      window.addEventListener(eventName, recordActivity, { passive: true }),
    );
    window.addEventListener("storage", handleStorage);
    scheduleTimeout();

    return () => {
      window.clearTimeout(timeoutId);
      activityEvents.forEach((eventName) =>
        window.removeEventListener(eventName, recordActivity),
      );
      window.removeEventListener("storage", handleStorage);
    };
  }, [isSignedIn, logout, navigate]);

  return null;
};

export default IdleSessionTimeout;
