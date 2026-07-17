import React from "react";
import { KnowledgeItem } from "../types";
import { BookOpen, Sparkles, X, Share2, Award, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

interface ReviewModalProps {
  items: KnowledgeItem[];
  onClose: () => void;
}

export default function ReviewModal({ items, onClose }: ReviewModalProps) {
  return (
    <div id="knowledge-vault-panel" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-end z-50 p-4">
      <motion.div
        initial={{ x: "100%", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="bg-white h-full max-w-lg w-full rounded-l-3xl shadow-[-8px_0px_0px_0px_rgba(15,23,42,1)] flex flex-col overflow-hidden border-l-4 border-slate-900"
      >
        {/* Banner header */}
        <div className="bg-amber-400 p-6 text-slate-900 shrink-0 relative border-b-4 border-slate-900">
          <button
            id="btn-close-vault"
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-900 hover:bg-white/40 p-2 border-2 border-slate-900 rounded-lg bg-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white border-2 border-slate-900 flex items-center justify-center text-2xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              🎓
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900">Knowledge Vault</h2>
              <p className="text-slate-900 text-[11px] mt-1 font-bold uppercase tracking-wide">
                Review and learn from facts unlocked during this match!
              </p>
            </div>
          </div>
        </div>

        {/* List of items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
          {items.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="text-5xl mb-4">📖</div>
              <h3 className="font-black text-slate-900 uppercase text-base">Vault is Empty</h3>
              <p className="text-slate-500 text-xs mt-2 max-w-xs mx-auto font-medium leading-relaxed">
                No cells have been claimed with valid words yet. Claim cells on the grid to unlock smart educational facts!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center justify-between">
                <span>UNLOCKED ITEMS</span>
                <span className="bg-indigo-100 text-indigo-700 border-2 border-slate-900 py-0.5 px-2.5 rounded-full font-black">
                  {items.length} FACTS
                </span>
              </div>

              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] border-4 border-slate-900 flex gap-4 hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] transition-all"
                >
                  {/* Big letter card */}
                  <div className="w-12 h-12 rounded-xl bg-amber-200 border-2 border-slate-900 flex flex-col items-center justify-center font-black text-slate-900 text-xl uppercase shrink-0 italic shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">
                    <span>{item.letter}</span>
                    <span className="text-[7px] text-slate-500 uppercase font-black tracking-tight leading-none">Cell {item.cellIndex + 1}</span>
                  </div>

                  {/* Fact content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                        📁 {item.category}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[9px] text-slate-400 font-bold uppercase">By:</span>
                        <span className="text-[10px] font-black border-2 border-slate-900 px-2 py-0.5 rounded-full bg-white text-slate-900 flex items-center gap-1 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">
                          <span>{item.playerAvatar}</span>
                          <span className="max-w-[60px] truncate">{item.playerName}</span>
                        </span>
                      </div>
                    </div>

                    <h4 className="text-lg font-black text-slate-900 uppercase mt-1.5 tracking-tight flex items-center gap-1.5">
                      <span>{item.word}</span>
                      <ArrowUpRight className="w-4 h-4 text-indigo-600 stroke-[3]" />
                    </h4>

                    <p className="text-xs text-slate-700 mt-2 font-bold leading-relaxed bg-slate-50 p-3 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      {item.fact}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-white border-t-4 border-slate-900 shrink-0 flex items-center justify-between gap-3">
          <div className="text-slate-500 text-xs font-black uppercase tracking-wide">
            🎓 Knowledge is power!
          </div>
          <button
            id="btn-close-vault-footer"
            onClick={onClose}
            className="py-3 px-6 bg-indigo-500 hover:bg-indigo-600 border-2 border-slate-900 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
          >
            Back to Grid
          </button>
        </div>
      </motion.div>
    </div>
  );
}
