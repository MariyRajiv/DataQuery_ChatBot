import { Send, Mic, MicOff, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button';
import { GoogleGenAI } from "@google/genai";
import { Language } from '../../types';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  language?: Language;
}

const langMap: Record<Language, string> = {
  'English': 'en-US',
  'Mandarin Chinese': 'zh-CN',
  'Hindi': 'hi-IN',
  'Spanish': 'es-ES',
  'French': 'fr-FR'
};

export const ChatInput = ({ onSend, disabled, language = 'English' }: ChatInputProps) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !disabled && !isRefining) {
      onSend(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const refineTranscript = async (transcript: string) => {
    if (!transcript.trim()) return;
    
    setIsRefining(true);
    
    // Create a timeout promise to prevent getting stuck
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Refinement timed out")), 8000)
    );

    try {
      const apiKey = process.env.zAPI_KEY;
      if (!apiKey || apiKey === 'MY_API_KEY' || apiKey.trim() === '') {
        throw new Error("API key missing or invalid");
      }
      
      const ai = new GoogleGenAI({ apiKey });
      
      // Race the AI call against the timeout
      const responsePromise = ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: `The following text is a voice transcript. Please correct any obvious transcription errors, 
        handle noise-related garbled text, and return ONLY the cleaned-up, logical text. If it's a data query (SQL/DAX), 
        ensure it's technically sound. Maintain the original language. If it's already clear, 
        return it as is. Do not add any preamble.\n\nTranscript: "${transcript}"`,
      });

      const response: any = await Promise.race([responsePromise, timeoutPromise]);
      
      const refinedText = response.text?.trim();
      if (refinedText) {
        setInput(refinedText);
      }
    } catch (error) {
      console.error("Failed to refine transcript:", error);
      // Fallback to raw transcript if refinement fails or times out
      // This ensures the user doesn't lose their spoken text
      if (input !== transcript) {
        setInput(transcript);
      }
    } finally {
      setIsRefining(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support speech recognition.");
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = langMap[language];

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (event: any) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }
        setInput(fullTranscript);
      };

      recognitionRef.current = recognition;
    }

    recognitionRef.current.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      // When manually stopped, trigger refinement on the current input
      if (input.trim()) {
        refineTranscript(input);
      }
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  return (
    <div className="border-t border-zinc-200 bg-[var(--bg-main)] p-2 sm:p-4 transition-colors dark:border-zinc-800">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-4xl relative flex items-center space-x-2 sm:space-x-4 rounded-xl border border-zinc-300 bg-[#f4f4f5] p-3 transition-all focus-within:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900/50"
      >
        <div className="flex items-center space-x-1 font-mono text-sm font-bold text-zinc-500 dark:text-zinc-400 select-none pl-1">
          <span>{'>'}</span>
          <span className="animate-pulse">_</span>
        </div>
        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? "Listening..." : isRefining ? "Refining query..." : "Ask about SQL optimization, DAX measures, or schema design..."}
          className="flex-1 max-h-32 sm:max-h-48 resize-none bg-transparent py-1 font-mono text-xs sm:text-sm text-zinc-700 placeholder-zinc-500 focus:outline-none dark:text-zinc-300 dark:placeholder-zinc-600"
          disabled={disabled || isRefining}
        />
        <div className="flex items-center space-x-2">
          <Button
            type="button"
            variant="ghost"
            onClick={isListening ? stopListening : startListening}
            disabled={disabled || isRefining}
            className={`h-9 w-9 flex-shrink-0 rounded-lg p-0 transition-colors ${
              isListening 
                ? 'bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400' 
                : 'text-zinc-500 hover:bg-zinc-200 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
          >
            {isListening ? (
              <MicOff className="h-4 w-4 animate-pulse" />
            ) : isRefining ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </Button>
          <Button
            type="submit"
            disabled={!input.trim() || disabled || isRefining}
            className="h-9 w-9 flex-shrink-0 bg-emerald-500 text-white hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg p-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
      <p className="mt-1.5 text-center font-mono text-[9px] sm:text-[10px] text-zinc-400 dark:text-zinc-600">
        {isListening ? "Listening... Click mic to stop." : isRefining ? "Adjusting query for clarity..." : "Press Enter to send, Shift + Enter for new line."}
      </p>
    </div>
  );
};
