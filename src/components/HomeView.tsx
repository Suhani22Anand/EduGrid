import React from "react";
import { motion } from "motion/react";
import { Sparkles, Play, Award, HelpCircle, Star, Quote } from "lucide-react";
import RulesSection from "./RulesSection";

interface HomeViewProps {
  onEnterArena: () => void;
  isDarkMode: boolean;
  playClickSound: () => void;
}

const TESTIMONIALS = [
  {
    quote: "EduGrid turned our boring geography classes into an absolute arena of competitive learning! My students literally beg to play.",
    author: "Mrs. Clara Higgins",
    role: "Middle School Geography Educator",
    avatar: "👩‍🏫",
    stars: 5,
  },
  {
    quote: "The drag-and-drop Atlas mode is brilliant! Choosing states and cities on the clock keeps me and my kids extremely sharp.",
    author: "Rajesh K.",
    role: "Parent of 2 & Quiz Enthusiast",
    avatar: "🧔",
    stars: 5,
  },
  {
    quote: "A majestic integration of classic Tic-Tac-Toe and deep cognitive recall. The instant AI feedback is incredibly educational.",
    author: "Dr. Evelyn Vance",
    role: "Cognitive Scientist",
    avatar: "🔬",
    stars: 5,
  },
];

export default function HomeView({ onEnterArena, isDarkMode, playClickSound }: HomeViewProps) {
  const brandLetters = "EduGrid".split("");

  return (
    <div className="max-w-[1360px] mx-auto py-8 px-6 lg:px-12 space-y-20 relative">

      {/* HERO SECTION */}
      <section className="text-center flex flex-col items-center justify-center space-y-6 pt-6 relative z-10 perspective-1000">
        {/* Hover-Animated Title */}
        <div className="flex justify-center items-center gap-1 cursor-default select-none py-2">
          {brandLetters.map((char, idx) => (
            <motion.span
              key={idx}
              whileHover={{
                scale: 1.3,
                rotate: idx % 2 === 0 ? 12 : -12,
                y: -10,
                z: 30,
              }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              className={`inline-block text-6xl sm:text-8xl font-black italic uppercase tracking-tighter preserve-3d ${
                idx < 3
                  ? "text-[#7c86ff]"
                  : "text-[#ffb900]"
              }`}
            >
              {char}
            </motion.span>
          ))}
        </div>

        {/* ONE PIXEL TRANSITION GRAPHIC WITH CENTRAL 3D ROTATING CUBE */}
        <div className="w-full max-w-lg relative flex items-center justify-center my-6 h-28 select-none">
          {/* Main 1px line */}
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-slate-900/30 dark:via-white/25 to-transparent relative">
            {/* Animated sliding 1px high light block */}
            <motion.div
              initial={{ left: "-30%" }}
              animate={{ left: "130%" }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute top-0 h-[1px] w-24 bg-gradient-to-r from-transparent via-indigo-500 dark:via-indigo-400 to-transparent"
            />
            {/* Opposing sliding 1px high light block */}
            <motion.div
              initial={{ right: "-30%" }}
              animate={{ right: "130%" }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.2
              }}
              className="absolute top-0 h-[1px] w-20 bg-gradient-to-r from-transparent via-amber-400 dark:via-amber-400 to-transparent"
            />
          </div>

          {/* Left diamond node */}
          <div className="absolute left-0 w-2 h-2 bg-indigo-500 dark:bg-indigo-400 border-2 border-slate-900 rounded-sm rotate-45 z-10 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" />

          {/* Central 3D Rotating Cube */}
          <div className="absolute flex items-center justify-center z-20 perspective-1000">
            <motion.div
              animate={{
                rotateX: [0, 360],
                rotateY: [0, 360],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: "linear"
              }}
              whileHover={{ scale: 1.15 }}
              className="w-14 h-14 preserve-3d relative cursor-pointer"
            >
              {/* Front */}
              <div className="absolute inset-0 bg-indigo-500/10 dark:bg-indigo-500/20 border-2 border-indigo-500 dark:border-indigo-450 rounded-xl flex items-center justify-center text-xl shadow-[0_0_10px_rgba(99,102,241,0.2)]" style={{ transform: "translateZ(28px)" }}>
                🗺️
              </div>
              {/* Back */}
              <div className="absolute inset-0 bg-amber-400/10 dark:bg-amber-400/20 border-2 border-amber-400 dark:border-amber-450 rounded-xl flex items-center justify-center text-xl shadow-[0_0_10px_rgba(251,191,36,0.2)]" style={{ transform: "rotateY(180deg) translateZ(28px)" }}>
                🔤
              </div>
              {/* Left */}
              <div className="absolute inset-0 bg-indigo-400/10 dark:bg-indigo-400/20 border-2 border-indigo-400 dark:border-indigo-350 rounded-xl flex items-center justify-center text-xl shadow-[0_0_10px_rgba(129,140,248,0.2)]" style={{ transform: "rotateY(-90deg) translateZ(28px)" }}>
                📍
              </div>
              {/* Right */}
              <div className="absolute inset-0 bg-pink-500/10 dark:bg-pink-500/20 border-2 border-pink-500 dark:border-pink-450 rounded-xl flex items-center justify-center text-xl shadow-[0_0_10px_rgba(236,72,153,0.2)]" style={{ transform: "rotateY(90deg) translateZ(28px)" }}>
                🧠
              </div>
              {/* Top */}
              <div className="absolute inset-0 bg-amber-300/10 dark:bg-amber-300/20 border-2 border-amber-300 rounded-xl flex items-center justify-center text-xl shadow-[0_0_10px_rgba(252,211,77,0.2)]" style={{ transform: "rotateX(-90deg) translateZ(28px)" }}>
                🎲
              </div>
              {/* Bottom */}
              <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-500/20 border-2 border-emerald-500 rounded-xl flex items-center justify-center text-xl shadow-[0_0_10px_rgba(16,185,129,0.2)]" style={{ transform: "rotateX(90deg) translateZ(28px)" }}>
                🎓
              </div>
            </motion.div>
          </div>

          {/* Right diamond node */}
          <div className="absolute right-0 w-2 h-2 bg-amber-400 border-2 border-slate-900 rounded-sm rotate-45 z-10 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" />
        </div>

        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base font-bold uppercase tracking-wide max-w-xl leading-relaxed">
          Where cognitive strategy meets the legendary Tic-Tac-Toe. Put your geographical and vocabulary knowledge to the test in real-time battles!
        </p>

        {/* CTA Arena Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center items-center">
          <motion.button
            whileHover={{ scale: 1.05, y: -3, z: 10 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              playClickSound();
              onEnterArena();
            }}
            className="px-8 py-4.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black border-4 border-slate-900 rounded-2xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] flex items-center gap-2.5 text-lg uppercase tracking-tight transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            Enter Play Arena
          </motion.button>

          <button
            onClick={() => {
              playClickSound();
              const el = document.getElementById("rules-section-component");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-6 py-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-black border-4 border-slate-900 rounded-2xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center gap-2 text-sm uppercase tracking-wider transition-all cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-indigo-500" />
            Learn Rules First
          </button>
        </div>
      </section>

      {/* THREE BENTO CAPABILITIES */}
      <motion.section
        initial={{ opacity: 0, y: 50, rotateX: 12, transformPerspective: 1000 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10"
      >
        <div className="bg-white dark:bg-slate-900 border-4 border-slate-900 p-6 rounded-3xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] hover:-translate-y-1 transition-all flex flex-col justify-between group">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 border-2 border-slate-900 flex items-center justify-center text-white font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] group-hover:scale-110 transition-transform">
            🗺️
          </div>
          <div className="mt-4">
            <h4 className="text-base font-black text-slate-900 dark:text-white uppercase">Atlas Battle</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-bold leading-relaxed mt-1">
              Drag-and-drop countries, states, or local district blocks directly onto the 3x3 board to claim your spaces.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border-4 border-slate-900 p-6 rounded-3xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] hover:-translate-y-1 transition-all flex flex-col justify-between group">
          <div className="w-10 h-10 rounded-xl bg-amber-400 border-2 border-slate-900 flex items-center justify-center text-slate-900 font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] group-hover:scale-110 transition-transform">
            🤖
          </div>
          <div className="mt-4">
            <h4 className="text-base font-black text-slate-900 dark:text-white uppercase">Adaptive AI Duel</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-bold leading-relaxed mt-1">
              Compete offline against our customized Gemini AI with three distinct levels of intelligence, packed with live trivia.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border-4 border-slate-900 p-6 rounded-3xl shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] hover:-translate-y-1 transition-all flex flex-col justify-between group">
          <div className="w-10 h-10 rounded-xl bg-pink-500 border-2 border-slate-900 flex items-center justify-center text-white font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] group-hover:scale-110 transition-transform">
            🧠
          </div>
          <div className="mt-4">
            <h4 className="text-base font-black text-slate-900 dark:text-white uppercase">Knowledge Locker</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-bold leading-relaxed mt-1">
              Successful matches save geographical facts and verified vocab items directly to your personal Knowledge Vault.
            </p>
          </div>
        </div>
      </motion.section>

      {/* RULES SECTION (EMBEDDED) */}
      <motion.section
        initial={{ opacity: 0, y: 50, rotateX: -8, transformPerspective: 1000 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="space-y-4 relative z-10"
      >
        <div className="text-center">
          <h3 className="text-2xl font-black uppercase text-slate-900 dark:text-white">The Rules of Engagement</h3>
          <p className="text-xs text-slate-500 uppercase font-black tracking-wider mt-1">Simple to learn, incredibly rich to master</p>
        </div>
        <RulesSection />
      </motion.section>

      {/* TESTIMONIALS SECTION */}
      <motion.section
        initial={{ opacity: 0, scale: 0.95, y: 40 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="space-y-6 relative z-10"
      >
        <div className="text-center">
          <span className="text-xs text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-widest block">COMMUNITY LOVE</span>
          <h3 className="text-3xl font-black uppercase text-slate-900 dark:text-white mt-1">What Educators & Players Say</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.03, rotateY: idx % 2 === 0 ? 3 : -3 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="bg-white dark:bg-slate-900 border-4 border-slate-900 rounded-3xl p-6 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] flex flex-col justify-between relative overflow-hidden preserve-3d"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(t.stars)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-500" />
                ))}
              </div>

              {/* Quote text */}
              <p className="text-xs text-slate-700 dark:text-slate-200 font-bold leading-relaxed italic relative z-10">
                "{t.quote}"
              </p>

              {/* Author Info */}
              <div className="flex items-center gap-3 mt-6 pt-4 border-t-2 border-slate-100 dark:border-slate-800">
                <div className="w-10 h-10 rounded-full border-2 border-slate-900 flex items-center justify-center text-lg bg-indigo-50 dark:bg-slate-800">
                  {t.avatar}
                </div>
                <div>
                  <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase">{t.author}</h5>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide leading-none mt-0.5">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* FINAL CALL TO ACTION FOOTER */}
      <motion.section
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="bg-indigo-600 text-white rounded-3xl border-4 border-slate-900 p-8 text-center space-y-6 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] hover:shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] transition-all relative overflow-hidden z-10"
      >
        <div className="absolute top-0 right-0 p-8 text-indigo-400 opacity-20 transform translate-x-4 -translate-y-4 font-mono select-none pointer-events-none text-3xl">
          🌎 🏙️ 🧠
        </div>

        <h3 className="text-3xl sm:text-4xl font-black uppercase tracking-tight italic">
          Ready to climb the academic leaderboard?
        </h3>
        <p className="text-xs sm:text-sm font-bold uppercase tracking-wide max-w-lg mx-auto text-indigo-100">
          Unlock the Grandmaster rank, collect rare achievement badges, and secure your place on the EduGrid high-scores!
        </p>

        <button
          onClick={() => {
            playClickSound();
            onEnterArena();
          }}
          className="px-8 py-4 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black border-2 border-slate-900 rounded-xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] text-sm uppercase tracking-wider transition-all cursor-pointer mx-auto block"
        >
          Begin Matchmaking Now
        </button>
      </motion.section>
    </div>
  );
}
