import React from "react";
import { Player } from "../types";

interface ScoreBoardProps {
  player1: Player;
  player2: Player;
  activePlayerId: 1 | 2;
  turnCount: number;
}

export default function ScoreBoard({
  player1,
  player2,
  activePlayerId,
  turnCount,
}: ScoreBoardProps) {
  return (
    <div id="score-board-component" className="w-full">
      <div className="grid grid-cols-3 gap-4 items-stretch">
        {/* Player 1 Panel */}
        <div
          className={`p-4 rounded-2xl border-4 border-slate-900 dark:border-slate-800 transition-all relative flex flex-col justify-between ${
            activePlayerId === 1
              ? "bg-indigo-100 dark:bg-indigo-950/70 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] dark:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.5)]"
              : "bg-white dark:bg-slate-900 opacity-80 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]"
          }`}
        >
          {activePlayerId === 1 && (
            <span className="absolute -top-3.5 left-4 px-2.5 py-0.5 bg-slate-900 text-[9px] font-black uppercase text-white border-2 border-slate-900 rounded shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] tracking-wider">
              ACTIVE
            </span>
          )}

          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-full border-2 border-slate-900 flex items-center justify-center text-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] ${player1.color} text-white shrink-0`}>
              {player1.avatar}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-black text-slate-900 dark:text-white truncate uppercase tracking-tight">
                {player1.name}
              </div>
              <div className="text-[10px] text-indigo-700 dark:text-indigo-300 font-extrabold uppercase truncate mt-1 bg-white dark:bg-slate-800 border border-slate-900 dark:border-slate-700 rounded-full px-2 py-0.5 inline-block w-fit">
                {player1.category}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between border-t-2 border-slate-900 dark:border-slate-800 pt-2.5">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">SCORE:</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter flex items-baseline gap-0.5">
              {player1.score}
              <span className="text-xs text-slate-500 font-bold uppercase">pts</span>
            </span>
          </div>
        </div>

        {/* Central Round/Turn Stats */}
        <div className="text-center flex flex-col items-center justify-center bg-white dark:bg-slate-900 border-4 border-slate-900 dark:border-slate-800 rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]">
          <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
            ROUND
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white leading-tight uppercase">
            Turn {turnCount}
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-850 border-2 border-slate-900 dark:border-slate-700 h-3 rounded-full overflow-hidden mt-2 max-w-[80px]">
            <div
              className="bg-indigo-500 h-full transition-all duration-500"
              style={{ width: `${Math.min((turnCount / 9) * 100, 100)}%` }}
            />
          </div>
          <span className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase mt-2.5 bg-amber-200 dark:bg-amber-500/80 border-2 border-slate-900 dark:border-slate-800 px-2 py-0.5 rounded shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">
            Max 9
          </span>
        </div>

        {/* Player 2 Panel */}
        <div
          className={`p-4 rounded-2xl border-4 border-slate-900 dark:border-slate-800 transition-all relative flex flex-col justify-between ${
            activePlayerId === 2
              ? "bg-amber-100 dark:bg-amber-950/70 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] dark:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.5)]"
              : "bg-white dark:bg-slate-900 opacity-80 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]"
          }`}
        >
          {activePlayerId === 2 && (
            <span className="absolute -top-3.5 right-4 px-2.5 py-0.5 bg-slate-900 text-[9px] font-black uppercase text-white border-2 border-slate-900 rounded shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] tracking-wider">
              ACTIVE
            </span>
          )}

          <div className="flex items-center gap-3 justify-end text-right">
            <div className="min-w-0 flex-1 order-1">
              <div className="text-sm font-black text-slate-900 dark:text-white truncate uppercase tracking-tight">
                {player2.name}
              </div>
              <div className="text-[10px] text-amber-700 dark:text-amber-300 font-extrabold uppercase truncate mt-1 bg-white dark:bg-slate-800 border border-slate-900 dark:border-slate-700 rounded-full px-2 py-0.5 inline-block w-fit ml-auto">
                {player2.category}
              </div>
            </div>
            <div className={`w-11 h-11 rounded-full border-2 border-slate-900 flex items-center justify-center text-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] shrink-0 order-2 ${player2.color} text-white`}>
              {player2.avatar}
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between border-t-2 border-slate-900 dark:border-slate-800 pt-2.5">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">SCORE:</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter flex items-baseline gap-0.5">
              {player2.score}
              <span className="text-xs text-slate-500 font-bold uppercase">pts</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
