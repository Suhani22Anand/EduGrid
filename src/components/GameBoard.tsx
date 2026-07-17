import React, { useState, useEffect, useRef } from "react";
import { CellState, Player, GameMode, SubMode } from "../types";
import { playClickSound, playSuccessSound, playFailureSound } from "../lib/sound";
import { Check, AlertCircle, HelpCircle, Loader2, Sparkles, Move, Hand } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GameBoardProps {
  cells: CellState[];
  activePlayer: Player;
  onClaimCell: (cellIndex: number, word: string, fact: string, blockId?: string) => Promise<boolean>;
  onPassTurn: () => void;
  usedWords: string[];
  vsAI: boolean;
  isAILoading: boolean;
  gameMode: GameMode;
  subMode: SubMode;
  availableBlocks: any[];
  onDropBlock: (block: any, cellIndex: number) => Promise<{ success: boolean; error?: string; claimantName?: string }>;
  isDarkMode: boolean;
  winningCombo?: number[] | null;
}

export default function GameBoard({
  cells,
  activePlayer,
  onClaimCell,
  onPassTurn,
  usedWords,
  vsAI,
  isAILoading,
  gameMode,
  subMode,
  availableBlocks,
  onDropBlock,
  isDarkMode,
  winningCombo = null,
}: GameBoardProps) {
  const [selectedCellIdx, setSelectedCellIdx] = useState<number | null>(null);
  const [activeChallengeBlock, setActiveChallengeBlock] = useState<any | null>(null);
  const [wordInput, setWordInput] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(3);
  const [timeLeft, setTimeLeft] = useState(30);

  // Tap-to-place state for mobile / touch devices
  const [selectedBlock, setSelectedBlock] = useState<any | null>(null);

  // Temporary feedback animation overlay state for drag-drops
  const [dragFeedback, setDragFeedback] = useState<{
    status: "correct" | "incorrect" | null;
    message: string;
    blockName: string;
    fact?: string;
  }>({ status: null, message: "", blockName: "" });

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Set focus to input for non-atlas challenges
  useEffect(() => {
    if (gameMode !== "atlas" && selectedCellIdx !== null && inputRef.current) {
      inputRef.current.focus();
    }
  }, [selectedCellIdx, gameMode]);

  // Handle countdown timer for classic challenge
  useEffect(() => {
    if (gameMode !== "atlas" && selectedCellIdx !== null) {
      setTimeLeft(30);
      setAttempts(3);
      setErrorMsg(null);
      setWordInput("");

      if (timerRef.current) clearInterval(timerRef.current);

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleTimeOut();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [selectedCellIdx, gameMode]);

  const handleCellClick = async (index: number) => {
    if (cells[index].claimedBy !== null) return;
    if (isAILoading) return;
    if (activePlayer.name.includes("AI")) return;

    // Click/Tap placement selection (all modes now use block selection)
    if (selectedBlock) {
      playClickSound();
      const blockToPlace = selectedBlock;
      setSelectedBlock(null);
      await executeBlockPlacement(blockToPlace, index);
    } else {
      // If they click cells without selecting a block, tell them to drag or select
      playClickSound();
      setDragFeedback({
        status: "incorrect",
        blockName: "Select a Block First!",
        message: "Please drag a block or click on one of the cards below first, then click on this grid cell!",
      });
      setTimeout(() => {
        setDragFeedback({ status: null, message: "", blockName: "" });
      }, 3000);
    }
  };

  const handleTimeOut = () => {
    playFailureSound();
    setErrorMsg("Time is up! Turn passed.");
    setTimeout(() => {
      setSelectedCellIdx(null);
      setActiveChallengeBlock(null);
      onPassTurn();
    }, 2000);
  };

  const handleCancel = () => {
    playClickSound();
    setSelectedCellIdx(null);
    setActiveChallengeBlock(null);
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, block: any) => {
    if (activePlayer.name.includes("AI")) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData("application/json", JSON.stringify(block));
    setSelectedBlock(block); // Also set for tapping
    playClickSound();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropOnCell = async (e: React.DragEvent, cellIndex: number) => {
    e.preventDefault();
    if (cells[cellIndex].claimedBy !== null || isAILoading || activePlayer.name.includes("AI")) return;

    try {
      const rawData = e.dataTransfer.getData("application/json");
      if (!rawData) return;
      const block = JSON.parse(rawData);
      setSelectedBlock(null);
      await executeBlockPlacement(block, cellIndex);
    } catch (err) {
      console.error("Drop failed", err);
    }
  };

  const executeBlockPlacement = async (block: any, cellIndex: number) => {
    setIsValidating(true);
    const result = await onDropBlock(block, cellIndex);

    if (result.success) {
      if (gameMode === "atlas" || gameMode === "word" || gameMode === "custom") {
        playSuccessSound();
        const displayMessage = result.claimantName
          ? `MATCH! "${block.name}" claimed for ${result.claimantName} as a category bonus!`
          : `Success! "${block.name}" claimed cell ${cellIndex + 1}!`;

        setDragFeedback({
          status: "correct",
          blockName: block.name,
          message: displayMessage,
          fact: block.fact,
        });
        setTimeout(() => {
          setDragFeedback({ status: null, message: "", blockName: "" });
          setIsValidating(false);
        }, 3500);
      } else {
        // Correct block selected/dropped in other modes (if any)
        setIsValidating(false);
        setActiveChallengeBlock(block);
        setSelectedCellIdx(cellIndex);
      }
    } else {
      playFailureSound();
      setDragFeedback({
        status: "incorrect",
        blockName: block.name,
        message: result.error || "Incorrect placement!",
      });
      setTimeout(() => {
        setDragFeedback({ status: null, message: "", blockName: "" });
        setIsValidating(false);
        onPassTurn();
      }, 3500);
    }
  };

  // Submit standard Word Mode entry
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCellIdx === null || !wordInput.trim() || isValidating) return;

    const cell = cells[selectedCellIdx];
    const targetWord = wordInput.trim();
    const requiredLetter = (activeChallengeBlock ? activeChallengeBlock.name : cell.letter).toUpperCase();

    if (!targetWord.toUpperCase().startsWith(requiredLetter)) {
      playFailureSound();
      setErrorMsg(`The word must start with the letter "${requiredLetter}".`);
      setAttempts((prev) => prev - 1);
      return;
    }

    if (usedWords.some((w) => w.toLowerCase() === targetWord.toLowerCase())) {
      playFailureSound();
      setErrorMsg(`"${targetWord}" has already been used in this game!`);
      setAttempts((prev) => prev - 1);
      return;
    }

    setIsValidating(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: activePlayer.category,
          word: targetWord,
          letter: requiredLetter,
          usedWords,
        }),
      });

      const data = await response.json();

      if (data.valid) {
        playSuccessSound();
        if (timerRef.current) clearInterval(timerRef.current);

        const success = await onClaimCell(selectedCellIdx, targetWord, data.educationalFact, activeChallengeBlock?.id);
        if (success) {
          setSelectedCellIdx(null);
          setActiveChallengeBlock(null);
        }
      } else {
        playFailureSound();
        setErrorMsg(data.reason || "Invalid entry. Try again!");
        const nextAttempts = attempts - 1;
        setAttempts(nextAttempts);

        if (nextAttempts <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          setErrorMsg("No attempts left! Turn passed.");
          setTimeout(() => {
            setSelectedCellIdx(null);
            setActiveChallengeBlock(null);
            onPassTurn();
          }, 2000);
        }
      }
    } catch (err) {
      console.error("Error validating word:", err);
      playFailureSound();
      setErrorMsg("Network error. Could not contact the Smart Evaluator.");
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="relative space-y-6">
      {/* Turn Banner & Active Domain */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white dark:bg-slate-900 border-4 border-slate-900 p-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
          </span>
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            CURRENT TURN:
          </span>
          <span className="text-sm font-black px-3.5 py-1.5 border-2 border-slate-900 dark:border-slate-800 rounded-full bg-amber-400 dark:bg-amber-500 text-slate-900 flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
            <span>{activePlayer.avatar}</span>
            <span>{activePlayer.name}</span>
          </span>
        </div>
        <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <span>TARGET DOMAIN:</span>
          <span className="font-black text-xs text-indigo-600 dark:text-indigo-400 uppercase bg-indigo-50 dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-800 py-1 px-3.5 rounded-full shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
            {activePlayer.category}
          </span>
        </div>
      </div>

      {/* Main Board Arena */}
      <div className="relative aspect-square max-w-[420px] mx-auto bg-white dark:bg-slate-900 p-4 rounded-3xl border-4 border-slate-900 shadow-[8px_8px_0px_0px_rgba(79,70,229,1)]">
        <div className="grid grid-cols-3 gap-4 h-full w-full">
          {cells.map((cell) => {
            const isClaimedByP1 = cell.claimedBy === 1;
            const isClaimedByP2 = cell.claimedBy === 2;
            const isWinningCell = winningCombo && winningCombo.includes(cell.index);

            return (
              <button
                key={cell.index}
                id={`grid-cell-${cell.index}`}
                onClick={() => handleCellClick(cell.index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDropOnCell(e, cell.index)}
                disabled={cell.claimedBy !== null || isAILoading || activePlayer.name.includes("AI")}
                className={`relative rounded-2xl flex flex-col items-center justify-center p-2.5 text-center transition-all overflow-hidden border-4 border-slate-900 ${
                  cell.claimedBy !== null
                    ? "cursor-default"
                    : "bg-white dark:bg-slate-800 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:bg-indigo-50/50 dark:hover:bg-slate-750 hover:scale-[1.01] cursor-pointer"
                } ${
                  isWinningCell
                    ? "bg-gradient-to-br from-yellow-400 via-amber-400 to-yellow-300 dark:from-yellow-500 dark:via-amber-500 dark:to-yellow-300 text-slate-950 ring-8 ring-amber-400 dark:ring-amber-500 ring-offset-4 ring-offset-slate-900 dark:ring-offset-slate-950 scale-115 z-30 shadow-[0_0_35px_rgba(245,158,11,1)]"
                    : isClaimedByP1
                    ? "bg-indigo-500 dark:bg-indigo-600 text-white"
                    : isClaimedByP2
                    ? "bg-amber-400 dark:bg-amber-500 text-slate-900"
                    : ""
                }`}
              >
                {/* Unclaimed State */}
                {cell.claimedBy === null && (
                  <div className="flex flex-col items-center justify-center space-y-1 my-auto text-slate-400 dark:text-slate-500 select-none">
                    <Move className="w-5 h-5 opacity-40" />
                    <span className="text-[10px] font-black uppercase tracking-tight">DROP</span>
                  </div>
                )}

                {/* Claimed by Player 1 */}
                {isClaimedByP1 && (
                  <motion.div
                    initial={{ scale: 0.85, rotate: -10 }}
                    animate={isWinningCell ? {
                      scale: [1, 1.25, 1.15],
                      rotate: [0, 10, -10, 0],
                      y: [0, -8, 0]
                    } : { scale: 1, rotate: 0 }}
                    transition={isWinningCell ? {
                      duration: 0.8,
                      repeat: Infinity,
                      repeatType: "reverse"
                    } : {}}
                    className="flex flex-col items-center justify-center h-full w-full relative"
                  >
                    {isWinningCell && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 text-xl filter drop-shadow animate-bounce">
                        👑
                      </div>
                    )}
                    <span className="text-3xl filter drop-shadow">🐼</span>
                    <div className="text-[10px] font-black text-slate-950 truncate max-w-full mt-1.5 uppercase leading-none px-2 py-1 bg-white rounded border border-slate-900 italic shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                      {cell.word}
                    </div>
                  </motion.div>
                )}

                {/* Claimed by Player 2 / AI */}
                {isClaimedByP2 && (
                  <motion.div
                    initial={{ scale: 0.85, rotate: 10 }}
                    animate={isWinningCell ? {
                      scale: [1, 1.25, 1.15],
                      rotate: [0, -10, 10, 0],
                      y: [0, -8, 0]
                    } : { scale: 1, rotate: 0 }}
                    transition={isWinningCell ? {
                      duration: 0.8,
                      repeat: Infinity,
                      repeatType: "reverse"
                    } : {}}
                    className="flex flex-col items-center justify-center h-full w-full relative"
                  >
                    {isWinningCell && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 text-xl filter drop-shadow animate-bounce">
                        👑
                      </div>
                    )}
                    <span className="text-3xl filter drop-shadow">
                      {vsAI ? "🤖" : "🦊"}
                    </span>
                    <div className="text-[10px] font-black text-slate-950 truncate max-w-full mt-1.5 uppercase leading-none px-2 py-1 bg-white rounded border border-slate-900 italic shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                      {cell.word}
                    </div>
                  </motion.div>
                )}

                {/* Simulated Loading/思考 overlays */}
                {cell.loading && (
                  <div className="absolute inset-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs flex items-center justify-center z-10">
                    <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Float feedback message panel */}
        <AnimatePresence>
          {dragFeedback.status !== null && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className={`absolute inset-x-4 bottom-4 p-4 rounded-2xl border-4 border-slate-900 z-20 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] ${
                dragFeedback.status === "correct"
                  ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-100"
                  : "bg-red-50 dark:bg-red-950 text-red-900 dark:text-red-100"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span className="text-2xl shrink-0">
                  {dragFeedback.status === "correct" ? "🎉" : "❌"}
                </span>
                <div className="space-y-1 text-left">
                  <h4 className="text-xs font-black uppercase tracking-wider">
                    {dragFeedback.blockName}
                  </h4>
                  <p className="text-[11px] font-bold leading-normal">
                    {dragFeedback.message}
                  </p>
                  {dragFeedback.fact && (
                    <p className="text-[10px] font-medium leading-relaxed bg-white/80 dark:bg-slate-900/80 p-2 border-2 border-dashed border-emerald-300 dark:border-emerald-800 rounded-xl mt-2 italic text-slate-800 dark:text-slate-200">
                      💡 {dragFeedback.fact}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DRAGGABLE BLOCKS DRAWER */}
      <div className="bg-white dark:bg-slate-900 border-4 border-slate-900 p-5 rounded-3xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b-2 border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase flex items-center gap-1.5">
              <Hand className="w-4 h-4 text-amber-500" />
              {gameMode === "atlas" ? "Geographical Blocks Pool" : "Vocabulary Blocks Pool"}
            </h3>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-tight mt-0.5">
              Drag a card to the board OR Click to select and click an empty board slot to claim!
            </p>
          </div>
          {selectedBlock && (
            <span className="text-[9px] font-black uppercase px-2 py-1 bg-amber-400 dark:bg-amber-500 border border-slate-900 rounded-full animate-bounce">
              🎯 Selected: {selectedBlock.name}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 justify-center">
          {availableBlocks.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400 font-bold uppercase">
              🏁 Blocks pool is empty! Complete the match!
            </div>
          ) : (
            availableBlocks.map((block) => {
              const isSelected = selectedBlock?.id === block.id;

              return (
                <motion.div
                  key={block.id}
                  draggable={!activePlayer.name.includes("AI")}
                  onDragStart={(e) => handleDragStart(e, block)}
                  onClick={() => {
                    if (!activePlayer.name.includes("AI")) {
                      playClickSound();
                      setSelectedBlock(isSelected ? null : block);
                    }
                  }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className={`px-3 py-2.5 rounded-xl border-2 border-slate-900 font-black text-xs uppercase cursor-grab tracking-tight shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-amber-400 text-slate-950 scale-105 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] border-dashed"
                      : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-100"
                  }`}
                >
                  <span>{gameMode === "atlas" ? "📍" : "📚"}</span>
                  <span>{block.name}</span>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Challenger Popup Modal (Word & Custom Modes) */}
      <AnimatePresence>
        {gameMode !== "atlas" && selectedCellIdx !== null && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] border-4 border-slate-900 max-w-md w-full relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-3 bg-slate-900" />

              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 absolute top-3 left-0 right-0 overflow-hidden">
                <div
                  className="bg-amber-400 h-full transition-all duration-1000 ease-linear"
                  style={{ width: `${(timeLeft / 30) * 100}%` }}
                />
              </div>

              <div className="text-center mt-6">
                <span className="text-[10px] font-black uppercase tracking-widest text-white bg-slate-900 border-2 border-slate-900 py-1.5 px-3 rounded-full shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                  VOCAB CHALLENGE
                </span>
                <div className="mt-6 flex items-center justify-center gap-4">
                  <div className="text-4xl font-black text-slate-900 bg-amber-400 border-4 border-slate-900 rounded-2xl w-20 h-20 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
                    {activeChallengeBlock ? activeChallengeBlock.name : cells[selectedCellIdx].letter}
                  </div>
                  <div className="text-left">
                    <div className="text-[9px] font-black tracking-widest text-slate-400 uppercase">
                      ACTIVE CATEGORY
                    </div>
                    <div className="text-lg font-black text-indigo-600 dark:text-indigo-400 uppercase leading-tight tracking-tight mt-0.5 max-w-[200px] truncate">
                      {activePlayer.category}
                    </div>
                    <div className="text-xs font-black text-slate-500 uppercase flex items-center gap-1.5 mt-1">
                      <span>Attempts:</span>
                      <span className="font-black px-2 py-0.5 bg-slate-100 dark:bg-slate-850 border border-slate-300 dark:border-slate-800 rounded text-slate-900 dark:text-white">
                        {attempts} left
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <label htmlFor="word-input" className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Type a word starting with <span className="text-slate-900 dark:text-white font-black">"{activeChallengeBlock ? activeChallengeBlock.name : cells[selectedCellIdx].letter}"</span>:
                  </label>
                  <div className="relative">
                    <input
                      id="word-input"
                      ref={inputRef}
                      type="text"
                      value={wordInput}
                      onChange={(e) => setWordInput(e.target.value)}
                      disabled={isValidating}
                      placeholder={`Enter ${activePlayer.category.toLowerCase().replace(/s$/, '')}...`}
                      className="w-full text-base font-black uppercase p-3.5 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                    />
                    {isValidating && (
                      <div className="absolute right-3 top-4">
                        <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
                      </div>
                    )}
                  </div>
                </div>

                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3.5 bg-red-100 border-2 border-slate-900 rounded-xl text-xs font-black uppercase text-red-700 flex items-start gap-2 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}

                <div className="bg-amber-50 dark:bg-slate-800 border border-slate-900 dark:border-slate-700 rounded-xl p-3 flex items-start gap-2.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-slate-900 dark:text-white block uppercase text-[10px] tracking-wide mb-0.5">EduGrid Evaluator</span>
                    Your entry is parsed for factual accuracy & validated live. Spelling is checked!
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  <button
                    id="btn-challenge-cancel"
                    type="button"
                    onClick={handleCancel}
                    disabled={isValidating}
                    className="py-3 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border-2 border-slate-900 text-slate-900 dark:text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer text-center"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-challenge-pass"
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setSelectedCellIdx(null);
                      onPassTurn();
                    }}
                    disabled={isValidating}
                    className="py-3 px-4 bg-amber-400 hover:bg-amber-500 border-2 border-slate-900 text-slate-900 font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer text-center"
                  >
                    Pass
                  </button>
                  <button
                    id="btn-challenge-submit"
                    type="submit"
                    disabled={isValidating || !wordInput.trim()}
                    className="py-3 px-4 bg-indigo-500 hover:bg-indigo-600 border-2 border-slate-900 text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    Submit
                  </button>
                </div>
              </form>

              <div className="mt-5 pt-4 border-t-2 border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-black uppercase tracking-wider">
                <span>⏱️ CHALLENGE COUNTDOWN</span>
                <span className={`font-black ${timeLeft <= 5 ? "text-red-600 animate-pulse" : "text-slate-800 dark:text-white"}`}>
                  {timeLeft}s remaining
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
