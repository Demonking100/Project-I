"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { xpForLevel } from "@/lib/utils";
import { playChime } from "@/lib/sound";

export type PandoState =
  | "idle"
  | "happy"
  | "celebrate"
  | "studying"
  | "sleeping"
  | "eating"
  | "playing"
  | "breathing"
  | "explorer"
  | "thinking"
  | "sad";

export type TaskCategory = "Focus" | "Wellness" | "Personal";

export interface TaskItem {
  id: string;
  title: string;
  subtitle: string;
  category: TaskCategory;
  xp: number;
  completed: boolean;
  bucket: "today" | "upcoming";
}

export interface AreaItem {
  id: string;
  title: string;
  doneDays: number;
  goalDays: number;
  color: "pink" | "sky" | "sage" | "purple";
  pandoPose: PandoState;
}

export interface JourneyStep {
  day: number;
  title: string;
  prompt: string;
  done: boolean;
}

export interface JourneyItem {
  id: string;
  title: string;
  description: string;
  color: "purple" | "coral" | "sky";
  pandoPose: PandoState;
  steps: JourneyStep[];
}

export interface JournalEntry {
  id: string;
  date: string;
  mood: "Amazing" | "Good" | "Okay" | "Meh" | "Struggling";
  gratitude: string[];
  notes: string;
  tags: string[];
}

export interface MoodPoint {
  day: string;
  score: number;
  label: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  avatarColor: string;
  time: string;
  content: string;
  likes: number;
  comments: number;
  liked?: boolean;
}

export interface TeacherDoc {
  id: string;
  title: string;
  author?: string;
  source: string;
  totalPages: number;
  chunkCount: number;
  selected: boolean;
  addedAt: string;
  chunks?: Array<{
    id: string;
    pageNumber: number;
    chapter?: string;
    content: string;
  }>;
}

export interface FocusDayLog {
  day: string;
  minutes: number;
}

interface NestState {
  hasOnboarded: boolean;
  userName: string;
  studyGoal: string;
  level: number;
  xp: number;
  coins: number;
  sprinkles: number;
  energy: number;
  maxEnergy: number;
  streak: number;
  focusMinutesToday: number;
  sessionsDone: number;
  adventuresCompleted: number;
  xpBoostActive: boolean;
  equippedOutfit: string;
  equippedRoom: string;
  previewOutfit: string | null;
  inventory: string[];
  ownedRooms: string[];
  pandoMood: PandoState;
  pandoMessage: string;
  darkMode: boolean;
  themeAccent: "coral" | "sage" | "purple" | "sky" | "gold";
  focusReminders: boolean;
  soundHaptics: boolean;
  language: "English" | "Hindi" | "Hinglish";
  companionStats: { happiness: number; hunger: number; cleanliness: number };
  tasks: TaskItem[];
  areas: AreaItem[];
  journeys: JourneyItem[];
  journalEntries: JournalEntry[];
  moodLogs: MoodPoint[];
  focusLogs: FocusDayLog[];
  communityPosts: CommunityPost[];
  teacherDocs: TeacherDoc[];
  blockedSites: string[];
  youtubeStudyOnly: boolean;
  completionModal: { open: boolean; xp: number; title: string } | null;
  levelUpModal: { open: boolean; newLevel: number; unlockedItem: string } | null;

