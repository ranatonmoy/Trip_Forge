import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { API_BASE_URL, AUTH_TOKEN_KEY } from '../api/client';

let socket = null;
const listeners = new Map();

function getSocketUrl() {
  const base = String(API_BASE_URL || 'http://localhost:5000/api').trim();
  return base.replace(/\/api\/?$/, '') || 'http://localhost:5000';
}

function getToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function dispatchLocalEvent(eventName, payload) {
  const set = listeners.get(eventName);
  if (!set) return;
  for (const fn of set) {
    try {
      fn(payload);
    } catch {
      // Isolate listener errors
    }
  }
}

const KNOWN_EVENTS = [
  'notification:new',
  'notification:sync',
  'trip:updated',
  'trips:updated',
];

export function connectSocket() {
  const token = getToken();
  if (!token) return null;

  if (socket) {
    if (!socket.connected) {
      socket.auth = { token };
      socket.connect();
    }
    return socket;
  }

  socket = io(getSocketUrl(), {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
  });

  for (const eventName of KNOWN_EVENTS) {
    socket.on(eventName, (payload) => dispatchLocalEvent(eventName, payload));
  }

  return socket;
}

export function disconnectSocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
}

export function joinTripRoom(tripId) {
  if (!tripId) return;
  const s = socket || connectSocket();
  if (s) s.emit('trip:join', tripId);
}

export function leaveTripRoom(tripId) {
  if (!tripId || !socket) return;
  socket.emit('trip:leave', tripId);
}

export function subscribeSocketEvent(eventName, handler) {
  if (!listeners.has(eventName)) {
    listeners.set(eventName, new Set());
  }
  const set = listeners.get(eventName);
  set.add(handler);
  return () => {
    set.delete(handler);
    if (set.size === 0) listeners.delete(eventName);
  };
}

export function useSocketEvent(eventName, handler) {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!eventName) return undefined;
    return subscribeSocketEvent(eventName, (payload) => {
      handlerRef.current?.(payload);
    });
  }, [eventName]);
}

export function useTripRealtime(tripId, modules, onUpdate) {
  const modulesRef = useRef(modules);
  useEffect(() => {
    modulesRef.current = modules;
  }, [modules]);

  useSocketEvent('trip:updated', (payload) => {
    if (!tripId || payload?.tripId !== tripId) return;
    const allowed = modulesRef.current;
    if (Array.isArray(allowed) && allowed.length > 0 && payload?.module) {
      if (!allowed.includes(payload.module)) return;
    }
    onUpdate?.(payload);
  });
}
