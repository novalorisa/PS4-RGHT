
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Bot, Send, Sparkles } from 'lucide-react';
import { PSUnit } from '../types';
import { formatIDR } from '../utils';

interface AssistantProps {
  units: PSUnit[];
}

const Assistant: React.FC<AssistantProps> = ({ units }) => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const askAI = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const statsSummary = units.map(u => ({
        name: u.name,
        totalEarned: u.totalEarnings,
        status: u.status,
        recentSessions: u.history.length
      }));

      const modelResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I am running a PS4 Portable rental business. Here are my current stats: ${JSON.stringify(statsSummary)}. The user is asking: ${prompt}. Provide a concise, helpful business advice or calculation in a friendly tone. Use IDR currency.`,
        config: {
          systemInstruction: "You are a savvy business consultant for a gaming rental side hustle in Indonesia.",
        }
      });

      setResponse(modelResponse.text || "I'm sorry, I couldn't generate a response.");
    } catch (err) {
      console.error(err);
      setResponse("An error occurred while talking to the AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800/40 rounded-3xl border border-slate-700/50 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
          <Bot className="w-6 h-6 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold font-outfit text-white">Hustle Assistant</h3>
          <p className="text-xs text-slate-400">Powered by Gemini AI</p>
        </div>
      </div>

      <div className="space-y-4">
        {response && (
          <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-4 text-sm text-indigo-200 leading-relaxed">
            {response}
          </div>
        )}

        <div className="relative">
          <input 
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && askAI()}
            placeholder="Ask about revenue projections or tips..."
            className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl pl-4 pr-12 py-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          <button 
            onClick={askAI}
            disabled={loading}
            className="absolute right-2 top-2 w-10 h-10 bg-indigo-500 hover:bg-indigo-600 rounded-xl flex items-center justify-center transition-all disabled:opacity-50"
          >
            {loading ? <Sparkles className="w-5 h-5 animate-spin text-white" /> : <Send className="w-5 h-5 text-white" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Assistant;
