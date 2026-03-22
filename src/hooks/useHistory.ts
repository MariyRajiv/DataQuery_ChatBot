import { useState, useEffect, useCallback } from 'react';
import { ChatSession, Message } from '../types';

const STORAGE_KEY = 'query_copilot_history';

export function useHistory() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSessions(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  const saveSession = useCallback((session: ChatSession) => {
    setSessions(prev => {
      const existingIndex = prev.findIndex(s => s.id === session.id);
      let newSessions;
      if (existingIndex >= 0) {
        newSessions = [...prev];
        newSessions[existingIndex] = session;
      } else {
        newSessions = [session, ...prev];
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSessions));
      return newSessions;
    });
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => {
      const newSessions = prev.filter(s => s.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSessions));
      return newSessions;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setSessions([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    sessions,
    saveSession,
    deleteSession,
    clearHistory
  };
}
