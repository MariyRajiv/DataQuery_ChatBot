import { useState, useCallback, useEffect } from 'react';
import { sendMessageToAI } from '../utils/api';
import { Table } from './useSchema';
import { Message, ChatSession, Language } from '../types';
import { useMemory } from './useMemory';

export function useChat(initialSession?: ChatSession | null, language: Language = 'English') {
  const [messages, setMessages] = useState<Message[]>(initialSession?.messages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [lastRequestTime, setLastRequestTime] = useState(0);
  const { memories, addMemory } = useMemory();

  const loadingTexts = [
    "Parsing schema...",
    "Analyzing execution plan...",
    "Generating query...",
    "Optimizing syntax...",
    "Finalizing response..."
  ];

  useEffect(() => {
    if (initialSession) setMessages(initialSession.messages);
    else setMessages([]);
  }, [initialSession]);

  // 🔥 RETRY LOGIC
  const callAIWithRetry = async (
    history: any,
    schema: Table[],
    memories: any,
    language: Language,
    retries = 2
  ): Promise<string> => {
    try {
      return await sendMessageToAI(history, schema, memories, language);
    } catch (error: any) {
      if (
        retries > 0 &&
        (error.message?.includes("RESOURCE_EXHAUSTED") ||
         error.message?.includes("Quota"))
      ) {
        await new Promise(res => setTimeout(res, 1500));
        return callAIWithRetry(history, schema, memories, language, retries - 1);
      }
      throw error;
    }
  };

  const sendMessage = useCallback(async (content: string, schema: Table[]) => {
    if (isLoading) return; // 🚨 prevent spam

    const now = Date.now();
    if (now - lastRequestTime < 1200) return; // 🚨 cooldown
    setLastRequestTime(now);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setLoadingStep(0);

    const loadingInterval = setInterval(() => {
      setLoadingStep(prev => (prev + 1) % loadingTexts.length);
    }, 1500);

    try {
      const history = updatedMessages.map(m => ({ role: m.role, content: m.content }));

      const aiResponse = await callAIWithRetry(history, schema, memories, language);

      // 🔥 MEMORY PARSING
      const memoryRegex = /\[SAVE_MEMORY:\s*(.*?)\]/gi;
      let match;
      let cleanedResponse = aiResponse;

      while ((match = memoryRegex.exec(aiResponse)) !== null) {
        const fact = match[1].trim();
        if (fact) addMemory(fact);
      }

      cleanedResponse = cleanedResponse.replace(/\[SAVE_MEMORY:.*?\]/gi, '').trim();

      const modelMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: cleanedResponse,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, modelMessage]);
      return [...updatedMessages, modelMessage];

    } catch (error: any) {
      console.error("Chat error:", error);

      let errorContent = "Something went wrong. Please try again.";

      if (error.message?.includes("Quota")) {
        errorContent = "⚠️ You're sending requests too fast. Please wait a moment.";
      } else if (error.message?.includes("API key")) {
        errorContent = "🔑 API key missing. Check settings.";
      }

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: errorContent,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, errorMessage]);
      return [...updatedMessages, errorMessage];

    } finally {
      clearInterval(loadingInterval);
      setIsLoading(false);
    }
  }, [messages, memories, addMemory, language, isLoading, lastRequestTime]);

  return {
    messages,
    isLoading,
    loadingText: loadingTexts[loadingStep],
    sendMessage,
    setMessages
  };
}