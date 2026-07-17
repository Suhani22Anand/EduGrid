import React, { useState, useEffect } from "react";
import { GameMode, SubMode, AILevel, Player } from "../types";
import { playSelectSound, playClickSound } from "../lib/sound";
import { Sparkles, Users, Cpu, Play, Globe, List, PlusCircle, Shuffle } from "lucide-react";
import { motion } from "motion/react";
import { GEO_COUNTRIES } from "../lib/geoData";

interface GameSetupProps {
  onStartGame: (config: {
    mode: GameMode;
    subMode: SubMode;
    aiLevel: AILevel;
    vsAI: boolean;
    player1: Player;
    player2: Player;
    autoGenerate: boolean;
  }) => void;
  isDarkMode: boolean;
}

const PRESET_AVATARS = [
  { char: "🐼", name: "Panda", color: "bg-emerald-500", textColor: "text-emerald-500", borderColor: "border-emerald-400", gradient: "from-emerald-400 to-teal-600 shadow-emerald-200" },
  { char: "🦊", name: "Fox", color: "bg-amber-500", textColor: "text-amber-500", borderColor: "border-amber-400", gradient: "from-amber-400 to-orange-600 shadow-amber-200" },
  { char: "🦉", name: "Owl", color: "bg-indigo-500", textColor: "text-indigo-500", borderColor: "border-indigo-400", gradient: "from-indigo-400 to-violet-600 shadow-indigo-200" },
  { char: "🐯", name: "Tiger", color: "bg-yellow-500", textColor: "text-yellow-600", borderColor: "border-yellow-400", gradient: "from-yellow-400 to-amber-600 shadow-yellow-200" },
  { char: "🦄", name: "Unicorn", color: "bg-fuchsia-500", textColor: "text-fuchsia-500", borderColor: "border-fuchsia-400", gradient: "from-fuchsia-400 to-pink-600 shadow-fuchsia-200" },
  { char: "🐙", name: "Octopus", color: "bg-sky-500", textColor: "text-sky-500", borderColor: "border-sky-400", gradient: "from-sky-400 to-blue-600 shadow-sky-200" },
  { char: "🦖", name: "Dino", color: "bg-teal-500", textColor: "text-teal-500", borderColor: "border-teal-400", gradient: "from-teal-400 to-emerald-600 shadow-teal-200" },
  { char: "🦁", name: "Lion", color: "bg-orange-500", textColor: "text-orange-500", borderColor: "border-orange-400", gradient: "from-orange-400 to-red-600 shadow-orange-200" },
];

const WORD_PRESETS = [
  { p1: "Animals", p2: "Fruits", label: "Fauna & Flora" },
  { p1: "Birds", p2: "Vegetables", label: "Wings & Greens" },
  { p1: "Sports", p2: "Science", label: "Athletes & Atoms" },
];

const ALL_WORD_CATEGORIES = [
  "Animals", "Birds", "Fruits", "Vegetables", "Sports", "Science", "Insects", "Colors", "Flowers", "Musical Instruments"
];