  completeOnboarding: (name: string, goal: string) => void;
  resetProgress: () => void;
  awardXp: (amount: number, reason?: string) => void;
  toggleTask: (id: string) => void;
  addTask: (task: Omit<TaskItem, "id" | "completed">) => void;
  deleteTask: (id: string) => void;
  refillEnergy: (costSprinkles?: number) => void;
  addEnergy: (amount: number) => void;
  spendEnergy: (amount: number) => boolean;
  addCurrency: (coins: number, sprinkles: number) => void;
  setPandoMood: (mood: PandoState, message?: string) => void;
  careAction: (action: "feed" | "play" | "clean", label?: string, bonus?: number) => void;
  buyOutfit: (id: string, price: number, currency: "coins" | "sprinkles") => boolean;
  buyRoom: (id: string, price: number, currency: "coins" | "sprinkles") => boolean;
  buyBooster: (type: "xp-boost" | "energy-snack", price: number) => boolean;
  equipOutfit: (id: string) => void;
  equipRoom: (id: string) => void;
  setPreviewOutfit: (id: string | null) => void;
  toggleJourneyStep: (journeyId: string, day: number) => void;
  addJourney: (title: string, description: string, steps: { title: string; prompt: string }[]) => void;
  addJourneyStep: (journeyId: string, title: string, prompt: string) => void;
  deleteJourney: (journeyId: string) => void;
  incrementAreaDay: (areaId: string) => void;
  decrementAreaDay: (areaId: string) => void;
  addArea: (title: string, goalDays: number, color: AreaItem["color"]) => void;
  deleteArea: (areaId: string) => void;
  importState: (json: string) => boolean;
  addJournalEntry: (entry: Omit<JournalEntry, "id">) => void;
  logMoodToday: (score: number, label: string) => void;
  toggleLikePost: (id: string) => void;
  addCommunityPost: (content: string) => void;
  incrementFocusSession: (minutes: number) => void;
  completeAdventure: (xp: number, coins: number, sprinkles: number, memory: string) => void;
  toggleDarkMode: () => void;
  setProfile: (patch: Partial<Pick<NestState, "userName" | "studyGoal">>) => void;
  setSettings: (patch: Partial<Pick<NestState, "themeAccent" | "focusReminders" | "soundHaptics" | "language">>) => void;
  addTeacherDoc: (doc: TeacherDoc) => void;
  toggleTeacherDoc: (id: string) => void;
  removeTeacherDoc: (id: string) => void;
  addBlockedSite: (domain: string) => void;
  removeBlockedSite: (domain: string) => void;
  setYoutubeStudyOnly: (val: boolean) => void;
  closeCompletionModal: () => void;
  closeLevelUpModal: () => void;
}

const STARTER_TASKS: TaskItem[] = [
  { id: "t1", title: "First 25m Focus Sprint", subtitle: "25 min", category: "Focus", xp: 15, completed: false, bucket: "today" },
  { id: "t2", title: "Drink a glass of water", subtitle: "Stay hydrated", category: "Wellness", xp: 5, completed: false, bucket: "today" },
  { id: "t3", title: "Write 1 gratitude note", subtitle: "2 min", category: "Personal", xp: 8, completed: false, bucket: "today" },
];

const INITIAL_JOURNEYS: JourneyItem[] = [
  {
    id: "j1",
    title: "7-Day Deep Study Sprint",
    description: "Build an unbreakable daily study habit without burnout.",
    color: "purple",
    pandoPose: "studying",
    steps: [
      { day: 1, title: "Clear your desk & pick 1 subject", prompt: "25 min focus sprint", done: false },
      { day: 2, title: "Active recall instead of re-reading", prompt: "Write 3 key takeaways", done: false },
      { day: 3, title: "Teach a concept to Pando", prompt: "Use AI Teacher or Feynman method", done: false },
      { day: 4, title: "Two Pomodoro rounds", prompt: "50 min total focus", done: false },
      { day: 5, title: "Practice 5 hard problems", prompt: "Review mistakes gently", done: false },
      { day: 6, title: "Summarize your week's notes", prompt: "1-page cheat sheet", done: false },
      { day: 7, title: "Rest & celebrate your streak", prompt: "Reflect in Journal", done: false },
    ],
  },
  {
    id: "j2",
    title: "Exam Calm & Confidence",
    description: "Lower test anxiety with breathing and steady prep.",
    color: "coral",
    pandoPose: "breathing",
    steps: [
      { day: 1, title: "Box Breathing before studying", prompt: "4 rounds on Breathing page", done: false },
      { day: 2, title: "Break syllabus into 3 tiny chunks", prompt: "Add to Today's Tasks", done: false },
      { day: 3, title: "Timed mock practice", prompt: "25 min no-phone sprint", done: false },
      { day: 4, title: "Gratitude & positive self-talk", prompt: "Save a Journal entry", done: false },
      { day: 5, title: "Sleep wind-down routine", prompt: "4-7-8 Breathing tonight", done: false },
    ],
  },
  {
    id: "j3",
    title: "Better Sleep & Recovery",
    description: "Recharge your brain so memory sticks overnight.",
    color: "sky",
    pandoPose: "sleeping",
    steps: [
      { day: 1, title: "No screens 30m before bed", prompt: "Use Focus Shield", done: false },
      { day: 2, title: "4-7-8 Sleep Breathing", prompt: "3 cycles", done: false },
      { day: 3, title: "Write tomorrow's top 2 tasks", prompt: "Add to Upcoming Tasks", done: false },
      { day: 4, title: "Hydrate early, rest easy", prompt: "Check off Wellness task", done: false },
    ],
  },
];

