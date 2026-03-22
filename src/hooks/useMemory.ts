import { useState, useEffect, useCallback } from 'react';

const MEMORY_STORAGE_KEY = 'query_copilot_memories';

export interface Memory {
  id: string;
  content: string;
  timestamp: number;
}

export function useMemory() {
  const [memories, setMemories] = useState<Memory[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(MEMORY_STORAGE_KEY);
    if (stored) {
      try {
        setMemories(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse memories', e);
      }
    }
  }, []);

  const addMemory = useCallback((content: string) => {
    setMemories(prev => {
      // Check if memory already exists (simple string comparison)
      if (prev.some(m => m.content.toLowerCase() === content.toLowerCase())) {
        return prev;
      }
      
      const newMemory: Memory = {
        id: Date.now().toString(),
        content,
        timestamp: Date.now(),
      };
      const updated = [newMemory, ...prev].slice(0, 20); // Keep last 20 memories
      localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeMemory = useCallback((id: string) => {
    setMemories(prev => {
      const updated = prev.filter(m => m.id !== id);
      localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearMemories = useCallback(() => {
    setMemories([]);
    localStorage.removeItem(MEMORY_STORAGE_KEY);
  }, []);

  return {
    memories,
    addMemory,
    removeMemory,
    clearMemories
  };
}
