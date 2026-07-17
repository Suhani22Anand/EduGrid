import React, { useState, useEffect } from "react";
import { GameMode, SubMode, AILevel, Player, CellState, KnowledgeItem, GameHistory } from "./types";
import GameSetup from "./components/GameSetup";
import GameBoard from "./components/GameBoard";
import ScoreBoard from "./components/ScoreBoard";
import ReviewModal from "./components/ReviewModal";
import RulesSection from "./components/RulesSection";
import HomeView from "./components/HomeView";
import { GEO_COUNTRIES, DECOY_STATES, DECOY_DISTRICTS } from "./lib/geoData";
import { WORD_CATEGORIES_DATA, FALLBACK_WORD_BLOCKS, DECOY_WORDS } from "./lib/wordData";
import {
  playSelectSound,
  playSuccessSound,
  playFailureSound,
  playWinSound,
  playDrawSound,
  playClickSound,
  setMuted,
  getMuted,
} from "./lib/sound";
import {
  BookOpen,
  Volume2,
  VolumeX,
  RotateCcw,
  Trophy,
  History,
  Sparkles,
  HelpCircle,
  GraduationCap,
  ListRestart,
  ArrowRight,
  Sun,
  Moon,
  LogOut,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth, db, signInAnonymously, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "./lib/firebase";
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, onSnapshot, getDocFromServer } from "firebase/firestore";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}


const WINNING_COMBOS = [
  [0, 1, 2], // rows
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6], // columns
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8], // diagonals
  [2, 4, 6],
];

// Available blocks generator for Atlas and Word Modes
const initializeBlocks = (
  mode: GameMode,
  subMode: SubMode,
  cat1: string,
  cat2: string
): any[] => {
  if (mode !== "atlas") {
    const c1 = cat1.trim().toLowerCase();
    const c2 = cat2.trim().toLowerCase();

    const p1Pool = WORD_CATEGORIES_DATA[c1] || FALLBACK_WORD_BLOCKS;
    const p2Pool = WORD_CATEGORIES_DATA[c2] || FALLBACK_WORD_BLOCKS;

    // Shuffle and pick 5 words for Player 1
    const shuffledP1 = [...p1Pool].sort(() => 0.5 - Math.random());
    const blocksA = shuffledP1.slice(0, 5).map((w, index) => ({
      id: `p1-${w.name}-${index}`,
      name: w.name,
      parent: cat1,
      fact: w.fact,
      isDecoy: false,
    }));

    // Shuffle and pick 5 words for Player 2 (ensure no duplicates)
    const shuffledP2 = [...p2Pool].sort(() => 0.5 - Math.random());
    const blocksB: any[] = [];
    for (const w of shuffledP2) {
      if (blocksB.length >= 5) break;
      if (!blocksA.some((b) => b.name.toLowerCase() === w.name.toLowerCase())) {
        blocksB.push({
          id: `p2-${w.name}-${blocksB.length}`,
          name: w.name,
          parent: cat2,
          fact: w.fact,
          isDecoy: false,
        });
      }
    }
    // Fill in if needed
    if (blocksB.length < 5) {
      for (const w of shuffledP2) {
        if (blocksB.length >= 5) break;
        blocksB.push({
          id: `p2-${w.name}-${blocksB.length}`,
          name: w.name,
          parent: cat2,
          fact: w.fact,
          isDecoy: false,
        });
      }
    }

    // Decoys
    const blocksDecoy = DECOY_WORDS.slice(0, 2).map((w, index) => ({
      id: `decoy-${w.name}-${index}`,
      name: w.name,
      parent: "Decoy",
      fact: w.fact,
      isDecoy: true,
    }));

    const combined = [...blocksA, ...blocksB, ...blocksDecoy];
    return combined.sort(() => 0.5 - Math.random());
  }

  if (subMode === "country-state") {
    const countryA = GEO_COUNTRIES.find((c) => c.name === cat1) || GEO_COUNTRIES[0];
    const countryB = GEO_COUNTRIES.find((c) => c.name === cat2) || GEO_COUNTRIES[1];

    const blocksA = countryA.states.map((s) => ({
      id: `p1-${s.name}`,
      name: s.name,
      parent: countryA.name,
      fact: s.fact,
      isDecoy: false,
    }));

    const blocksB = countryB.states.map((s) => ({
      id: `p2-${s.name}`,
      name: s.name,
      parent: countryB.name,
      fact: s.fact,
      isDecoy: false,
    }));

    const decoys = DECOY_STATES.slice(0, 2).map((d) => ({
      id: `decoy-${d.name}`,
      name: d.name,
      parent: "Decoy",
      fact: d.fact,
      isDecoy: true,
    }));

    const combined = [
      ...blocksA.slice(0, 5),
      ...blocksB.slice(0, 5),
      ...decoys,
    ];
    return combined.sort(() => 0.5 - Math.random());
  } else {
    // state-district
    let stateAObj: any = null;
    let stateBObj: any = null;

    for (const c of GEO_COUNTRIES) {
      const sa = c.states.find((s) => s.name === cat1);
      if (sa) stateAObj = sa;
      const sb = c.states.find((s) => s.name === cat2);
      if (sb) stateBObj = sb;
    }

    if (!stateAObj) stateAObj = GEO_COUNTRIES[0].states[0];
    if (!stateBObj) stateBObj = GEO_COUNTRIES[1].states[0];

    const blocksA = (stateAObj.districts || []).map((d: string) => ({
      id: `p1-${d}`,
      name: d,
      parent: stateAObj.name,
      fact: `A beautiful and prominent district/city situated within ${stateAObj.name}.`,
      isDecoy: false,
    }));

    const blocksB = (stateBObj.districts || []).map((d: string) => ({
      id: `p2-${d}`,
      name: d,
      parent: stateBObj.name,
      fact: `A beautiful and prominent district/city situated within ${stateBObj.name}.`,
      isDecoy: false,
    }));

    const decoys = DECOY_DISTRICTS.slice(0, 2).map((d) => ({
      id: `decoy-${d.name}`,
      name: d.name,
      parent: "Decoy",
      fact: d.fact,
      isDecoy: true,
    }));

    const combined = [
      ...blocksA.slice(0, 5),
      ...blocksB.slice(0, 5),
      ...decoys,
    ];
    return combined.sort(() => 0.5 - Math.random());
  }
};