const INITIAL_FOCUS_LOGS: FocusDayLog[] = [
  { day: "Mon", minutes: 0 },
  { day: "Tue", minutes: 0 },
  { day: "Wed", minutes: 0 },
  { day: "Thu", minutes: 0 },
  { day: "Fri", minutes: 0 },
  { day: "Sat", minutes: 0 },
  { day: "Sun", minutes: 0 },
];

const INITIAL_MOODS: MoodPoint[] = [
  { day: "Mon", score: 3, label: "Okay" },
  { day: "Tue", score: 3, label: "Okay" },
  { day: "Wed", score: 4, label: "Good" },
  { day: "Thu", score: 4, label: "Good" },
  { day: "Fri", score: 4, label: "Good" },
  { day: "Sat", score: 4, label: "Good" },
  { day: "Sun", score: 4, label: "Good" },
];

export const useNestStore = create<NestState>()(
  persist(
    (set, get) => ({
      hasOnboarded: false,
      userName: "Student",
      studyGoal: "Ace my exams & stay consistent",
      level: 1,
      xp: 0,
      coins: 120,
      sprinkles: 30,
      energy: 100,
      maxEnergy: 100,
      streak: 0,
      focusMinutesToday: 0,
      sessionsDone: 0,
      adventuresCompleted: 0,
      xpBoostActive: false,
      equippedOutfit: "sage-hoodie",
      equippedRoom: "bamboo-room",
      previewOutfit: null,
      inventory: ["sage-hoodie"],
      ownedRooms: ["bamboo-room"],
      pandoMood: "happy",
      pandoMessage: "Hey! Ready to start our first study session together?",
      darkMode: false,
      themeAccent: "coral",
      focusReminders: true,
      soundHaptics: true,
      language: "English",
      companionStats: { happiness: 75, hunger: 75, cleanliness: 85 },
      tasks: STARTER_TASKS,
      areas: [
        { id: "a1", title: "Study & Focus", doneDays: 0, goalDays: 7, color: "sky", pandoPose: "studying" },
        { id: "a2", title: "Health", doneDays: 0, goalDays: 7, color: "pink", pandoPose: "playing" },
        { id: "a3", title: "Mindfulness", doneDays: 0, goalDays: 7, color: "sage", pandoPose: "breathing" },
        { id: "a4", title: "Personal", doneDays: 0, goalDays: 7, color: "purple", pandoPose: "happy" },
      ],
      journeys: INITIAL_JOURNEYS,
      journalEntries: [],
      moodLogs: INITIAL_MOODS,
      focusLogs: INITIAL_FOCUS_LOGS,
      communityPosts: [
        { id: "p1", author: "Sammy Panda", avatarColor: "#A8C686", time: "2h ago", content: "Just finished 2 Pomodoro rounds without touching my phone!", likes: 12, comments: 3 },
        { id: "p2", author: "Happy Owl", avatarColor: "#9FD3F2", time: "4h ago", content: "Used AI Teacher to break down Operating Systems — super clear!", likes: 9, comments: 2 },
      ],
      teacherDocs: [],
      blockedSites: [
        "instagram.com",
        "tiktok.com",
        "reddit.com",
        "x.com",
        "netflix.com",
        "twitch.tv",
      ],
      youtubeStudyOnly: true,
      completionModal: null,
      levelUpModal: null,

      completeOnboarding: (name, goal) =>
        set({
          hasOnboarded: true,
          userName: name.trim() || "Friend",
          studyGoal: goal.trim() || "Study & grow daily",
          streak: 1,
          pandoMood: "celebrate",
          pandoMessage: `Yay ${name.trim() || "Friend"}! Let's crush "${goal.trim() || "today's goals"}"!`,
        }),

      resetProgress: () =>
        set({
          hasOnboarded: false,
          level: 1,
          xp: 0,
          coins: 120,
          sprinkles: 30,
          energy: 100,
          streak: 0,
          focusMinutesToday: 0,
          sessionsDone: 0,
          adventuresCompleted: 0,
          xpBoostActive: false,
          equippedOutfit: "sage-hoodie",
          equippedRoom: "bamboo-room",
          inventory: ["sage-hoodie"],
          ownedRooms: ["bamboo-room"],
          tasks: STARTER_TASKS,
          journeys: INITIAL_JOURNEYS,
          journalEntries: [],
          focusLogs: INITIAL_FOCUS_LOGS,
          pandoMood: "happy",
          pandoMessage: "Fresh start! Let's grow gently together.",
        }),

      awardXp: (amount, reason) => {
        const state = get();
        const gained = state.xpBoostActive ? amount * 2 : amount;
        let nextXp = state.xp + gained;
        let nextLevel = state.level;
        const threshold = xpForLevel(nextLevel);
        let leveledUp = false;

        if (nextXp >= threshold) {
          nextXp -= threshold;
          nextLevel += 1;
          leveledUp = true;
        }

        if (state.soundHaptics) {
          playChime(leveledUp ? "levelup" : "xp");
        }

        set({
          xp: nextXp,
          level: nextLevel,
          coins: state.coins + Math.round(gained * 2),
          xpBoostActive: false,
          pandoMood: "celebrate",
          pandoMessage: leveledUp
            ? `Level ${nextLevel} unlocked! I'm evolving!`
            : `Awesome! +${gained} XP earned!`,
          levelUpModal: leveledUp
            ? { open: true, newLevel: nextLevel, unlockedItem: "Explorer Hat" }
            : state.levelUpModal,
          completionModal:
            !leveledUp && reason
              ? { open: true, xp: gained, title: reason }
              : state.completionModal,
        });
      },

      toggleTask: (id) => {
        const state = get();
        const target = state.tasks.find((t) => t.id === id);
        if (!target) return;
        const nowDone = !target.completed;
        set({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: nowDone } : t)),
          streak: state.streak === 0 && nowDone ? 1 : state.streak,
        });
        if (nowDone) {
          get().awardXp(target.xp, target.title);
        }
      },

      addTask: (task) => {
        const newTask: TaskItem = {
          ...task,
          id: `t-${Date.now()}`,
          completed: false,
        };
        set((s) => ({ tasks: [newTask, ...s.tasks] }));
      },

      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      refillEnergy: (costSprinkles = 15) => {
        const s = get();
        if (s.sprinkles < costSprinkles) return;
        set({
          sprinkles: s.sprinkles - costSprinkles,
          energy: s.maxEnergy,
          pandoMood: "happy",
          pandoMessage: "Fully charged and ready to study!",
        });
      },

      addEnergy: (amount) =>
        set((s) => ({ energy: Math.min(s.maxEnergy, s.energy + amount) })),

      spendEnergy: (amount) => {
        const s = get();
        if (s.energy < amount) return false;
        set({ energy: s.energy - amount });
        return true;
      },

      addCurrency: (coins, sprinkles) =>
        set((s) => ({ coins: s.coins + coins, sprinkles: s.sprinkles + sprinkles })),

      setPandoMood: (mood, message) =>
        set((s) => ({
          pandoMood: mood,
          pandoMessage: message ?? s.pandoMessage,
        })),

      careAction: (action, label, bonus = 15) => {
        const s = get();
        const nextStats = { ...s.companionStats };
        let mood: PandoState = "happy";
        let msg = "Thank you! That felt great!";

        if (action === "feed") {
          nextStats.hunger = Math.min(100, nextStats.hunger + bonus);
          mood = "eating";
          msg = label ? `Yum! ${label} hit the spot!` : "Yum! Bamboo snacks!";
        } else if (action === "play") {
          nextStats.happiness = Math.min(100, nextStats.happiness + bonus);
          mood = "playing";
          msg = label ? `${label} was super fun! Again!` : "Woohoo! Let's play!";
        } else {
          nextStats.cleanliness = Math.min(100, nextStats.cleanliness + bonus);
          mood = "celebrate";
          msg = label ? `${label} feels so cozy!` : "Sparkly clean!";
        }
        set({ companionStats: nextStats, pandoMood: mood, pandoMessage: msg });
        get().awardXp(6);
      },

      buyOutfit: (id, price, currency) => {
        const s = get();
        if (s.inventory.includes(id)) {
          set({ equippedOutfit: id, previewOutfit: null });
          return true;
        }
        if (s[currency] < price) return false;
        set({
          [currency]: s[currency] - price,
          inventory: [...s.inventory, id],
          equippedOutfit: id,
          previewOutfit: null,
          pandoMood: "celebrate",
          pandoMessage: "Ooh, I look sharp in this!",
        });
        return true;
      },

      buyRoom: (id, price, currency) => {
        const s = get();
        if (s.ownedRooms.includes(id)) {
          set({ equippedRoom: id });
          return true;
        }
        if (s[currency] < price) return false;
        set({
          [currency]: s[currency] - price,
          ownedRooms: [...s.ownedRooms, id],
          equippedRoom: id,
          pandoMood: "happy",
          pandoMessage: "Our study room looks so cozy now!",
        });
        return true;
      },

      buyBooster: (type, price) => {
        const s = get();
        if (s.coins < price) return false;
        if (type === "xp-boost") {
          set({ coins: s.coins - price, xpBoostActive: true, pandoMessage: "2x XP ready for your next win!" });
        } else {
          set({
            coins: s.coins - price,
            energy: Math.min(s.maxEnergy, s.energy + 30),
            pandoMessage: "+30 Energy snack! Let's keep going!",
          });
        }
        return true;
      },

      equipOutfit: (id) => set({ equippedOutfit: id, previewOutfit: null }),
      equipRoom: (id) => set({ equippedRoom: id }),
      setPreviewOutfit: (id) => set({ previewOutfit: id }),

      toggleJourneyStep: (journeyId, day) => {
        let justCompleted = false;
        set((s) => ({
          journeys: s.journeys.map((j) => {
            if (j.id !== journeyId) return j;
            return {
              ...j,
              steps: j.steps.map((st) => {
                if (st.day !== day) return st;
                justCompleted = !st.done;
                return { ...st, done: !st.done };
              }),
            };
          }),
        }));
        if (justCompleted) get().awardXp(10, "Journey Step Complete");
      },

      addJourney: (title, description, steps) =>
        set((s) => ({
          journeys: [
            {
              id: `j-${Date.now()}`,
              title,
              description,
              color: "purple",
              pandoPose: "studying",
              steps: steps.map((st, idx) => ({
                day: idx + 1,
                title: st.title,
                prompt: st.prompt,
                done: false,
              })),
            },
            ...s.journeys,
          ],
        })),

      addJourneyStep: (journeyId, title, prompt) =>
        set((s) => ({
          journeys: s.journeys.map((j) =>
            j.id === journeyId
              ? {
                  ...j,
                  steps: [
                    ...j.steps,
                    { day: j.steps.length + 1, title, prompt, done: false },
                  ],
                }
              : j
          ),
        })),

      deleteJourney: (journeyId) =>
        set((s) => ({
          journeys: s.journeys.filter((j) => j.id !== journeyId),
        })),

      incrementAreaDay: (areaId) => {
        set((s) => ({
          areas: s.areas.map((a) =>
            a.id === areaId
              ? { ...a, doneDays: Math.min(a.goalDays, a.doneDays + 1) }
              : a
          ),
        }));
        get().awardXp(8, "Area Goal Check-In");
      },

      decrementAreaDay: (areaId) =>
        set((s) => ({
          areas: s.areas.map((a) =>
            a.id === areaId ? { ...a, doneDays: Math.max(0, a.doneDays - 1) } : a
          ),
        })),

      addArea: (title, goalDays, color) =>
        set((s) => ({
          areas: [
            ...s.areas,
            {
              id: `a-${Date.now()}`,
              title,
              doneDays: 0,
              goalDays: Math.max(1, Math.min(7, goalDays)),
              color,
              pandoPose: "studying",
            },
          ],
        })),

      deleteArea: (areaId) =>
        set((s) => ({ areas: s.areas.filter((a) => a.id !== areaId) })),

      importState: (json) => {
        try {
          const parsed = JSON.parse(json) as Partial<NestState>;
          if (!parsed || typeof parsed !== "object") return false;
          set((s) => ({ ...s, ...parsed, hasOnboarded: true }));
          return true;
        } catch {
          return false;
        }
      },

      addJournalEntry: (entry) => {
        const newEntry: JournalEntry = { ...entry, id: `je-${Date.now()}` };
        set((s) => ({ journalEntries: [newEntry, ...s.journalEntries] }));
        const scoreMap: Record<JournalEntry["mood"], number> = {
          Amazing: 5,
          Good: 4,
          Okay: 3,
          Meh: 2,
          Struggling: 1,
        };
        get().logMoodToday(scoreMap[entry.mood], entry.mood);
        get().awardXp(10, "Journal Entry Saved");
      },

      logMoodToday: (score, label) => {
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const today = days[new Date().getDay()];
        set((s) => ({
          moodLogs: s.moodLogs.map((m) =>
            m.day === today ? { ...m, score, label } : m
          ),
        }));
      },

      toggleLikePost: (id) =>
        set((s) => ({
          communityPosts: s.communityPosts.map((p) =>
            p.id === id
              ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
              : p
          ),
        })),

      addCommunityPost: (content) =>
        set((s) => ({
          communityPosts: [
            {
              id: `p-${Date.now()}`,
              author: s.userName,
              avatarColor: "#FFB8C6",
              time: "Just now",
              content,
              likes: 1,
              comments: 0,
              liked: true,
            },
            ...s.communityPosts,
          ],
        })),

      incrementFocusSession: (minutes) => {
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const today = days[new Date().getDay()];
        set((s) => ({
          focusMinutesToday: s.focusMinutesToday + minutes,
          sessionsDone: s.sessionsDone + 1,
          streak: s.streak === 0 ? 1 : s.streak,
          energy: Math.min(s.maxEnergy, s.energy + 5),
          focusLogs: s.focusLogs.map((l) =>
            l.day === today ? { ...l, minutes: l.minutes + minutes } : l
          ),
        }));
        get().awardXp(Math.max(10, Math.round(minutes * 0.5)), `${minutes}m Focus Complete`);
      },

      completeAdventure: (xp, coins, sprinkles, memory) => {
        set((s) => ({
          adventuresCompleted: s.adventuresCompleted + 1,
          coins: s.coins + coins,
          sprinkles: s.sprinkles + sprinkles,
        }));
        get().awardXp(xp, memory);
      },

      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setProfile: (patch) => set((s) => ({ ...s, ...patch })),
      setSettings: (patch) => set((s) => ({ ...s, ...patch })),

      addTeacherDoc: (doc) =>
        set((s) => ({
          teacherDocs: [doc, ...s.teacherDocs.filter((d) => d.id !== doc.id)],
        })),

      toggleTeacherDoc: (id) =>
        set((s) => ({
          teacherDocs: s.teacherDocs.map((d) =>
            d.id === id ? { ...d, selected: !d.selected } : d
          ),
        })),

      removeTeacherDoc: (id) =>
        set((s) => ({
          teacherDocs: s.teacherDocs.filter((d) => d.id !== id),
        })),

      addBlockedSite: (domain) =>
        set((s) => {
          const clean = domain.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
          if (!clean || s.blockedSites.includes(clean)) return s;
          return { blockedSites: [...s.blockedSites, clean] };
        }),

      removeBlockedSite: (domain) =>
        set((s) => ({
          blockedSites: s.blockedSites.filter((d) => d !== domain),
        })),

      setYoutubeStudyOnly: (val) => set({ youtubeStudyOnly: val }),

      closeCompletionModal: () => set({ completionModal: null }),
      closeLevelUpModal: () => set({ levelUpModal: null }),
    }),
    {
      name: "nest-storage-v2",
      partialize: (state) => ({
        hasOnboarded: state.hasOnboarded,
        userName: state.userName,
        studyGoal: state.studyGoal,
        level: state.level,
        xp: state.xp,
        coins: state.coins,
        sprinkles: state.sprinkles,
        energy: state.energy,
        streak: state.streak,
        focusMinutesToday: state.focusMinutesToday,
        sessionsDone: state.sessionsDone,
        adventuresCompleted: state.adventuresCompleted,
        xpBoostActive: state.xpBoostActive,
        equippedOutfit: state.equippedOutfit,
        equippedRoom: state.equippedRoom,
        inventory: state.inventory,
        ownedRooms: state.ownedRooms,
        darkMode: state.darkMode,
        themeAccent: state.themeAccent,
        focusReminders: state.focusReminders,
        soundHaptics: state.soundHaptics,
        language: state.language,
        companionStats: state.companionStats,
        tasks: state.tasks,
        areas: state.areas,
        journeys: state.journeys,
        journalEntries: state.journalEntries,
        moodLogs: state.moodLogs,
        focusLogs: state.focusLogs,
        communityPosts: state.communityPosts,
        teacherDocs: state.teacherDocs,
        blockedSites: state.blockedSites,
        youtubeStudyOnly: state.youtubeStudyOnly,
      }),
    }
  )
);
