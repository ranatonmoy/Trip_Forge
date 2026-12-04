export const NOTIFICATION_PREFS_KEY = 'tripforge_notification_prefs';

export const DEFAULT_NOTIFICATION_PREFS = {
  itinerary: true,
  ideasAndPolls: true,
  expenses: true,
  discussion: true,
};

export function loadNotificationPrefs() {
  try {
    const raw = localStorage.getItem(NOTIFICATION_PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_NOTIFICATION_PREFS, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage access errors
  }
  return { ...DEFAULT_NOTIFICATION_PREFS };
}

export function saveNotificationPrefs(nextPrefs) {
  try {
    localStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(nextPrefs));
  } catch {
    // Ignore storage access errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tripforge:notifications-updated'));
  }
}

export function isNotificationCategoryEnabled(category, prefs = loadNotificationPrefs()) {
  const normalized = String(category || '').trim().toLowerCase();
  if (normalized === 'itinerary') return Boolean(prefs.itinerary);
  if (normalized === 'idea' || normalized === 'poll') return Boolean(prefs.ideasAndPolls);
  if (normalized === 'expense') return Boolean(prefs.expenses);
  if (normalized === 'discussion') return Boolean(prefs.discussion);
  return true;
}

export function filterNotificationsByPrefs(items = [], prefs = loadNotificationPrefs()) {
  return items.filter((item) => isNotificationCategoryEnabled(item.category, prefs));
}
