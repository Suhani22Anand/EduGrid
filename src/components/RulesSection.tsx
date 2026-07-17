import React from "react";
import { HelpCircle } from "lucide-react";

export default function RulesSection() {
  return (
    <div id="rules-section-component" className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] dark:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.5)] border-4 border-slate-900 dark:border-slate-800 max-w-[1360px] mx-auto mt-8">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b-2 border-slate-900 dark:border-slate-800">
        <HelpCircle className="w-6 h-6 text-indigo-600 dark:text-indigo-400 stroke-[3]" />
        <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">How to Play EduGrid</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600 dark:text-slate-300">
        {/* Card 1: The Core Grid Challenge */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border-4 border-slate-900 dark:border-slate-700 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white mb-3 uppercase tracking-wide">
              <span className="w-6 h-6 rounded-lg bg-amber-400 border-2 border-slate-900 text-slate-900 flex items-center justify-center text-[11px] font-black shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">1</span>
              <span>Cell Challenges</span>
            </div>
            <p className="leading-relaxed font-bold text-slate-700 dark:text-slate-300">
              Every cell on the 3x3 grid contains a random letter constraint. To claim a cell, click it and enter a word belonging to your category that starts with that letter!
            </p>
          </div>
          <div className="mt-4 text-[10px] text-indigo-600 dark:text-indigo-300 font-black uppercase bg-indigo-50 dark:bg-indigo-950/45 border-2 border-indigo-100 dark:border-indigo-900/60 py-1 px-2.5 rounded-lg w-fit italic">
            E.g. Cell is "B" ➔ Animals ➔ "Bear"
          </div>
        </div>

        {/* Card 2: Knowledge Verification */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border-4 border-slate-900 dark:border-slate-700 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white mb-3 uppercase tracking-wide">
              <span className="w-6 h-6 rounded-lg bg-indigo-400 border-2 border-slate-900 text-white flex items-center justify-center text-[11px] font-black shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">2</span>
              <span>AI Verification</span>
            </div>
            <p className="leading-relaxed font-bold text-slate-700 dark:text-slate-300">
              Our smart server-side Gemini AI judge parses your input in real-time. It verifies spelling, categorization, and duplicate plays, and returns an engaging fact if valid!
            </p>
          </div>
          <div className="mt-4 text-[10px] text-amber-600 dark:text-amber-300 font-black uppercase bg-amber-50 dark:bg-amber-950/45 border-2 border-amber-100 dark:border-amber-900/60 py-1 px-2.5 rounded-lg w-fit italic">
            3 attempts & 30s per cell limit
          </div>
        </div>

        {/* Card 3: Win Conditions */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border-4 border-slate-900 dark:border-slate-700 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white mb-3 uppercase tracking-wide">
              <span className="w-6 h-6 rounded-lg bg-pink-400 border-2 border-slate-900 text-slate-900 flex items-center justify-center text-[11px] font-black shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">3</span>
              <span>Score & Win</span>
            </div>
            <p className="leading-relaxed font-bold text-slate-700 dark:text-slate-300">
              Gain <strong className="text-slate-900 dark:text-white font-black">+10 points</strong> for every correct cell claimed. Earn the classic Tic-Tac-Toe row/column/diagonal match to get a <strong className="text-slate-900 dark:text-white font-black">+50 points</strong> bonus and win the game!
            </p>
          </div>
          <div className="mt-4 text-[10px] text-pink-600 dark:text-pink-300 font-black uppercase bg-pink-50 dark:bg-pink-950/45 border-2 border-pink-100 dark:border-pink-900/60 py-1 px-2.5 rounded-lg w-fit italic">
            Saved to local Knowledge Vault
          </div>
        </div>
      </div>
    </div>
  );
}
