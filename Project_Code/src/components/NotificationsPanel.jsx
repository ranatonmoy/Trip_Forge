import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../api/notificationsApi';
import { useLanguage } from '../context/useLanguage';
import { useSocketEvent } from '../realtime/socket';
import { formatTimestamp } from '../utils/dateUtils';
import { filterNotificationsByPrefs } from '../utils/notificationPrefs';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import { BellIcon, CheckIcon, CloseIcon } from './Icons';
import Loader from './Loader';
import './NotificationsPanel.css';

export default function NotificationsPanel({ onClose, onUnreadCountChange }) {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchNotifications() {
      try {
        const data = filterNotificationsByPrefs(await getNotifications());
        if (!active) return;
        setItems(data);
        setError('');
        if (onUnreadCountChange) {
          onUnreadCountChange(data.filter((n) => !n.read).length);
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Unable to load notifications.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchNotifications();
    return () => {
      active = false;
    };
  }, [reloadKey, onUnreadCountChange]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useSocketEvent('notification:new', () => setReloadKey((k) => k + 1));
  useSocketEvent('notification:sync', () => setReloadKey((k) => k + 1));

  function handleRetry() {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }

  async function handleMarkRead(id) {
    try {
      await markNotificationAsRead(id);
      setItems((prev) => {
        const next = prev.map((item) => (item.id === id ? { ...item, read: true } : item));
        const nextUnread = next.filter((n) => !n.read).length;
        if (onUnreadCountChange) onUnreadCountChange(nextUnread);
        window.dispatchEvent(
          new CustomEvent('tripforge:notifications-updated', {
            detail: { unreadCount: nextUnread },
          })
        );
        return next;
      });
    } catch {
      // Keep UI resilient
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsAsRead();
      setItems((prev) => prev.map((item) => ({ ...item, read: true })));
      if (onUnreadCountChange) {
        onUnreadCountChange(0);
      }
      window.dispatchEvent(
        new CustomEvent('tripforge:notifications-updated', {
          detail: { unreadCount: 0 },
        })
      );
    } catch {
      // Keep UI resilient
    }
  }

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div
      className="tf-notif-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="tf-notif-panel" role="dialog" aria-modal="true" aria-label="Notifications">
        <div className="tf-notif-panel__header">
          <div>
            <h2 className="tf-notif-panel__title">
              {t('notifications.panelTitle', 'Notifications')}
            </h2>
            <p className="tf-notif-panel__subtitle">
              {unreadCount > 0
                ? `${unreadCount} ${t('notifications.unread', 'unread')}`
                : items.length > 0
                ? t('notifications.allCaughtUp', 'All caught up')
                : t('notifications.empty', 'No notifications right now')}
            </p>
          </div>
          <div className="inline-actions">
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleMarkAllRead}
              >
                <CheckIcon size={14} />
                {t('notifications.markAllRead', 'Mark all read')}
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={onClose}
              aria-label={t('common.close', 'Close')}
            >
              <CloseIcon size={18} />
            </button>
          </div>
        </div>

        <div className="tf-notif-panel__body">
          {loading ? (
            <Loader label="Loading notifications..." />
          ) : error ? (
            <ErrorState message={error} onRetry={handleRetry} />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<BellIcon size={18} />}
              title="No notifications yet"
              description="Updates on itinerary changes, polls, ideas, and expenses will appear here."
            />
          ) : (
            <ul className="tf-notif-list">
              {items.map((item) => (
                <li
                  key={item.id}
                  className={`tf-notif-item ${item.read ? 'tf-notif-item--read' : 'tf-notif-item--unread'}`}
                >
                  <div className="tf-notif-item__top">
                    <span className="badge">{item.category}</span>
                    {!item.read && (
                      <span className="tf-notif-item__dot" aria-label="Unread" />
                    )}
                  </div>
                  <p className="tf-notif-item__trip">{item.tripName}</p>
                  <p className="tf-notif-item__message">{item.message}</p>
                  <div className="tf-notif-item__footer">
                    <span className="tf-notif-item__time">{formatTimestamp(item.createdAt)}</span>
                    <div className="inline-actions">
                      {!item.read && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleMarkRead(item.id)}
                        >
                          Mark read
                        </button>
                      )}
                      {item.link && (
                        <Link
                          to={item.link}
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            if (!item.read) handleMarkRead(item.id);
                            onClose();
                          }}
                        >
                          Open
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="tf-notif-panel__footer">
          <Link to="/notifications" className="btn btn-secondary btn-sm" onClick={onClose}>
            {t('notifications.viewAll', 'View full notifications page')}
          </Link>
        </div>
      </aside>
    </div>
  );
}