export default function GameSetup({ onStartGame, isDarkMode }: GameSetupProps) {
  const [mode, setMode] = useState<GameMode>("atlas");
  const [subMode, setSubMode] = useState<SubMode>("country-state");
  const [vsAI, setVsAI] = useState<boolean>(true);
  const [aiLevel, setAiLevel] = useState<AILevel>("medium");
  const [autoGenerate, setAutoGenerate] = useState<boolean>(false);

  // P1/P2 Selected Countries (for Country-State matching)
  const [p1Country, setP1Country] = useState("United States");
  const [p2Country, setP2Country] = useState("India");

  // P1/P2 Selected States (for State-District matching)
  const [p1StateCountry, setP1StateCountry] = useState("United States");
  const [p1State, setP1State] = useState("California");

  const [p2StateCountry, setP2StateCountry] = useState("India");
  const [p2State, setP2State] = useState("Karnataka");

  // Player Profiles
  const [p1Name, setP1Name] = useState("Player 1");
  const [p2Name, setP2Name] = useState("AI Smarty");

  // Avatars
  const [p1AvatarIdx, setP1AvatarIdx] = useState(0);
  const [p2AvatarIdx, setP2AvatarIdx] = useState(1);

  // Vocab Categories
  const [p1WordCat, setP1WordCat] = useState("Animals");
  const [p2WordCat, setP2WordCat] = useState("Fruits");

  // Custom Categories
  const [p1CustomCat, setP1CustomCat] = useState("Programming Languages");
  const [p2CustomCat, setP2CustomCat] = useState("Chemical Elements");

  // Synchronize dropdown helpers
  useEffect(() => {
    if (p1StateCountry === "random") {
      setP1State("random");
      return;
    }
    const country = GEO_COUNTRIES.find((c) => c.name === p1StateCountry);
    if (country && country.states.length > 0) {
      if (p1State === "random" || !country.states.some((s) => s.name === p1State)) {
        setP1State(country.states[0].name);
      }
    }
  }, [p1StateCountry, p1State]);

  useEffect(() => {
    if (p2StateCountry === "random") {
      setP2State("random");
      return;
    }
    const country = GEO_COUNTRIES.find((c) => c.name === p2StateCountry);
    if (country && country.states.length > 0) {
      if (p2State === "random" || !country.states.some((s) => s.name === p2State)) {
        setP2State(country.states[0].name);
      }
    }
  }, [p2StateCountry, p2State]);

  const handleModeChange = (newMode: GameMode) => {
    playSelectSound();
    setMode(newMode);
    if (newMode === "atlas") {
      setSubMode("country-state");
    } else {
      setSubMode(null);
    }
  };

  const handleVsAIChange = (ai: boolean) => {
    playSelectSound();
    setVsAI(ai);
    if (ai) {
      setP2Name("AI Smarty");
    } else {
      setP2Name("Player 2");
    }
  };

  const handleStart = () => {
    playSuccessSound();

    const p1Avatar = PRESET_AVATARS[p1AvatarIdx];
    const p2Avatar = PRESET_AVATARS[p2AvatarIdx];

    let p1Category = "";
    let p2Category = "";

    let finalAuto = autoGenerate;

    if (mode === "atlas") {
      if (autoGenerate) {
        if (subMode === "country-state") {
          // Picks 2 random distinct countries
          const shuffled = [...GEO_COUNTRIES].sort(() => 0.5 - Math.random());
          p1Category = shuffled[0].name;
          p2Category = shuffled[1].name;
        } else {
          // Picks 2 random distinct states from any countries
          const allStates: { stateName: string; countryName: string }[] = [];
          GEO_COUNTRIES.forEach((c) => {
            c.states.forEach((s) => {
              allStates.push({ stateName: s.name, countryName: c.name });
            });
          });
          const shuffledStates = allStates.sort(() => 0.5 - Math.random());
          p1Category = shuffledStates[0].stateName;
          p2Category = shuffledStates[1].stateName;
        }
      } else {
        if (subMode === "country-state") {
          if (p1Country === "random" && p2Country === "random") {
            const shuffled = [...GEO_COUNTRIES].sort(() => 0.5 - Math.random());
            p1Category = shuffled[0].name;
            p2Category = shuffled[1].name;
          } else if (p1Country === "random") {
            const available = GEO_COUNTRIES.filter((c) => c.name !== p2Country);
            const randomChoice = available[Math.floor(Math.random() * available.length)];
            p1Category = randomChoice.name;
            p2Category = p2Country;
          } else if (p2Country === "random") {
            const available = GEO_COUNTRIES.filter((c) => c.name !== p1Country);
            const randomChoice = available[Math.floor(Math.random() * available.length)];
            p1Category = p1Country;
            p2Category = randomChoice.name;
          } else {
            p1Category = p1Country;
            p2Category = p2Country;
          }
        } else {
          // state-district submode
          let resolvedP1Country = p1StateCountry;
          let resolvedP2Country = p2StateCountry;

          if (p1StateCountry === "random" && p2StateCountry === "random") {
            const shuffled = [...GEO_COUNTRIES].sort(() => 0.5 - Math.random());
            resolvedP1Country = shuffled[0].name;
            resolvedP2Country = shuffled[1].name;
          } else if (p1StateCountry === "random") {
            const available = GEO_COUNTRIES.filter((c) => c.name !== p2StateCountry);
            const randomChoice = available[Math.floor(Math.random() * available.length)];
            resolvedP1Country = randomChoice?.name || "United States";
          } else if (p2StateCountry === "random") {
            const available = GEO_COUNTRIES.filter((c) => c.name !== p1StateCountry);
            const randomChoice = available[Math.floor(Math.random() * available.length)];
            resolvedP2Country = randomChoice?.name || "India";
          }

          let resolvedP1State = p1State;
          let resolvedP2State = p2State;

          const p1CountryObj = GEO_COUNTRIES.find((c) => c.name === resolvedP1Country);
          const p2CountryObj = GEO_COUNTRIES.find((c) => c.name === resolvedP2Country);

          if (p1State === "random" || p1StateCountry === "random") {
            if (p1CountryObj && p1CountryObj.states.length > 0) {
              const randomChoice = p1CountryObj.states[Math.floor(Math.random() * p1CountryObj.states.length)];
              resolvedP1State = randomChoice.name;
            } else {
              resolvedP1State = "California";
            }
          }

          if (p2State === "random" || p2StateCountry === "random") {
            if (p2CountryObj && p2CountryObj.states.length > 0) {
              let statesPool = p2CountryObj.states;
              if (resolvedP1Country === resolvedP2Country && statesPool.length > 1) {
                statesPool = statesPool.filter((s) => s.name !== resolvedP1State);
              }
              const randomChoice = statesPool[Math.floor(Math.random() * statesPool.length)];
              resolvedP2State = randomChoice.name;
            } else {
              resolvedP2State = "Karnataka";
            }
          }

          p1Category = resolvedP1State;
          p2Category = resolvedP2State;
        }
      }
    } else if (mode === "word") {
      let resolvedP1Cat = p1WordCat;
      let resolvedP2Cat = p2WordCat;

      if (p1WordCat === "random" && p2WordCat === "random") {
        const shuffled = [...ALL_WORD_CATEGORIES].sort(() => 0.5 - Math.random());
        resolvedP1Cat = shuffled[0];
        resolvedP2Cat = shuffled[1];
      } else if (p1WordCat === "random") {
        const available = ALL_WORD_CATEGORIES.filter((c) => c !== p2WordCat);
        resolvedP1Cat = available[Math.floor(Math.random() * available.length)];
      } else if (p2WordCat === "random") {
        const available = ALL_WORD_CATEGORIES.filter((c) => c !== p1WordCat);
        resolvedP2Cat = available[Math.floor(Math.random() * available.length)];
      }

      p1Category = resolvedP1Cat;
      p2Category = resolvedP2Cat;
    } else {
      p1Category = p1CustomCat.trim() || "Custom Category A";
      p2Category = p2CustomCat.trim() || "Custom Category B";
    }

    const player1: Player = {
      id: 1,
      name: p1Name.trim() || "Player 1",
      category: p1Category,
      avatar: p1Avatar.char,
      score: 0,
      color: p1Avatar.color,
      textColor: p1Avatar.textColor,
      borderColor: p1Avatar.borderColor,
      gradient: p1Avatar.gradient,
    };

    const player2: Player = {
      id: 2,
      name: vsAI ? `${p2Name} (AI)` : (p2Name.trim() || "Player 2"),
      category: p2Category,
      avatar: vsAI ? "🤖" : p2Avatar.char,
      score: 0,
      color: vsAI ? "bg-purple-600" : p2Avatar.color,
      textColor: vsAI ? "text-purple-600" : p2Avatar.textColor,
      borderColor: vsAI ? "border-purple-500" : p2Avatar.borderColor,
      gradient: vsAI ? "from-purple-500 to-indigo-700 shadow-purple-200" : p2Avatar.gradient,
    };

    onStartGame({
      mode,
      subMode,
      aiLevel,
      vsAI,
      player1,
      player2,
      autoGenerate: finalAuto,
    });
  };

  const selectWordPreset = (p1: string, p2: string) => {
    playClickSound();
    setP1WordCat(p1);
    setP2WordCat(p2);
  };

  function playSuccessSound() {
    import("../lib/sound").then((m) => m.playSuccessSound());
  }

  return (
    <div id="game-setup-screen" className="max-w-[1360px] mx-auto py-6 px-6 lg:px-12">
      {/* Title */}
      <div className="text-center mb-10 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-block mb-3"
        >
          <span className="px-5 py-1.5 bg-slate-900 border-2 border-slate-900 dark:border-slate-700 text-amber-400 font-black text-xs uppercase tracking-widest shadow-[3px_3px_0px_0px_rgba(79,70,229,1)] rounded-full">
            🧠 INTELLECTUAL MATCHMAKING
          </span>
        </motion.div>

        <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white leading-[0.85] tracking-tighter italic uppercase mt-2">
          GRID CONFIGURATION
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mt-3 max-w-md">
          Align your subject domains, configure the challenger, and claim total cognitive supremacy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* LEFT COLUMN */}
        <div className="md:col-span-2 space-y-8">
          {/* 1. Game Mode Card */}
          <div className="bg-white dark:bg-slate-900 border-4 border-slate-900 p-6 rounded-3xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]">
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2 mb-6">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              1. Choose Game Mode
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                id="btn-mode-atlas"
                onClick={() => handleModeChange("atlas")}
                className={`p-4 rounded-2xl border-4 text-left transition-all cursor-pointer ${
                  mode === "atlas"
                    ? "border-slate-900 bg-indigo-600 dark:bg-indigo-500 text-white shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] font-black"
                    : "border-slate-900 dark:border-slate-750 bg-indigo-50 dark:bg-slate-800 text-indigo-950 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-slate-750 hover:scale-[1.01] shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.4)]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <Globe className={`w-6 h-6 ${mode === "atlas" ? "text-white" : "text-indigo-600 dark:text-indigo-400"}`} />
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 dark:bg-slate-800 text-indigo-300">
                    Geo
                  </span>
                </div>
                <div className="font-black text-sm uppercase tracking-tight">Atlas Drag-Drop</div>
                <div className="text-[11px] mt-1 font-bold leading-normal opacity-85">
                  Country-State or State-District pairs.
                </div>
              </button>

              <button
                id="btn-mode-word"
                onClick={() => handleModeChange("word")}
                className={`p-4 rounded-2xl border-4 text-left transition-all cursor-pointer ${
                  mode === "word"
                    ? "border-slate-900 bg-emerald-600 dark:bg-emerald-500 text-white shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] font-black"
                    : "border-slate-900 dark:border-slate-750 bg-emerald-50 dark:bg-slate-800 text-emerald-950 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-slate-750 hover:scale-[1.01] shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.4)]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <List className={`w-6 h-6 ${mode === "word" ? "text-white" : "text-emerald-600 dark:text-emerald-400"}`} />
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 dark:bg-slate-800 text-indigo-300">
                    Vocab
                  </span>
                </div>
                <div className="font-black text-sm uppercase tracking-tight">Word Mode</div>
                <div className="text-[11px] mt-1 font-bold leading-normal opacity-85">
                  Animals, Fruits, Science & more presets.
                </div>
              </button>

              <button
                id="btn-mode-custom"
                onClick={() => handleModeChange("custom")}
                className={`p-4 rounded-2xl border-4 text-left transition-all cursor-pointer ${
                  mode === "custom"
                    ? "border-slate-900 bg-purple-600 dark:bg-purple-500 text-white shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] font-black"
                    : "border-slate-900 dark:border-slate-750 bg-purple-50 dark:bg-slate-800 text-purple-950 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-slate-750 hover:scale-[1.01] shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.4)]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <PlusCircle className={`w-6 h-6 ${mode === "custom" ? "text-white" : "text-purple-600 dark:text-purple-400"}`} />
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 dark:bg-slate-800 text-indigo-300">
                    DIY
                  </span>
                </div>
                <div className="font-black text-sm uppercase tracking-tight">Custom Mode</div>
                <div className="text-[11px] mt-1 font-bold leading-normal opacity-85">
                  Type in your own favorite categories!
                </div>
              </button>
            </div>

            {/* Custom configurations inside Mode */}
            <div className="mt-6 pt-5 border-t-2 border-slate-200 dark:border-slate-800">
              {mode === "atlas" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                      Select Sub-Mode
                    </span>

                    {/* Auto generated option toggle */}
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setAutoGenerate(!autoGenerate);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border-2 text-xs font-black uppercase transition-all cursor-pointer ${
                        autoGenerate
                          ? "bg-emerald-500 text-white border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                          : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>Auto-Generate: {autoGenerate ? "ON 🎲" : "OFF"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      id="btn-atlas-country-state"
                      onClick={() => {
                        playClickSound();
                        setSubMode("country-state");
                      }}
                      className={`p-3.5 rounded-xl border-2 font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                        subMode === "country-state"
                          ? "border-slate-900 bg-amber-400 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)]"
                          : "border-slate-900 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750 hover:border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]"
                      }`}
                    >
                      🗺️ Country – State
                    </button>
                    <button
                      id="btn-atlas-state-district"
                      onClick={() => {
                        playClickSound();
                        setSubMode("state-district");
                      }}
                      className={`p-3.5 rounded-xl border-2 font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                        subMode === "state-district"
                          ? "border-slate-900 bg-amber-400 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)]"
                          : "border-slate-900 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750 hover:border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]"
                      }`}
                    >
                      🏙️ State – District / City
                    </button>
                  </div>

                  {autoGenerate ? (
                    <div className="bg-emerald-50 dark:bg-slate-900 border-2 border-dashed border-emerald-300 dark:border-slate-700 rounded-2xl p-5 text-center space-y-2">
                      <span className="text-2xl">🎲</span>
                      <h4 className="text-sm font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-wide">
                        AUTO-GENERATION IS ACTIVE
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold leading-relaxed">
                        The arena will automatically select 2 completely random, highly educational territories and populate the matching blocks pool upon launch!
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Sub-mode 1: Country - State Selector */}
                      {subMode === "country-state" && (
                        <div className="bg-slate-100 dark:bg-slate-950 border-4 border-indigo-600 dark:border-indigo-500 rounded-3xl p-5 space-y-4 shadow-[4px_4px_0px_0px_rgba(79,70,229,0.3)]">
                          <div className="text-xs font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest text-center border-b-2 border-dashed border-indigo-200 dark:border-indigo-900/40 pb-2">
                            🌍 Choose Your Battleground Countries
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-black uppercase text-slate-900 dark:text-slate-100 mb-1.5">
                                Player 1 Country
                              </label>
                              <select
                                id="select-p1-country"
                                value={p1Country}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  playClickSound();
                                  setP1Country(val);
                                  if (val !== "random" && val === p2Country) {
                                    const fallback = GEO_COUNTRIES.find((c) => c.name !== val);
                                    if (fallback) setP2Country(fallback.name);
                                  }
                                }}
                                className="w-full text-xs p-3 bg-white dark:bg-slate-900 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-black uppercase tracking-tight focus:outline-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                              >
                                <option value="random" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">🎲 Random Country</option>
                                {GEO_COUNTRIES.map((c) => (
                                  <option key={c.name} value={c.name} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                                    {c.flag} {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-black uppercase text-slate-900 dark:text-slate-100 mb-1.5">
                                Player 2 / AI Country
                              </label>
                              <select
                                id="select-p2-country"
                                value={p2Country}
                                onChange={(e) => {
                                  playClickSound();
                                  setP2Country(e.target.value);
                                }}
                                className="w-full text-xs p-3 bg-white dark:bg-slate-900 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-black uppercase tracking-tight focus:outline-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                              >
                                <option value="random" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">🎲 Random Country</option>
                                {GEO_COUNTRIES.filter((c) => c.name !== p1Country).map((c) => (
                                  <option key={c.name} value={c.name} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                                    {c.flag} {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Sub-mode 2: State - District Selector */}
                      {subMode === "state-district" && (
                        <div className="bg-amber-100/90 dark:bg-amber-950/20 border-4 border-slate-900 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-[4px_4px_0px_0px_rgba(245,158,11,0.3)]">
                          <div className="text-xs font-black text-amber-950 dark:text-amber-400 uppercase tracking-widest text-center border-b-2 border-dashed border-amber-250 dark:border-amber-900/50 pb-2">
                            🏙️ Choose Your Battleground States
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Player 1 State Selector */}
                            <div className="space-y-2.5 border-r-0 sm:border-r-2 border-slate-300 dark:border-slate-800 pr-0 sm:pr-4">
                              <span className="text-[10px] font-black uppercase text-indigo-700 dark:text-indigo-400 block mb-2">
                                PLAYER 1 DISTRICT SOURCE
                              </span>
                              <div>
                                <label className="block text-[10px] font-black text-slate-900 dark:text-slate-200 uppercase mb-1.5">
                                  P1 Country
                                </label>
                                <select
                                  value={p1StateCountry}
                                  onChange={(e) => {
                                    playClickSound();
                                    setP1StateCountry(e.target.value);
                                  }}
                                  className="w-full text-xs p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-955 dark:text-white font-black uppercase shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-750 focus:outline-none transition-all"
                                >
                                  <option value="random" className="bg-white dark:bg-slate-800 text-slate-950 dark:text-white">🎲 Random Country</option>
                                  {GEO_COUNTRIES.map((c) => (
                                    <option key={c.name} value={c.name} className="bg-white dark:bg-slate-800 text-slate-950 dark:text-white">
                                      {c.flag} {c.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] font-black text-slate-900 dark:text-slate-200 uppercase mb-1.5">
                                  P1 State (Provides Districts)
                                </label>
                                <select
                                  value={p1State}
                                  onChange={(e) => {
                                    playClickSound();
                                    setP1State(e.target.value);
                                  }}
                                  className="w-full text-xs p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-955 dark:text-white font-black uppercase shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-750 focus:outline-none transition-all"
                                >
                                  <option value="random" className="bg-white dark:bg-slate-800 text-slate-950 dark:text-white">🎲 Random State</option>
                                  {p1StateCountry !== "random" &&
                                    (GEO_COUNTRIES.find((c) => c.name === p1StateCountry)?.states || []).map((s) => (
                                      <option key={s.name} value={s.name} className="bg-white dark:bg-slate-800 text-slate-950 dark:text-white">
                                        📍 {s.name}
                                      </option>
                                    ))
                                  }
                                </select>
                              </div>
                            </div>

                            {/* Player 2 State Selector */}
                            <div className="space-y-2.5">
                              <span className="text-[10px] font-black uppercase text-indigo-700 dark:text-indigo-400 block mb-2">
                                PLAYER 2 DISTRICT SOURCE
                              </span>
                              <div>
                                <label className="block text-[10px] font-black text-slate-900 dark:text-slate-200 uppercase mb-1.5">
                                  P2 Country
                                </label>
                                <select
                                  value={p2StateCountry}
                                  onChange={(e) => {
                                    playClickSound();
                                    setP2StateCountry(e.target.value);
                                  }}
                                  className="w-full text-xs p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-955 dark:text-white font-black uppercase shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-750 focus:outline-none transition-all"
                                >
                                  <option value="random" className="bg-white dark:bg-slate-800 text-slate-950 dark:text-white">🎲 Random Country</option>
                                  {GEO_COUNTRIES.map((c) => (
                                    <option key={c.name} value={c.name} className="bg-white dark:bg-slate-800 text-slate-955 dark:text-white">
                                      {c.flag} {c.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] font-black text-slate-900 dark:text-slate-200 uppercase mb-1.5">
                                  P2 State (Provides Districts)
                                </label>
                                <select
                                  value={p2State}
                                  onChange={(e) => {
                                    playClickSound();
                                    setP2State(e.target.value);
                                  }}
                                  className="w-full text-xs p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-955 dark:text-white font-black uppercase shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-750 focus:outline-none transition-all"
                                >
                                  <option value="random" className="bg-white dark:bg-slate-800 text-slate-950 dark:text-white">🎲 Random State</option>
                                  {p2StateCountry !== "random" &&
                                    (GEO_COUNTRIES.find((c) => c.name === p2StateCountry)?.states || []).map((s) => (
                                      <option key={s.name} value={s.name} className="bg-white dark:bg-slate-800 text-slate-955 dark:text-white">
                                        📍 {s.name}
                                      </option>
                                    ))
                                  }
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {mode === "word" && (
                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                      Preset Pairs
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {WORD_PRESETS.map((p, idx) => {
                        const isSelected = p1WordCat === p.p1 && p2WordCat === p.p2;
                        return (
                          <button
                            key={idx}
                            id={`btn-word-preset-${idx}`}
                            onClick={() => selectWordPreset(p.p1, p.p2)}
                            className={`p-3 rounded-xl border-2 text-center text-xs transition-all cursor-pointer ${
                              isSelected
                                ? "border-slate-900 bg-amber-400 text-slate-950 font-black shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)]"
                                : "border-slate-900 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750 hover:border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]"
                            }`}
                          >
                            <div className="font-black uppercase tracking-tight">{p.label}</div>
                            <div className={`text-[10px] font-bold mt-0.5 uppercase ${isSelected ? "text-slate-800" : "text-slate-500 dark:text-slate-400"}`}>
                              {p.p1} VS {p.p2}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-900 dark:text-slate-200 mb-1.5">
                        P1 Category
                      </label>
                      <select
                        id="select-p1-word-cat"
                        value={p1WordCat}
                        onChange={(e) => {
                          playClickSound();
                          setP1WordCat(e.target.value);
                        }}
                        className="w-full text-xs p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-955 dark:text-white font-black uppercase shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-750 focus:outline-none transition-all"
                      >
                        <option value="random" className="bg-white dark:bg-slate-800 text-slate-955 dark:text-white">🎲 Random Category</option>
                        {ALL_WORD_CATEGORIES.map((c) => (
                          <option key={c} value={c} className="bg-white dark:bg-slate-800 text-slate-955 dark:text-white">
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-900 dark:text-slate-200 mb-1.5">
                        P2 Category
                      </label>
                      <select
                        id="select-p2-word-cat"
                        value={p2WordCat}
                        onChange={(e) => {
                          playClickSound();
                          setP2WordCat(e.target.value);
                        }}
                        className="w-full text-xs p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-955 dark:text-white font-black uppercase shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-750 focus:outline-none transition-all"
                      >
                        <option value="random" className="bg-white dark:bg-slate-800 text-slate-955 dark:text-white">🎲 Random Category</option>
                        {ALL_WORD_CATEGORIES.map((c) => (
                          <option key={c} value={c} className="bg-white dark:bg-slate-800 text-slate-955 dark:text-white">
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {mode === "custom" && (
                <div className="space-y-4">
                  <div className="bg-amber-100 dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-700 p-4 rounded-2xl">
                    <p className="text-xs text-amber-950 dark:text-amber-200 font-bold uppercase tracking-tight leading-relaxed">
                      💡 <strong>Custom Mode:</strong> Enter any custom categories. Gemini evaluates spelling, trivia, and relevance live during combat!
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1">
                        Player 1 Custom Category
                      </label>
                      <input
                        id="input-p1-custom-cat"
                        type="text"
                        value={p1CustomCat}
                        onChange={(e) => setP1CustomCat(e.target.value)}
                        placeholder="e.g. Chemical Elements"
                        className="w-full text-xs p-3 bg-white dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white font-black uppercase focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1">
                        Player 2 Custom Category
                      </label>
                      <input
                        id="input-p2-custom-cat"
                        type="text"
                        value={p2CustomCat}
                        onChange={(e) => setP2CustomCat(e.target.value)}
                        placeholder="e.g. Video Game Characters"
                        className="w-full text-xs p-3 bg-white dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white font-black uppercase focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. Choose Opponent Card */}
          <div className="bg-white dark:bg-slate-900 border-4 border-slate-900 p-6 rounded-3xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]">
            <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2 mb-6">
              <Users className="w-5 h-5 text-indigo-600" />
              2. Choose Opponent
            </h2>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <button
                id="btn-vs-ai"
                onClick={() => handleVsAIChange(true)}
                className={`p-4 rounded-2xl border-4 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                  vsAI
                    ? "border-slate-900 bg-indigo-500 text-white shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-200 hover:border-slate-900"
                }`}
              >
                <Cpu className={`w-8 h-8 mb-2 ${vsAI ? "text-white" : "text-slate-400"}`} />
                <span className="font-black text-sm uppercase tracking-tight">VS. Smart AI</span>
                <span className="text-[10px] mt-1 font-bold opacity-80">Test your wits against Gemini!</span>
              </button>

              <button
                id="btn-vs-player"
                onClick={() => handleVsAIChange(false)}
                className={`p-4 rounded-2xl border-4 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                  !vsAI
                    ? "border-slate-900 bg-indigo-500 text-white shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-200 hover:border-slate-900"
                }`}
              >
                <Users className={`w-8 h-8 mb-2 ${!vsAI ? "text-white" : "text-slate-400"}`} />
                <span className="font-black text-sm uppercase tracking-tight">Pass & Play</span>
                <span className="text-[10px] mt-1 font-bold opacity-80">Two players, same screen.</span>
              </button>
            </div>

            {vsAI && (
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border-2 border-slate-900 dark:border-slate-700 mt-4">
                <label className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 block mb-2">
                  AI Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["easy", "medium", "smart"] as AILevel[]).map((level) => (
                    <button
                      key={level}
                      id={`btn-ai-level-${level}`}
                      onClick={() => {
                        playClickSound();
                        setAiLevel(level);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all border-2 cursor-pointer ${
                        aiLevel === level
                          ? "bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                          : "bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-900"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          {/* Player 1 Details */}
          <div className="bg-white dark:bg-slate-900 border-4 border-slate-900 p-6 rounded-3xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-2xl border-2 border-slate-900 flex items-center justify-center text-2xl font-black text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] ${PRESET_AVATARS[p1AvatarIdx].color}`}>
                {PRESET_AVATARS[p1AvatarIdx].char}
              </div>
              <div className="flex-1">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                  Player 1 Name
                </span>
                <input
                  id="input-p1-name"
                  type="text"
                  value={p1Name}
                  onChange={(e) => setP1Name(e.target.value)}
                  className="text-sm font-black uppercase text-slate-900 dark:text-white bg-transparent border-b-2 border-slate-900 dark:border-slate-700 focus:outline-none w-full pb-1"
                  placeholder="Enter P1 Name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 block">
                Select Character
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_AVATARS.map((av, idx) => (
                  <button
                    key={idx}
                    id={`btn-p1-avatar-${idx}`}
                    onClick={() => {
                      playClickSound();
                      setP1AvatarIdx(idx);
                    }}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all border-2 cursor-pointer ${
                      p1AvatarIdx === idx
                        ? `${av.color} border-slate-900 scale-105 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]`
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-900 bg-slate-50 dark:bg-slate-800"
                    }`}
                  >
                    {av.char}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Player 2 Details */}
          <div className="bg-white dark:bg-slate-900 border-4 border-slate-900 p-6 rounded-3xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]">
            {vsAI ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl border-2 border-slate-900 bg-purple-600 flex items-center justify-center text-2xl font-black text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                    🤖
                  </div>
                  <div className="flex-1">
                    <span className="text-[9px] font-black text-purple-500 uppercase tracking-wider block">
                      AI CHALLENGER
                    </span>
                    <input
                      id="input-ai-name"
                      type="text"
                      value={p2Name}
                      onChange={(e) => setP2Name(e.target.value)}
                      className="text-sm font-black uppercase text-slate-900 dark:text-white bg-transparent border-b-2 border-slate-900 dark:border-slate-700 focus:outline-none w-full pb-1"
                      placeholder="AI Name"
                    />
                  </div>
                </div>
                <div className="p-3 bg-amber-100 dark:bg-slate-800 border border-slate-900 dark:border-slate-700 rounded-xl">
                  <p className="text-[11px] text-amber-955 dark:text-amber-200 font-bold uppercase tracking-tight leading-normal">
                    🤖 AI Opponent ready. Powered by real-time strategic retrieval & cognitive models.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl border-2 border-slate-900 flex items-center justify-center text-2xl font-black text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] ${PRESET_AVATARS[p2AvatarIdx].color}`}>
                    {PRESET_AVATARS[p2AvatarIdx].char}
                  </div>
                  <div className="flex-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                      Player 2 Name
                    </span>
                    <input
                      id="input-p2-name"
                      type="text"
                      value={p2Name}
                      onChange={(e) => setP2Name(e.target.value)}
                      className="text-sm font-black uppercase text-slate-900 dark:text-white bg-transparent border-b-2 border-slate-900 dark:border-slate-700 focus:outline-none w-full pb-1"
                      placeholder="Enter P2 Name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 block">
                    Select Character
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {PRESET_AVATARS.map((av, idx) => (
                      <button
                        key={idx}
                        id={`btn-p2-avatar-${idx}`}
                        disabled={p1AvatarIdx === idx}
                        onClick={() => {
                          playClickSound();
                          setP2AvatarIdx(idx);
                        }}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all border-2 cursor-pointer ${
                          p1AvatarIdx === idx ? "opacity-20 cursor-not-allowed" : ""
                        } ${
                          p2AvatarIdx === idx
                            ? `${av.color} border-slate-900 scale-105 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]`
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-900 bg-slate-50 dark:bg-slate-800"
                        }`}
                      >
                        {av.char}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* START BUTTON */}
          <motion.button
            id="btn-start-game"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleStart}
            className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-black py-4.5 px-6 border-4 border-slate-900 dark:border-slate-700 rounded-2xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] flex items-center justify-center gap-2 text-lg uppercase tracking-tight transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            Enter Arena
          </motion.button>
        </div>
      </div>
    </div>
  );
}