export default function App() {
  // Screens (home view acts as standard landing page)
  const [view, setView] = useState<"home" | "setup" | "playing" | "ended">("home");

  // Theme support
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("edugrid_theme_mode");
      return saved === "dark";
    }
    return false;
  });

  // App configurations
  const [gameMode, setGameMode] = useState<GameMode>("atlas");
  const [subMode, setSubMode] = useState<SubMode>("country-state");
  const [aiLevel, setAiLevel] = useState<AILevel>("medium");
  const [vsAI, setVsAI] = useState(true);

  // Drag and drop blocks
  const [availableBlocks, setAvailableBlocks] = useState<any[]>([]);

  // Sound setting
  const [soundMuted, setSoundMuted] = useState(false);

  // Players
  const [player1, setPlayer1] = useState<Player | null>(null);
  const [player2, setPlayer2] = useState<Player | null>(null);
  const [activePlayerId, setActivePlayerId] = useState<1 | 2>(1);

  // Board State
  const [cells, setCells] = useState<CellState[]>([]);
  const [turnCount, setTurnCount] = useState(1);
  const [usedWords, setUsedWords] = useState<string[]>([]);

  // Win State
  const [winner, setWinner] = useState<Player | "draw" | null>(null);
  const [winningCombo, setWinningCombo] = useState<number[] | null>(null);

  // AI thinking states
  const [isAILoading, setIsAILoading] = useState(false);

  // Knowledge & Local Storage persistence
  const [knowledgeVault, setKnowledgeVault] = useState<KnowledgeItem[]>([]);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [gameHistory, setGameHistory] = useState<GameHistory[]>([]);

  // User Profile & Mock Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState("");
  const [realEmailSent, setRealEmailSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [userXP, setUserXP] = useState(150);
  const [otpTimer, setOtpTimer] = useState(60);

  useEffect(() => {
    let interval: any = null;
    if (otpSent && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [otpSent, otpTimer]);

  // Save profile changes to Cloud Firestore
  const saveToFirestore = async (fieldsToUpdate: {
    xp?: number;
    knowledgeVault?: KnowledgeItem[];
    gameHistory?: GameHistory[];
  }) => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      try {
        const userDocRef = doc(db, "users", currentUser.uid);
        await updateDoc(userDocRef, {
          ...fieldsToUpdate,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
    }
  };

  // Helper to update User XP in state, localStorage, and Firestore
  const updateUserXP = (nextXP: number) => {
    setUserXP(nextXP);
    localStorage.setItem("edugrid_user_xp", String(nextXP));
    saveToFirestore({ xp: nextXP });
  };

  // Profile lookup/creation on successful OTP or Google sign-in
  const syncProfileWithFirestore = async (verifiedUsername: string, verifiedEmail: string) => {
    try {
      setAuthLoading(true);
      let currentUid = "local_" + verifiedEmail.replace(/[^a-zA-Z0-9]/g, "");
      let isUsingFirebase = false;

      if (auth.currentUser) {
        currentUid = auth.currentUser.uid;
        isUsingFirebase = true;
      } else {
        try {
          // 1. Sign in anonymously to Firebase Auth (as a fallback)
          const authResult = await signInAnonymously(auth);
          currentUid = authResult.user.uid;
          isUsingFirebase = true;
        } catch (authErr: any) {
          console.warn("Firebase Anonymous Sign-In is restricted or disabled. Falling back to secure local-only profile mode.", authErr);
        }
      }

      if (isUsingFirebase) {
        try {
          // 2. Fetch existing profile directly by the stable currentUid
          const userDocRef = doc(db, "users", currentUid);
          const docSnap = await getDoc(userDocRef);

          if (docSnap.exists()) {
            // Found an existing profile! Load it.
            const existingData = docSnap.data();
            const loadedUsername = existingData.username || verifiedUsername;
            const loadedXP = existingData.xp !== undefined ? existingData.xp : userXP;
            const loadedVault = existingData.knowledgeVault || [];
            const loadedHistory = existingData.gameHistory || [];

            setUsername(loadedUsername);
            setUserXP(loadedXP);
            setSavedEmail(verifiedEmail);
            setEmail(verifiedEmail);
            setKnowledgeVault(loadedVault);
            setGameHistory(loadedHistory);

            localStorage.setItem("edugrid_user_username", loadedUsername);
            localStorage.setItem("edugrid_user_email", verifiedEmail);
            localStorage.setItem("edugrid_user_xp", String(loadedXP));
            localStorage.setItem("edugrid_knowledge_vault", JSON.stringify(loadedVault));
            localStorage.setItem("edugrid_game_history", JSON.stringify(loadedHistory));
          } else {
            // No profile found. Create a brand new one for this UID!
            setSavedEmail(verifiedEmail);
            setEmail(verifiedEmail);
            const newUserDocRef = doc(db, "users", currentUid);
            await setDoc(newUserDocRef, {
              username: verifiedUsername,
              email: verifiedEmail,
              xp: userXP,
              uid: currentUid,
              knowledgeVault: knowledgeVault,
              gameHistory: gameHistory,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          }
        } catch (dbErr: any) {
          console.warn("Firestore collection lookup/write failed. Falling back to local profile mode.", dbErr);
          isUsingFirebase = false;
        }
      }

      // Local-only fallback
      if (!isUsingFirebase) {
        const cachedEmail = localStorage.getItem("edugrid_user_email");
        let loadedUsername = verifiedUsername;
        let loadedXP = userXP;
        let loadedVault = knowledgeVault;
        let loadedHistory = gameHistory;

        if (cachedEmail === verifiedEmail) {
          const cachedUser = localStorage.getItem("edugrid_user_username");
          const cachedXP = localStorage.getItem("edugrid_user_xp");
          const cachedVault = localStorage.getItem("edugrid_knowledge_vault");
          const cachedHistory = localStorage.getItem("edugrid_game_history");

          if (cachedUser) loadedUsername = cachedUser;
          if (cachedXP) loadedXP = Number(cachedXP);
          if (cachedVault) {
            try { loadedVault = JSON.parse(cachedVault); } catch (_) {}
          }
          if (cachedHistory) {
            try { loadedHistory = JSON.parse(cachedHistory); } catch (_) {}
          }
        }

        setUsername(loadedUsername);
        setUserXP(loadedXP);
        setSavedEmail(verifiedEmail);
        setEmail(verifiedEmail);
        setKnowledgeVault(loadedVault);
        setGameHistory(loadedHistory);

        localStorage.setItem("edugrid_user_username", loadedUsername);
        localStorage.setItem("edugrid_user_email", verifiedEmail);
        localStorage.setItem("edugrid_user_xp", String(loadedXP));
        localStorage.setItem("edugrid_knowledge_vault", JSON.stringify(loadedVault));
        localStorage.setItem("edugrid_game_history", JSON.stringify(loadedHistory));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users`);
    } finally {
      setAuthLoading(false);
    }
  };

  // Firebase auth state state-restoration effect
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        try {
          const userDocRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.username) setUsername(data.username);
            if (data.email) {
              setSavedEmail(data.email);
              setEmail(data.email);
            }
            if (data.xp !== undefined) setUserXP(data.xp);
            if (data.knowledgeVault) {
              setKnowledgeVault(data.knowledgeVault);
              localStorage.setItem("edugrid_knowledge_vault", JSON.stringify(data.knowledgeVault));
            }
            if (data.gameHistory) {
              setGameHistory(data.gameHistory);
              localStorage.setItem("edugrid_game_history", JSON.stringify(data.gameHistory));
            }
            setIsLoggedIn(true);
            
            // Cache in localStorage too
            localStorage.setItem("edugrid_user_username", data.username);
            localStorage.setItem("edugrid_user_email", data.email);
            localStorage.setItem("edugrid_user_xp", String(data.xp));
          }
        } catch (err) {
          console.error("Failed to load user profile on auth change", err);
        }
      }
    });
    return () => unsubscribe();
  }, []);


  // Sync tailwind dark mode classes on change
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("edugrid_theme_mode", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("edugrid_theme_mode", "light");
    }
  }, [isDarkMode]);

  // Load persistence configurations
  useEffect(() => {
    // Validate Connection to Firestore on boot
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, "test", "connection"));
      } catch (error) {
        if (error instanceof Error && error.message.includes("the client is offline")) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();

    // Sound setting
    const savedMuted = localStorage.getItem("edugrid_sound_muted");
    if (savedMuted === "true") {
      setMuted(true);
      setSoundMuted(true);
    }

    // Vault
    const savedVault = localStorage.getItem("edugrid_knowledge_vault");
    if (savedVault) {
      try {
        setKnowledgeVault(JSON.parse(savedVault));
      } catch (e) {
        console.error("Failed to parse saved vault", e);
      }
    }

    // History
    const savedHistory = localStorage.getItem("edugrid_game_history");
    if (savedHistory) {
      try {
        setGameHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse saved history", e);
      }
    }

    // Load custom profile
    const savedUser = localStorage.getItem("edugrid_user_username");
    const savedEmailVal = localStorage.getItem("edugrid_user_email");
    if (savedUser) {
      setUsername(savedUser);
      setIsLoggedIn(true);
    }
    if (savedEmailVal) {
      setSavedEmail(savedEmailVal);
    }
    const savedXP = localStorage.getItem("edugrid_user_xp");
    if (savedXP) {
      setUserXP(Number(savedXP));
    }
  }, []);

  // Save vault whenever it changes
  const saveVaultToLocalStorage = (updatedVault: KnowledgeItem[]) => {
    setKnowledgeVault(updatedVault);
    localStorage.setItem("edugrid_knowledge_vault", JSON.stringify(updatedVault));
    saveToFirestore({ knowledgeVault: updatedVault });
  };

  // Handle sending OTP
  const handleSendOtp = async () => {
    const contactValue = email.trim();
    if (!contactValue) {
      setAuthError("Email address is required.");
      return;
    }
    
    // Must be an email address
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactValue)) {
      setAuthError("Please enter a valid email address (e.g. name@school.edu).");
      return;
    }

    let finalUsername = username.trim();
    if (!finalUsername) {
      const parts = contactValue.split("@");
      finalUsername = parts[0].toUpperCase();
      setUsername(finalUsername);
    }

    setAuthLoading(true);
    setAuthError("");
    try {
      const response = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: contactValue,
          username: finalUsername,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate OTP.");
      }
      playSuccessSound();
      setOtpSent(true);
      setOtpTimer(60);
      setReceivedOtp(data.otp);
      setRealEmailSent(!!data.realEmailSent);
    } catch (err: any) {
      playFailureSound();
      setAuthError(err.message || "Something went wrong.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle verifying OTP
  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      setAuthError("Please enter the 6-digit OTP code.");
      return;
    }

    setAuthLoading(true);
    setAuthError("");
    try {
      const response = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Incorrect OTP. Please check and try again.");
      }
      playSuccessSound();
      
      const verifiedUsername = data.username.toUpperCase();
      const verifiedEmail = data.email.toLowerCase();
      const firebasePassword = data.firebasePassword;

      // Real Firebase authentication using persistent Email/Password!
      try {
        await signInWithEmailAndPassword(auth, verifiedEmail, firebasePassword);
      } catch (signInErr: any) {
        if (signInErr.code === "auth/user-not-found" || signInErr.code === "auth/invalid-credential" || signInErr.code === "auth/invalid-login-credentials") {
          // If the account doesn't exist yet, register them!
          try {
            await createUserWithEmailAndPassword(auth, verifiedEmail, firebasePassword);
          } catch (createErr: any) {
            console.error("Firebase Auth user creation failed, falling back to local sync.", createErr);
          }
        } else {
          console.error("Firebase Auth sign-in failed, falling back to local sync.", signInErr);
        }
      }
      
      // Perform Cloud Firestore synchronization and login
      await syncProfileWithFirestore(verifiedUsername, verifiedEmail);
      setSavedEmail(verifiedEmail);
      setIsLoggedIn(true);

      setIsLoginModalOpen(false);
      // reset OTP states
      setOtp("");
      setOtpSent(false);
      setReceivedOtp("");
      setRealEmailSent(false);
    } catch (err: any) {
      playFailureSound();
      setAuthError(err.message || "Verification failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Handle Google Sign-In via Firebase Popup
  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError("");
    try {
      playClickSound();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: "select_account",
      });
      const authResult = await signInWithPopup(auth, provider);
      const user = authResult.user;
      if (!user || !user.email) {
        throw new Error("Could not retrieve email from Google Account.");
      }
      
      const verifiedEmail = user.email.toLowerCase();
      const verifiedUsername = user.displayName ? user.displayName.toUpperCase() : user.email.split("@")[0].toUpperCase();
      
      // Perform Cloud Firestore synchronization and login
      await syncProfileWithFirestore(verifiedUsername, verifiedEmail);
      setSavedEmail(verifiedEmail);
      setIsLoggedIn(true);
      playSuccessSound();
      
      setIsLoginModalOpen(false);
      // Reset any OTP fields
      setOtp("");
      setOtpSent(false);
      setReceivedOtp("");
      setRealEmailSent(false);
    } catch (err: any) {
      playFailureSound();
      if (err.code === "auth/popup-closed-by-user") {
        setAuthError("Google sign-in popup was closed before completion.");
      } else if (err.code === "auth/cancelled-popup-request") {
        setAuthError("Another sign-in popup was opened. Please try again.");
      } else {
        setAuthError(err.message || "Google Sign-In failed.");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  // Sound Toggle handler
  const handleToggleSound = () => {
    const nextState = !soundMuted;
    setSoundMuted(nextState);
    setMuted(nextState);
    localStorage.setItem("edugrid_sound_muted", String(nextState));
    playSelectSound();
  };

  // Initialize fresh empty 3x3 game board (Atlas cells start empty)
  const initializeGrid = (mode: GameMode): CellState[] => {
    const initialCells: CellState[] = [];
    for (let i = 0; i < 9; i++) {
      initialCells.push({
        index: i,
        letter: "",
        claimedBy: null,
        word: "",
        country: "",
        isDecoy: false,
        fact: "",
      });
    }
    return initialCells;
  };

  // Game setup callback
  const handleStartGame = (config: {
    mode: GameMode;
    subMode: SubMode;
    aiLevel: AILevel;
    vsAI: boolean;
    player1: Player;
    player2: Player;
    autoGenerate: boolean;
  }) => {
    setGameMode(config.mode);
    setSubMode(config.subMode);
    setAiLevel(config.aiLevel);
    setVsAI(config.vsAI);
    setPlayer1(config.player1);
    setPlayer2(config.player2);

    // Initialize clean grid
    setCells(initializeGrid(config.mode));

    // Seed the interactive Blocks Pool for Atlas, Word, and Custom modes
    const blocks = initializeBlocks(config.mode, config.subMode, config.player1.category, config.player2.category);
    setAvailableBlocks(blocks);

    setActivePlayerId(1);
    setTurnCount(1);
    setUsedWords([]);
    setWinner(null);
    setWinningCombo(null);
    setIsAILoading(false);

    setView("playing");
  };

  // Check board for 3-in-a-row winner
  const checkWinner = (grid: CellState[]): { winnerId: 1 | 2 | null; combo: number[] | null } => {
    for (const combo of WINNING_COMBOS) {
      const [a, b, c] = combo;
      if (
        grid[a].claimedBy !== null &&
        grid[a].claimedBy === grid[b].claimedBy &&
        grid[a].claimedBy === grid[c].claimedBy
      ) {
        return { winnerId: grid[a].claimedBy as 1 | 2, combo };
      }
    }
    return { winnerId: null, combo: null };
  };

  // Handle player claim cell action (after server validation succeeds!)
  const handleClaimCell = async (
    cellIndex: number,
    word: string,
    fact: string,
    blockId?: string,
    blockParent?: string,
    isDecoy?: boolean
  ): Promise<boolean> => {
    if (!player1 || !player2) return false;

    // If blockId is provided, filter out from availableBlocks
    if (blockId) {
      setAvailableBlocks((prev) => prev.filter((b) => b.id !== blockId));
    }

    if (isDecoy || blockParent === "Decoy") {
      // Decoy block: consume and return false so drag and drop handler reports failure and passes turn
      return false;
    }

    // Determine who should claim the cell based on block category/parent
    let claimPlayerId: 1 | 2 = activePlayerId;
    if (blockParent) {
      if (blockParent === player1.category) {
        claimPlayerId = 1;
      } else if (blockParent === player2.category) {
        claimPlayerId = 2;
      }
    }

    const claimant = claimPlayerId === 1 ? player1 : player2;

    // 1. Update grid state
    const nextCells = [...cells];
    nextCells[cellIndex] = {
      ...nextCells[cellIndex],
      claimedBy: claimPlayerId,
      word: word,
      fact: fact,
      letter: nextCells[cellIndex].letter || word[0].toUpperCase(),
    };
    setCells(nextCells);

    // 2. Add word to usedWords list
    const nextUsedWords = [...usedWords, word];
    setUsedWords(nextUsedWords);

    // 3. Award points (+10 for cell claim) and XP for human
    const pointsAwarded = 10;
    if (claimPlayerId === 1) {
      setPlayer1((prev) => prev ? { ...prev, score: prev.score + pointsAwarded } : null);
      if (activePlayerId === 1) {
        const nextXP = userXP + 25;
        updateUserXP(nextXP);
      }
    } else {
      setPlayer2((prev) => prev ? { ...prev, score: prev.score + pointsAwarded } : null);
    }

    // 4. Record factual card inside Knowledge Vault
    const newKnowledgeItem: KnowledgeItem = {
      id: `${Date.now()}-${cellIndex}`,
      word,
      category: claimant.category,
      playerName: claimant.name,
      playerAvatar: claimant.avatar,
      playerColor: claimant.color,
      fact,
      letter: cells[cellIndex].letter || word[0].toUpperCase(),
      cellIndex,
      turnNumber: turnCount,
    };
    saveVaultToLocalStorage([newKnowledgeItem, ...knowledgeVault]);

    // 5. Evaluate winning status
    const { winnerId, combo } = checkWinner(nextCells);

    if (winnerId !== null && combo !== null) {
      // Classic Win!
      const gameWinner = winnerId === 1 ? player1 : player2;
      // Award winner bonus points (+50)
      const finalWinner = {
        ...gameWinner,
        score: gameWinner.score + pointsAwarded + 50,
      };

      if (winnerId === 1) {
        setPlayer1(finalWinner);
        const nextXP = userXP + 150;
        updateUserXP(nextXP);
      } else {
        setPlayer2(finalWinner);
      }

      setWinningCombo(combo);
      setWinner(finalWinner);
      playWinSound();

      // Log to Match History
      saveMatchHistory(finalWinner, nextUsedWords.length);

      setTimeout(() => {
        setView("ended");
      }, 1500);

      return true;
    }

    // 6. Check for draw state
    const allClaimed = nextCells.every((c) => c.claimedBy !== null);
    if (allClaimed) {
      setWinner("draw");
      playDrawSound();

      saveMatchHistory("draw", nextUsedWords.length);

      setTimeout(() => {
        setView("ended");
      }, 1500);

      return true;
    }

    // 7. Pass turn safely
    passTurn();
    return true;
  };

  // Drag and drop validation handler passed to game board
  const handleDropBlock = async (block: any, cellIndex: number): Promise<{ success: boolean; error?: string; claimantName?: string }> => {
    if (!player1 || !player2) return { success: false, error: "Game not loaded" };

    // Remove rigid category/parent matching to allow free placement like classic Tic-Tac-Toe
    if (gameMode === "atlas" || gameMode === "word" || gameMode === "custom") {
      let targetClaimantId: 1 | 2 | null = activePlayerId;
      if (block.isDecoy || block.parent === "Decoy") {
        targetClaimantId = null;
      } else if (block.parent) {
        if (block.parent === player1.category) {
          targetClaimantId = 1;
        } else if (block.parent === player2.category) {
          targetClaimantId = 2;
        }
      }

      if (targetClaimantId === null) {
        // Decoy block placement! Consume via handleClaimCell and trigger failure
        await handleClaimCell(cellIndex, block.name, block.fact, block.id, block.parent, block.isDecoy);
        return { success: false, error: `Oh no! "${block.name}" is a Decoy block!` };
      }

      const success = await handleClaimCell(cellIndex, block.name, block.fact, block.id, block.parent, block.isDecoy);
      if (success) {
        const claimant = targetClaimantId === 1 ? player1 : player2;
        return {
          success: true,
          claimantName: targetClaimantId !== activePlayerId ? claimant.name : undefined,
        };
      }
      return { success: false, error: "Error claiming cell." };
    } else {
      // For Word/Custom modes, dropping any block allows opening the challenge modal on that cell
      return { success: true };
    }
  };

  // Pass active turn to other player (and triggers AI if vsAI is active)
  const passTurn = () => {
    setActivePlayerId((prev) => (prev === 1 ? 2 : 1));
    setTurnCount((prev) => prev + 1);
  };

  // Triggers AI movement routine when active turn shifts to AI player
  useEffect(() => {
    if (view === "playing" && vsAI && activePlayerId === 2 && !winner) {
      triggerAIMove();
    }
  }, [activePlayerId, view]);

  // AI strategic move decider
  const triggerAIMove = async () => {
    if (!player1 || !player2) return;
    setIsAILoading(true);

    try {
      // AI selects a block belonging to its target domain category
      const aiCorrectBlocks = availableBlocks.filter((b) => b.parent === player2.category);
      const unclaimedCells = cells.filter((c) => c.claimedBy === null);

      if (unclaimedCells.length === 0) {
        setIsAILoading(false);
        return;
      }

      let chosenBlock = aiCorrectBlocks[0];
      let targetCellIndex = unclaimedCells[0].index;

      // Smart difficulty settings
      const makeMistake = aiLevel === "easy" ? Math.random() < 0.4 : aiLevel === "medium" ? Math.random() < 0.15 : false;

      if (makeMistake || aiCorrectBlocks.length === 0) {
        // Picks decoy or user's blocks to simulate realistic fallibility
        const incorrectBlocks = availableBlocks.filter((b) => b.parent !== player2.category);
        chosenBlock = incorrectBlocks.length > 0 ? incorrectBlocks[Math.floor(Math.random() * incorrectBlocks.length)] : availableBlocks[0];
      } else {
        chosenBlock = aiCorrectBlocks[Math.floor(Math.random() * aiCorrectBlocks.length)];
      }

      // Strategic AI calculation for empty cell
      if (unclaimedCells.length > 0) {
        let strategicIdx = -1;

        // A. Can AI win right now?
        for (const cell of unclaimedCells) {
          const testCells = cells.map((c) =>
            c.index === cell.index ? { ...c, claimedBy: 2 as 1 | 2 } : c
          );
          if (checkWinner(testCells).winnerId === 2) {
            strategicIdx = cell.index;
            break;
          }
        }

        // B. Can AI block user?
        if (strategicIdx === -1) {
          for (const cell of unclaimedCells) {
            const testCells = cells.map((c) =>
              c.index === cell.index ? { ...c, claimedBy: 1 as 1 | 2 } : c
            );
            if (checkWinner(testCells).winnerId === 1) {
              strategicIdx = cell.index;
              break;
            }
          }
        }

        // C. Placement fallback
        if (strategicIdx !== -1) {
          targetCellIndex = strategicIdx;
        } else {
          // Pick center first, then corners, then random
          if (cells[4].claimedBy === null) {
            targetCellIndex = 4;
          } else {
            const corners = [0, 2, 6, 8].filter((idx) => cells[idx].claimedBy === null);
            if (corners.length > 0) {
              targetCellIndex = corners[Math.floor(Math.random() * corners.length)];
            } else {
              targetCellIndex = unclaimedCells[Math.floor(Math.random() * unclaimedCells.length)].index;
            }
          }
        }
      }

      // Simulating thinking delay
      const loadedCells = cells.map((c) =>
        c.index === targetCellIndex ? { ...c, loading: true } : c
      );
      setCells(loadedCells);

      await new Promise((res) => setTimeout(res, 1800));

      const clearedCells = cells.map((c) =>
        c.index === targetCellIndex ? { ...c, loading: false } : c
      );
      setCells(clearedCells);

      // Claim check
      if (chosenBlock) {
        const claimSuccess = await handleClaimCell(
          targetCellIndex,
          chosenBlock.name,
          chosenBlock.fact,
          chosenBlock.id,
          chosenBlock.parent,
          chosenBlock.isDecoy
        );
        if (!claimSuccess) {
          playFailureSound();
          passTurn();
        }
      } else {
        // Failed attempt: play failure and hand over turn
        playFailureSound();
        passTurn();
      }
    } catch (e) {
      console.error("AI turn generation error:", e);
      passTurn();
    } finally {
      setIsAILoading(false);
    }
  };

  // Log completed matches into client-side game logs
  const saveMatchHistory = (winnerPlayer: Player | "draw", knowledgeCount: number) => {
    if (!player1 || !player2) return;

    let winnerName = "Draw Match";
    if (winnerPlayer !== "draw") {
      winnerName = winnerPlayer.name;
    }

    const historyItem: GameHistory = {
      winner: winnerPlayer === "draw" ? null : winnerPlayer.name,
      mode: `${gameMode.toUpperCase()} ${subMode ? `(${subMode})` : ""}`,
      player1: { name: player1.name, score: player1.score },
      player2: { name: player2.name, score: player2.score },
      knowledgeCount,
      date: new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextHistory = [historyItem, ...gameHistory];
    setGameHistory(nextHistory);
    localStorage.setItem("edugrid_game_history", JSON.stringify(nextHistory));
    saveToFirestore({ gameHistory: nextHistory });
  };

  const clearHistory = () => {
    playClickSound();
    setGameHistory([]);
    localStorage.removeItem("edugrid_game_history");
    saveToFirestore({ gameHistory: [] });
  };

  const handleResetMatch = () => {
    playSuccessSound();
    setCells(initializeGrid(gameMode));

    if (player1 && player2) {
      if (gameMode === "atlas" || gameMode === "word" || gameMode === "custom") {
        const blocks = initializeBlocks(gameMode, subMode, player1.category, player2.category);
        setAvailableBlocks(blocks);
      }
      setPlayer1({ ...player1, score: 0 });
      setPlayer2({ ...player2, score: 0 });
    }

    setActivePlayerId(1);
    setTurnCount(1);
    setUsedWords([]);
    setWinner(null);
    setWinningCombo(null);
    setIsAILoading(false);
  };

  const getUserRank = (xp: number) => {
    if (xp >= 1500) return "Grandmaster Academician 👑";
    if (xp >= 1000) return "Master Scholar 🎓";
    if (xp >= 600) return "Expert Researcher 🧪";
    if (xp >= 300) return "Senior Explorer 🧭";
    return "Junior Explorer 🌱";
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans flex flex-col transition-all selection:bg-amber-300">
      {/* GLOBAL HEADER BAR */}
      <header className="bg-white dark:bg-slate-900 border-b-4 border-slate-900 dark:border-slate-800 py-3.5 px-6 shrink-0 shadow-[0px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[0px_4px_0px_0px_rgba(0,0,0,0.5)] relative z-10">
        <div className="max-w-[1360px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto justify-between md:justify-start">
            <button
              onClick={() => {
                playClickSound();
                setView("home");
              }}
              className="flex items-center transition-all cursor-pointer group"
            >
              <span className="font-black text-2xl tracking-tighter uppercase italic">
                <span className="text-[#7c86ff]">Edu</span>
                <span className="text-[#ffffff] bg-[#ffb900] px-1.5 py-0.5 border-2 border-[#7c86ff] rounded shadow-[2px_2px_0px_0px_#7c86ff] ml-1">
                  Grid
                </span>
              </span>
            </button>

            {/* WEBSITE NAVIGATION LINKS */}
            <nav className="flex items-center gap-1 sm:ml-4">
              <button
                id="nav-link-home"
                onClick={() => {
                  playClickSound();
                  setView("home");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  view === "home"
                    ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border-2 border-slate-900 dark:border-slate-700 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]"
                    : "text-slate-500 hover:text-slate-950 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
                }`}
              >
                Home
              </button>
              <button
                id="nav-link-play"
                onClick={() => {
                  playClickSound();
                  setView("setup");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  view === "setup" || view === "playing" || view === "ended"
                    ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border-2 border-slate-900 dark:border-slate-700 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]"
                    : "text-slate-500 hover:text-slate-950 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
                }`}
              >
                Play Arena
              </button>
              {isLoggedIn && (
                <button
                  id="nav-link-profile"
                  onClick={() => {
                    playClickSound();
                    setView("profile");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    view === "profile"
                      ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-2 border-slate-900 dark:border-slate-700 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]"
                      : "text-slate-500 hover:text-slate-950 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
                  }`}
                >
                  Profile
                </button>
              )}
              <button
                id="nav-link-vault"
                onClick={() => {
                  playClickSound();
                  setIsVaultOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider text-slate-500 hover:text-slate-950 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                Vault
              </button>
              <button
                id="nav-link-login"
                onClick={() => {
                  playClickSound();
                  if (isLoggedIn) {
                    setView("profile");
                  } else {
                    setIsLoginModalOpen(true);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
                  isLoggedIn
                    ? "bg-[#7c86ff]/10 hover:bg-[#7c86ff]/25 border-[#7c86ff] text-[#7c86ff]"
                    : "bg-slate-900 border-slate-900 text-white hover:bg-slate-800 dark:bg-slate-800 dark:border-slate-700"
                }`}
              >
                {isLoggedIn ? `👤 ${username}` : "Login / Signup"}
              </button>
            </nav>
          </div>

          {/* Quick Stats & Controls */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            {/* Dark Mode Switch */}
            <button
              id="btn-toggle-dark-mode"
              onClick={() => {
                playClickSound();
                setIsDarkMode(!isDarkMode);
              }}
              className="p-2.5 text-slate-900 dark:text-white bg-white dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 hover:translate-y-[-2px] rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
              title="Toggle Light/Dark Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-800" />}
            </button>

            {isLoggedIn && (
              <div className="hidden sm:flex flex-col items-end text-right mr-1">
                <span className="text-[9px] font-black uppercase text-slate-400 leading-none">RANKING</span>
                <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 leading-tight">
                  {getUserRank(userXP)}
                </span>
                <span className="text-[10px] font-bold text-slate-500 leading-none">{userXP} XP</span>
              </div>
            )}

            {/* Knowledge Vault Button */}
            <button
              id="btn-open-vault-header"
              onClick={() => {
                playSelectSound();
                setIsVaultOpen(true);
              }}
              className="relative p-2.5 text-slate-900 dark:text-white bg-white dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 hover:translate-y-[-2px] rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center gap-2 font-black text-xs uppercase tracking-wider cursor-pointer"
              title="Open Knowledge Vault"
            >
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400 stroke-[3]" />
              <span className="hidden lg:inline">Vault</span>
              {knowledgeVault.length > 0 && (
                <span className="absolute -top-2.5 -right-2 bg-pink-500 text-white text-[10px] font-black w-5 h-5 rounded-full border-2 border-slate-900 dark:border-slate-700 flex items-center justify-center shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">
                  {knowledgeVault.length}
                </span>
              )}
            </button>



            {/* Mute/Unmute Toggle Button */}
            <button
              id="btn-toggle-sound"
              onClick={handleToggleSound}
              className="p-2.5 text-slate-900 dark:text-white bg-white dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 hover:translate-y-[-2px] rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
              title={soundMuted ? "Unmute sound" : "Mute sound"}
            >
              {soundMuted ? <VolumeX className="w-5 h-5 text-red-600 animate-pulse" /> : <Volume2 className="w-5 h-5 text-slate-900 dark:text-white" />}
            </button>
          </div>
        </div>
      </header>

      {/* PRIMARY VIEWS AREA */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 relative">
        <AnimatePresence mode="wait">
          {view === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <HomeView
                onEnterArena={() => setView("setup")}
                isDarkMode={isDarkMode}
                playClickSound={playClickSound}
              />
            </motion.div>
          )}

          {view === "setup" && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <GameSetup onStartGame={handleStartGame} isDarkMode={isDarkMode} />
              <RulesSection />
            </motion.div>
          )}

          {view === "playing" && player1 && player2 && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-xl mx-auto py-4 space-y-6"
            >
              {/* Score panel */}
              <ScoreBoard
                player1={player1}
                player2={player2}
                activePlayerId={activePlayerId}
                turnCount={turnCount}
              />

              {/* Grid block */}
              <GameBoard
                cells={cells}
                activePlayer={activePlayerId === 1 ? player1 : player2}
                onClaimCell={handleClaimCell}
                onPassTurn={passTurn}
                usedWords={usedWords}
                vsAI={vsAI}
                isAILoading={isAILoading}
                gameMode={gameMode}
                subMode={subMode}
                availableBlocks={availableBlocks}
                onDropBlock={handleDropBlock}
                isDarkMode={isDarkMode}
                winningCombo={winningCombo}
              />

              {/* Match-active control buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border-4 border-slate-900 dark:border-slate-800 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]">
                <button
                  id="btn-return-lobby"
                  onClick={() => {
                    playSelectSound();
                    setView("setup");
                  }}
                  className="py-3 px-5 bg-white dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-900 dark:text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
                >
                  Quit Match
                </button>
                <div className="text-slate-500 dark:text-slate-400 text-[10px] font-black text-center uppercase tracking-wider leading-tight">
                  🧠 CLAIM CELLS TO BUILD 3 IN A ROW.
                  <br />
                  FACTS ARE SAVED LIVE TO THE VAULT!
                </div>
                <button
                  id="btn-restart-match"
                  onClick={handleResetMatch}
                  className="py-3 px-5 bg-amber-400 hover:bg-amber-500 border-2 border-slate-900 text-slate-900 font-black text-xs uppercase tracking-wider rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 stroke-[3]" />
                  Reset Match
                </button>
              </div>
            </motion.div>
          )}

          {view === "ended" && player1 && player2 && (
            <motion.div
              key="ended"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-md mx-auto py-12 px-4 text-center"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] dark:shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] border-4 border-slate-900 dark:border-slate-800 space-y-6">
                <span className="text-6xl block filter drop-shadow">🏆</span>

                {winner === "draw" ? (
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
                      MELLOW DRAW!
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 font-bold uppercase">
                      Both players matched knowledge but grid space ran out!
                    </p>
                  </div>
                ) : winner ? (
                  <div className="space-y-3">
                    <span className="px-3 py-1 border-2 border-slate-900 bg-amber-400 text-slate-900 rounded-full text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      MATCH COMPLETED
                    </span>
                    <h2 className="text-4xl font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter">
                      {winner.name} WINS!
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 font-bold uppercase">
                      Outstanding smart Tic-Tac-Toe play!
                    </p>
                  </div>
                ) : null}

                {/* Scores breakdown table */}
                <div className="bg-slate-50 dark:bg-slate-850 rounded-2xl p-4 border-4 border-slate-900 dark:border-slate-800 space-y-3 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]">
                  <div className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left pb-1 border-b-2 border-slate-250 dark:border-slate-800">
                    FINAL BREAKDOWN
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800 pb-2">
                    <span className="text-xs font-black text-slate-700 dark:text-slate-300 flex items-center gap-1.5 uppercase">
                      <span>{player1.avatar}</span>
                      <span>{player1.name}</span>
                    </span>
                    <span className="text-base font-black text-slate-900 dark:text-white">{player1.score} pts</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-700 dark:text-slate-300 flex items-center gap-1.5 uppercase">
                      <span>{player2.avatar}</span>
                      <span>{player2.name}</span>
                    </span>
                    <span className="text-base font-black text-slate-900 dark:text-white">{player2.score} pts</span>
                  </div>
                </div>

                {/* Educational vault preview block */}
                <div className="p-4 bg-amber-50 dark:bg-slate-800 rounded-2xl border-2 border-slate-900 dark:border-slate-700 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-850 border-2 border-slate-900 dark:border-slate-700 flex items-center justify-center text-xl shrink-0">
                    📖
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-white uppercase">Review Match Insights</div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold leading-tight mt-0.5">
                      Check your knowledge logs inside the Knowledge Vault tab!
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <button
                    id="btn-ended-vault"
                    onClick={() => {
                      playSelectSound();
                      setIsVaultOpen(true);
                    }}
                    className="py-3 px-5 bg-indigo-500 hover:bg-indigo-600 border-2 border-slate-900 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
                  >
                    Review Vault
                  </button>
                  <button
                    id="btn-ended-setup"
                    onClick={() => {
                      playSuccessSound();
                      setView("setup");
                    }}
                    className="py-3 px-5 bg-amber-400 hover:bg-amber-500 border-2 border-slate-900 text-slate-900 font-black text-xs uppercase tracking-wider rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
                  >
                    Play Again
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {view === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              {/* Profile Card */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-4 border-slate-900 dark:border-slate-800 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] dark:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.5)] text-slate-900 dark:text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-3 bg-[#ffb900]" />
                
                <div className="flex flex-col sm:flex-row items-center gap-6 mt-4">
                  <div className="w-24 h-24 rounded-2xl bg-[#7c86ff] border-4 border-slate-900 flex items-center justify-center text-5xl shadow-[4px_4px_0px_0px_#7c86ff]">
                    🎓
                  </div>
                  <div className="flex-1 text-center sm:text-left space-y-2">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Player Profile</div>
                    <h2 className="text-3xl font-black text-[#7c86ff] uppercase tracking-tight">{username || "ANONYMOUS EXPLORER"}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">{savedEmail || "No email connected"}</p>
                    <div className="inline-block text-xs font-black text-[#7c86ff] uppercase bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 px-3 py-1 rounded-full mt-1">
                      {getUserRank(userXP)}
                    </div>
                  </div>
                </div>

                {/* XP Progression */}
                <div className="mt-6 space-y-2 bg-slate-50 dark:bg-slate-850 border-2 border-slate-900 dark:border-slate-800 p-4 rounded-2xl">
                  <div className="flex justify-between text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    <span>XP PROGRESSION</span>
                    <span>{userXP} XP</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-4 rounded-full border-2 border-slate-900 dark:border-slate-700 overflow-hidden">
                    <div
                      className="bg-[#ffb900] h-full border-r-2 border-[#7c86ff]"
                      style={{ width: `${Math.min(100, (userXP / 1500) * 100)}%` }}
                    />
                  </div>
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-wide">
                    Next rank unlocks at {userXP < 300 ? "300" : userXP < 600 ? "600" : userXP < 1000 ? "1000" : "1500"} XP
                  </div>
                </div>

                {/* Badge collection inside profile */}
                <div className="mt-6 space-y-3">
                  <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Cognitive Achievement Badges</span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col items-center gap-1.5 p-3 bg-indigo-50/50 dark:bg-slate-850 rounded-2xl border-2 border-slate-900 dark:border-slate-800">
                      <div className="w-12 h-12 rounded-full border-2 border-slate-900 flex items-center justify-center text-2xl bg-white dark:bg-slate-800 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">
                        🧠
                      </div>
                      <span className="text-[9px] font-black text-slate-800 dark:text-slate-200 uppercase">Scholar</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase text-center leading-none">Vault Unlocked</span>
                    </div>

                    <div className={`flex flex-col items-center gap-1.5 p-3 bg-indigo-50/50 dark:bg-slate-850 rounded-2xl border-2 border-slate-900 dark:border-slate-800 transition-all ${knowledgeVault.length >= 5 ? "opacity-100" : "opacity-45"}`}>
                      <div className="w-12 h-12 rounded-full border-2 border-slate-900 flex items-center justify-center text-2xl bg-white dark:bg-slate-800 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">
                        📚
                      </div>
                      <span className="text-[9px] font-black text-slate-800 dark:text-slate-200 uppercase">Archivist</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase text-center leading-none">5+ Saved Facts</span>
                    </div>

                    <div className={`flex flex-col items-center gap-1.5 p-3 bg-indigo-50/50 dark:bg-slate-850 rounded-2xl border-2 border-slate-900 dark:border-slate-800 transition-all ${gameHistory.length > 0 ? "opacity-100" : "opacity-45"}`}>
                      <div className="w-12 h-12 rounded-full border-2 border-slate-900 flex items-center justify-center text-2xl bg-white dark:bg-slate-800 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]">
                        ⚔️
                      </div>
                      <span className="text-[9px] font-black text-slate-800 dark:text-slate-200 uppercase">Gladiator</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase text-center leading-none">Match Completed</span>
                    </div>
                  </div>
                </div>

                {/* Disconnect & Logout actions */}
                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between gap-4">
                  <button
                    onClick={() => {
                      playClickSound();
                      auth.signOut().catch(console.error);
                      localStorage.removeItem("edugrid_user_username");
                      localStorage.removeItem("edugrid_user_email");
                      localStorage.removeItem("edugrid_user_xp");
                      setUsername("");
                      setSavedEmail("");
                      setIsLoggedIn(false);
                      setUserXP(150);
                      setView("home");
                    }}
                    className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 border-2 border-slate-900 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
                  >
                    Disconnect Profile
                  </button>

                  <button
                    onClick={() => {
                      playClickSound();
                      auth.signOut().catch(console.error);
                      localStorage.removeItem("edugrid_user_username");
                      localStorage.removeItem("edugrid_user_email");
                      localStorage.removeItem("edugrid_user_xp");
                      setUsername("");
                      setSavedEmail("");
                      setIsLoggedIn(false);
                      setUserXP(150);
                      setView("home");
                    }}
                    className="py-2.5 px-4 bg-red-500 hover:bg-red-600 border-2 border-slate-900 text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              </div>

              {/* Match History logs inside profile view */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-4 border-slate-900 dark:border-slate-800 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] dark:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.5)] text-slate-900 dark:text-white">
                <div className="flex items-center justify-between border-b-4 border-slate-900 dark:border-slate-800 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-amber-500 stroke-[3]" />
                    <h3 className="font-black text-slate-900 dark:text-white text-base uppercase tracking-tight">Match History logs</h3>
                  </div>
                  {gameHistory.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="text-red-600 hover:text-red-700 text-[10px] font-black uppercase transition-colors border-2 border-red-200 dark:border-slate-700 rounded px-2.5 py-1"
                    >
                      Clear Logs
                    </button>
                  )}
                </div>

                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  {gameHistory.length === 0 ? (
                    <div className="text-center py-8">
                      <span className="text-3xl block mb-2">🏜️</span>
                      <div className="font-black text-slate-900 dark:text-white text-xs uppercase">No matches completed yet</div>
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] mt-1">
                        Go to the Play Arena and finish a match to see your logs here!
                      </p>
                    </div>
                  ) : (
                    gameHistory.map((h, idx) => (
                      <div key={idx} className="bg-slate-50 dark:bg-slate-850 border-2 border-slate-900 dark:border-slate-800 rounded-2xl p-4 text-xs shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] space-y-2">
                        <div className="flex justify-between items-center text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-wider pb-1.5 border-b border-slate-200 dark:border-slate-800">
                          <span>🎮 {h.mode}</span>
                          <span>{h.date}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 items-center text-center py-1">
                          <div className="text-left font-black text-slate-800 dark:text-slate-200 truncate uppercase">{h.player1.name} ({h.player1.score}p)</div>
                          <div className="text-slate-400 font-black text-[10px]">VS</div>
                          <div className="text-right font-black text-slate-800 dark:text-slate-200 truncate uppercase">{h.player2.name} ({h.player2.score}p)</div>
                        </div>
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-[10px] font-black uppercase">
                          <span className="text-[#7c86ff]">
                            🏆 Winner: <span className="underline decoration-[#7c86ff]">{h.winner || "Draw"}</span>
                          </span>
                          <span className="text-[#ffb900] bg-amber-50 dark:bg-slate-800 px-1.5 py-0.5 border border-amber-200 dark:border-slate-700 rounded">
                            💡 {h.knowledgeCount} facts
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Glassmorphic Lock Overlay */}
        {!isLoggedIn && (view === "setup" || view === "playing" || view === "ended") && (
          <div className="absolute inset-0 bg-slate-100/40 dark:bg-slate-900/40 backdrop-blur-[3px] flex items-center justify-center z-30 p-4 select-none">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-md w-full border-4 border-slate-900 dark:border-slate-800 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] dark:shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] text-center relative overflow-hidden pointer-events-auto">
              <div className="absolute top-0 left-0 right-0 h-3 bg-[#7c86ff]" />
              <span className="text-4xl block mb-4 animate-bounce">🔑</span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Play Arena Locked</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mt-2 leading-relaxed">
                You can explore the configuration of the EduGrid Arena, but you must connect with your Username & Email OTP to unlock live cognitive combat!
              </p>
              
              <div className="mt-6">
                <button
                  onClick={() => {
                    playSelectSound();
                    setIsLoginModalOpen(true);
                  }}
                  className="w-full py-4 px-6 bg-[#7c86ff] hover:bg-[#6b75eb] border-4 border-slate-900 dark:border-slate-850 text-white font-black text-sm uppercase tracking-wide rounded-2xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer"
                >
                  Sign In / Register with OTP
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* EDUGRID DESIGNER FOOTER */}
      <footer className="bg-white dark:bg-slate-900 border-t-4 border-slate-900 dark:border-slate-800 py-6 px-6 shrink-0 mt-auto shadow-[0px_-4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[0px_-4px_0px_0px_rgba(0,0,0,0.5)] z-10 text-center sm:text-left">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-black text-sm tracking-tighter uppercase italic">
              <span className="text-[#7c86ff]">Edu</span>
              <span className="text-[#ffffff] bg-[#ffb900] px-1 py-0.5 border border-[#7c86ff] rounded ml-0.5">
                Grid
              </span>
            </span>
            <span className="text-slate-400 dark:text-slate-500 font-bold text-xs">— Cognitive Arena</span>
          </div>
          <div className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            © 2026 EduGrid. All rights reserved. Play, learn, and conquer!
          </div>

        </div>
      </footer>

      {/* SLIDING REVIEW MODAL (KNOWLEDGE VAULT) */}
      <AnimatePresence>
        {isVaultOpen && (
          <ReviewModal
            items={knowledgeVault}
            onClose={() => {
              playClickSound();
              setIsVaultOpen(false);
            }}
          />
        )}
      </AnimatePresence>



      {/* Profile ID Modal */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] dark:shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] border-4 border-slate-900 dark:border-slate-800 max-w-md w-full relative overflow-hidden text-slate-900 dark:text-white"
            >
              <div className="absolute top-0 left-0 right-0 h-3 bg-slate-900" />

              <div className="text-center mt-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-white bg-slate-900 border-2 border-slate-900 py-1.5 px-3 rounded-full">
                  EDUGRID ACADEMIC ID
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight mt-4">
                  {isLoggedIn ? "Player Profile" : "Connect Player Profile"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mt-1 leading-relaxed">
                  Join our cognitive league, earn XP, and unlock rare academic badges!
                </p>
              </div>

              {isLoggedIn ? (
                <div className="mt-6 space-y-5">
                  <div className="bg-slate-50 dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-750 rounded-2xl p-4 flex items-center gap-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]">
                    <div className="w-16 h-16 rounded-xl bg-indigo-500 border-2 border-slate-900 flex items-center justify-center text-3xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      🎓
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wide">Welcome, Explorer</div>
                      <div className="text-xl font-black text-slate-900 dark:text-white leading-none">{username}</div>
                      <div className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase mt-1.5">{getUserRank(userXP)}</div>
                    </div>
                  </div>

                  {/* XP Progress Bar */}
                  <div className="space-y-1 bg-white dark:bg-slate-850 border-2 border-slate-900 dark:border-slate-700 p-3.5 rounded-xl">
                    <div className="flex justify-between text-xs font-black text-slate-700 dark:text-slate-300">
                      <span>XP PROGRESSION</span>
                      <span>{userXP} XP</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full border-2 border-slate-900 dark:border-slate-700 overflow-hidden">
                      <div
                        className="bg-amber-400 h-full border-r-2 border-slate-900"
                        style={{ width: `${Math.min(100, (userXP / 1500) * 100)}%` }}
                      />
                    </div>
                    <div className="text-[9px] font-black text-slate-400 uppercase text-right">
                      Next rank unlocks at {userXP < 300 ? "300" : userXP < 600 ? "600" : userXP < 1000 ? "1000" : "1500"} XP
                    </div>
                  </div>

                  {/* Badges Locker */}
                  <div className="space-y-2 bg-indigo-50 dark:bg-slate-800 border-2 border-slate-900 dark:border-slate-700 p-3.5 rounded-xl">
                    <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider block">UNLOCKED BADGES</span>
                    <div className="flex gap-3 justify-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-10 h-10 rounded-full border-2 border-slate-900 dark:border-slate-700 flex items-center justify-center text-lg bg-white dark:bg-slate-850 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" title="Knowledge Vault unlocked">
                          🧠
                        </div>
                        <span className="text-[8px] font-black text-slate-600 dark:text-slate-400 uppercase">Scholar</span>
                      </div>
                      <div className={`flex flex-col items-center gap-1 transition-all ${knowledgeVault.length >= 5 ? "opacity-100" : "opacity-30"}`}>
                        <div className="w-10 h-10 rounded-full border-2 border-slate-900 dark:border-slate-700 flex items-center justify-center text-lg bg-white dark:bg-slate-850 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" title="Unlock by saving 5+ items in vault">
                          📚
                        </div>
                        <span className="text-[8px] font-black text-slate-600 dark:text-slate-400 uppercase">Archivist</span>
                      </div>
                      <div className={`flex flex-col items-center gap-1 transition-all ${gameHistory.length > 0 ? "opacity-100" : "opacity-30"}`}>
                        <div className="w-10 h-10 rounded-full border-2 border-slate-900 dark:border-slate-700 flex items-center justify-center text-lg bg-white dark:bg-slate-850 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]" title="Unlock by playing a full match">
                          ⚔️
                        </div>
                        <span className="text-[8px] font-black text-slate-600 dark:text-slate-400 uppercase">Gladiator</span>
                      </div>
                    </div>
                  </div>

                  {/* Sign Out Action */}
                  <div className="flex gap-3">
                    <button
                      id="btn-login-close"
                      onClick={() => setIsLoginModalOpen(false)}
                      className="flex-1 py-3 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border-2 border-slate-900 dark:border-slate-700 text-slate-900 dark:text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer text-center"
                    >
                      Close Profile
                    </button>
                    <button
                      id="btn-sign-out"
                      onClick={() => {
                        playClickSound();
                        auth.signOut().catch(console.error);
                        localStorage.removeItem("edugrid_user_username");
                        localStorage.removeItem("edugrid_user_email");
                        localStorage.removeItem("edugrid_user_xp");
                        localStorage.removeItem("edugrid_knowledge_vault");
                        localStorage.removeItem("edugrid_game_history");
                        setUsername("");
                        setEmail("");
                        setSavedEmail("");
                        setUserXP(150);
                        setKnowledgeVault([]);
                        setGameHistory([]);
                        setIsLoggedIn(false);
                      }}
                      className="py-3 px-4 bg-red-100 hover:bg-red-200 border-2 border-slate-900 dark:border-slate-700 text-red-700 font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer text-center"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-4 text-left">
                  {/* Error Notification Alert */}
                  {authError && (
                    <div className="bg-red-50 dark:bg-red-950/40 border-2 border-red-500 text-red-700 dark:text-red-400 p-3 rounded-xl text-xs font-black uppercase text-center shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      🚨 {authError}
                    </div>
                  )}

                  {!otpSent ? (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="auth-email" className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Email Address:
                        </label>
                        <input
                          id="auth-email"
                          type="text"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. explorer@gmail.com"
                          disabled={authLoading}
                          className="w-full text-sm font-black p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-450 focus:outline-none focus:ring-4 focus:ring-indigo-100 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="auth-username" className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex justify-between">
                          <span>Explorer Handle:</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 lowercase font-bold font-sans">Optional</span>
                        </label>
                        <input
                          id="auth-username"
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="If left blank, derived from email"
                          disabled={authLoading}
                          className="w-full text-sm font-black p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-450 focus:outline-none focus:ring-4 focus:ring-indigo-100 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] uppercase text-xs"
                        />
                      </div>

                       {/* Informative Guidance */}
                      <div className="bg-indigo-50/70 dark:bg-slate-800/60 border-2 border-indigo-200 dark:border-indigo-900/40 p-3 rounded-xl text-xs space-y-1">
                        <p className="font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-wide">💡 Passwordless Play</p>
                        <p className="text-slate-600 dark:text-slate-300 font-medium font-sans">
                          No passwords required! Enter any valid email address to receive your 6-digit login verification code.
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold leading-normal pt-1 border-t border-indigo-100 dark:border-slate-700/60 font-sans">
                          ⚡ <span className="text-amber-600 dark:text-amber-400 font-black">REAL DELIVERIES:</span> Real email delivery requires <code className="font-mono text-indigo-500 bg-indigo-50 dark:bg-slate-800 px-1 py-0.5 rounded">SMTP_USER</code> & <code className="font-mono text-indigo-500 bg-indigo-50 dark:bg-slate-800 px-1 py-0.5 rounded">SMTP_PASS</code> configured in Secrets.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <button
                          id="btn-login-cancel"
                          onClick={() => {
                            playClickSound();
                            setIsLoginModalOpen(false);
                          }}
                          className="py-3 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border-2 border-slate-900 dark:border-slate-700 text-slate-900 dark:text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer text-center"
                        >
                          Cancel
                        </button>
                        <button
                          id="btn-send-otp"
                          disabled={authLoading || !email.trim()}
                          onClick={handleSendOtp}
                          className="py-3 px-4 bg-[#7c86ff] hover:bg-[#6b75eb] border-2 border-slate-900 text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {authLoading ? "Generating..." : "Get OTP Code"}
                        </button>
                      </div>

                      <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t-2 border-slate-300 dark:border-slate-700"></div>
                        <span className="flex-shrink mx-4 text-slate-400 dark:text-slate-500 font-extrabold uppercase text-[10px] tracking-widest font-mono">or</span>
                        <div className="flex-grow border-t-2 border-slate-300 dark:border-slate-700"></div>
                      </div>

                      <button
                        id="btn-google-signin"
                        disabled={authLoading}
                        onClick={handleGoogleSignIn}
                        className="w-full py-3 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border-4 border-slate-900 dark:border-slate-700 text-slate-900 dark:text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61c-.28 1.5-.95 2.76-2.22 3.61v3h3.58c2.1-1.93 3.3-4.77 3.3-8.06z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.58-3c-.99.66-2.23 1.06-3.85 1.06-3.1 0-5.73-2.1-6.67-4.93H2.18v3.1c2 3.97 6.1 6.68 10.82 6.68z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.33 14.22c-.24-.73-.38-1.5-.38-2.3s.14-1.57.38-2.3V6.52H2.18A11.94 11.94 0 000 12c0 2 1.93 3.91 2.18 5.48l3.15-3.26z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.93 1.19 15.22 0 12 0 7.28 0 3.18 2.71 1.18 6.68l3.15 3.26c.94-2.83 3.57-4.93 6.67-4.93z"
                          />
                        </svg>
                        Continue with Google
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                       {receivedOtp && (
                        <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-[#ffb900] text-amber-800 dark:text-amber-300 p-3.5 rounded-2xl text-xs font-black uppercase text-center shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
                          {realEmailSent ? (
                            <>
                              ⚡ [REAL SMTP MODE] Real Mail Sent!
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-1.5 leading-normal normal-case">
                                An email was successfully dispatched directly via your Gmail SMTP server!
                                <br />
                                To test your SMTP integration, <span className="text-red-500 font-extrabold">DO NOT ENTER the dummy helper code below</span> (it will be rejected).
                                <br />
                                Instead, <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">check your real email inbox</span> and enter the unique code sent there.
                              </div>
                              <div className="text-[10px] text-amber-600 dark:text-amber-400 font-bold mt-3">DUMMY HELPER CODE (WILL BE REJECTED):</div>
                              <div className="font-mono text-amber-600 dark:text-amber-400 text-2xl tracking-widest mt-1 font-black">{receivedOtp}</div>
                            </>
                          ) : (
                            <>
                              ⚡ [SANDBOX HELPER] OTP Sent!
                              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1">USE THIS VERIFICATION CODE:</div>
                              <div className="font-mono text-[#7c86ff] text-2xl tracking-widest mt-1.5 font-black">{receivedOtp}</div>
                            </>
                          )}
                        </div>
                      )}

                      {/* Dynamic Visual Countdown Timer */}
                      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl border-2 border-slate-900 dark:border-slate-700 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          ⏱️ Code Expiry Countdown
                        </span>
                        <span className={`font-mono text-xs font-black px-2.5 py-0.5 rounded-lg border border-slate-900 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] ${
                          otpTimer === 0
                            ? "bg-red-500 text-white"
                            : otpTimer <= 15
                            ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 animate-pulse"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        }`}>
                          {otpTimer > 0 ? `0:${otpTimer < 10 ? "0" : ""}${otpTimer}` : "EXPIRED"}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="auth-otp" className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Enter 6-Digit Mail Verification Code:
                        </label>
                        <input
                          id="auth-otp"
                          type="text"
                          maxLength={6}
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                          placeholder="000000"
                          disabled={authLoading}
                          className="w-full text-center text-xl font-mono font-black p-3 bg-white dark:bg-slate-800 border-4 border-slate-900 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-450 focus:outline-none focus:ring-4 focus:ring-indigo-100 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] tracking-widest"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <button
                          id="btn-otp-back"
                          disabled={authLoading}
                          onClick={() => {
                            playClickSound();
                            setOtpSent(false);
                            setReceivedOtp("");
                            setRealEmailSent(false);
                          }}
                          className="py-3 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border-2 border-slate-900 dark:border-slate-700 text-slate-900 dark:text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all cursor-pointer text-center"
                        >
                          Back
                        </button>
                        <button
                          id="btn-verify-otp-submit"
                          disabled={authLoading || otp.length < 6}
                          onClick={handleVerifyOtp}
                          className="py-3 px-4 bg-[#7c86ff] hover:bg-[#6b75eb] border-2 border-slate-900 text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {authLoading ? "Verifying..." : "Verify & Play"}
                        </button>
                      </div>

                      <div className="text-center pt-2">
                        <button
                          onClick={() => {
                            playClickSound();
                            handleSendOtp();
                          }}
                          disabled={authLoading}
                          className="text-[10px] font-black uppercase text-[#7c86ff] hover:underline cursor-pointer"
                        >
                          Resend Code to Email
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
