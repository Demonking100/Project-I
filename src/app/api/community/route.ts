import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { promises as fs } from "fs";
import path from "path";
import os from "os";

export interface GroupReply {
  id: string;
  author: string;
  content: string;
  time: string;
}

export interface GroupPost {
  id: string;
  groupId: string;
  author: string;
  content: string;
  time: string;
  likes: number;
  replies: GroupReply[];
}

export interface StudyGroup {
  id: string;
  name: string;
  topic: string;
  visibility: "public" | "private";
  inviteCode?: string;
  owner: string;
  members: string[];
}

interface CommunityDB {
  groups: StudyGroup[];
  posts: GroupPost[];
}

const PRIMARY_DB_PATH = path.join(process.cwd(), ".nest-community.json");
const FALLBACK_DB_PATH = path.join(os.tmpdir(), ".nest-community.json");

const DEFAULT_DB: CommunityDB = {
  groups: [
    {
      id: "g-dsa",
      name: "DSA & Coding Ground",
      topic: "Algorithms, LeetCode & System Design",
      visibility: "public",
      inviteCode: "DSA101",
      owner: "SilentPanda-402",
      members: ["SilentPanda-402", "ZenOwl-119", "AlgoFox-307"],
    },
    {
      id: "g-exams",
      name: "Exam Prep Room",
      topic: "Daily Pomodoro sprints & revision notes",
      visibility: "public",
      inviteCode: "EXAM24",
      owner: "CalmFox-881",
      members: ["CalmFox-881", "NightOwl-512"],
    },
    {
      id: "g-calm",
      name: "Mindful Study Club",
      topic: "Breathing, journaling & steady habits",
      visibility: "public",
      inviteCode: "CALM99",
      owner: "BrightBear-204",
      members: ["BrightBear-204"],
    },
  ],
  posts: [
    {
      id: "gp-1",
      groupId: "g-dsa",
      author: "SilentPanda-402",
      content: "Finished 2 binary search problems and a 45m focus sprint. Anyone revising DP tonight?",
      time: "1h ago",
      likes: 4,
      replies: [
        { id: "r-1", author: "ZenOwl-119", content: "Yes! Doing 0/1 Knapsack right now.", time: "42m ago" },
      ],
    },
    {
      id: "gp-2",
      groupId: "g-exams",
      author: "CalmFox-881",
      content: "Uploaded my OS notes to AI Teacher and generated a 5-question quiz. Super helpful.",
      time: "3h ago",
      likes: 6,
      replies: [],
    },
  ],
};

let memoryDB: CommunityDB | null = null;

function normalizeGroups(groups: StudyGroup[]): StudyGroup[] {
  return groups.map((g) => ({
    ...g,
    visibility: g.visibility ?? "public",
    inviteCode: g.inviteCode ?? g.id.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase(),
    owner: g.owner ?? g.members[0] ?? "Anonymous",
  }));
}

async function readDB(): Promise<CommunityDB> {
  if (memoryDB) return memoryDB;
  for (const p of [PRIMARY_DB_PATH, FALLBACK_DB_PATH]) {
    try {
      const raw = await fs.readFile(p, "utf-8");
      const parsed = JSON.parse(raw) as CommunityDB;
      parsed.groups = normalizeGroups(parsed.groups ?? []);
      memoryDB = parsed;
      return parsed;
    } catch {
      // try next path
    }
  }
  memoryDB = structuredClone(DEFAULT_DB);
  return memoryDB;
}

async function writeDB(db: CommunityDB): Promise<void> {
  memoryDB = db;
  const serialized = JSON.stringify(db, null, 2);
  try {
    await fs.writeFile(PRIMARY_DB_PATH, serialized, "utf-8");
  } catch {
    try {
      await fs.writeFile(FALLBACK_DB_PATH, serialized, "utf-8");
    } catch {
      // keep in memory
    }
  }
}

function makeInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function filterForUser(db: CommunityDB, user: string): CommunityDB {
  const visibleGroups = db.groups
    .filter(
      (g) =>
        g.visibility === "public" ||
        g.owner === user ||
        g.members.includes(user)
    )
    .map((g) => {
      const isMember = g.owner === user || g.members.includes(user);
      return isMember ? g : { ...g, inviteCode: undefined };
    });

  const visibleIds = new Set(visibleGroups.map((g) => g.id));
  const visiblePosts = db.posts.filter((p) => visibleIds.has(p.groupId));
  return { groups: visibleGroups, posts: visiblePosts };
}

export async function GET(req: NextRequest) {
  const user = req.nextUrl.searchParams.get("user") ?? "";
  const db = await readDB();
  return NextResponse.json(filterForUser(db, user));
}

const actionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("create-group"),
    name: z.string().trim().min(2).max(60),
    topic: z.string().trim().min(1).max(120),
    visibility: z.enum(["public", "private"]).default("public"),
    member: z.string().min(1),
  }),
  z.object({
    type: z.literal("join-group"),
    groupId: z.string(),
    member: z.string().min(1).max(40),
  }),
  z.object({
    type: z.literal("join-by-code"),
    inviteCode: z.string().trim().min(4).max(12),
    member: z.string().min(1).max(40),
  }),
  z.object({
    type: z.literal("leave-group"),
    groupId: z.string(),
    member: z.string().min(1),
  }),
  z.object({
    type: z.literal("create-post"),
    groupId: z.string(),
    author: z.string().min(1),
    content: z.string().trim().min(1).max(500),
  }),
  z.object({
    type: z.literal("reply-post"),
    postId: z.string(),
    author: z.string().min(1),
    content: z.string().trim().min(1).max(300),
  }),
  z.object({
    type: z.literal("like-post"),
    postId: z.string(),
  }),
]);

export async function POST(req: NextRequest) {
  const json = await req.json();
  const parsed = actionSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid community action" }, { status: 400 });
  }

  const db = await readDB();
  const act = parsed.data;
  let currentUser = "";
  let joinedGroupId: string | undefined;

  if (act.type === "create-group") {
    currentUser = act.member;
    const newGroup: StudyGroup = {
      id: `g-${Date.now()}`,
      name: act.name,
      topic: act.topic,
      visibility: act.visibility,
      inviteCode: makeInviteCode(),
      owner: act.member,
      members: [act.member],
    };
    db.groups.unshift(newGroup);
    joinedGroupId = newGroup.id;
  } else if (act.type === "join-group") {
    currentUser = act.member;
    const target = db.groups.find((g) => g.id === act.groupId);
    if (!target) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }
    if (target.visibility === "private" && !target.members.includes(act.member)) {
      return NextResponse.json({ error: "Private group requires an invite code" }, { status: 403 });
    }
    db.groups = db.groups.map((g) =>
      g.id === act.groupId && !g.members.includes(act.member)
        ? { ...g, members: [...g.members, act.member] }
        : g
    );
    joinedGroupId = act.groupId;
  } else if (act.type === "join-by-code") {
    currentUser = act.member;
    const code = act.inviteCode.toUpperCase();
    const target = db.groups.find((g) => g.inviteCode?.toUpperCase() === code);
    if (!target) {
      return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
    }
    if (!target.members.includes(act.member)) {
      target.members.push(act.member);
    }
    joinedGroupId = target.id;
  } else if (act.type === "leave-group") {
    currentUser = act.member;
    db.groups = db.groups.map((g) =>
      g.id === act.groupId
        ? { ...g, members: g.members.filter((m) => m !== act.member) }
        : g
    );
  } else if (act.type === "create-post") {
    currentUser = act.author;
    db.posts.unshift({
      id: `gp-${Date.now()}`,
      groupId: act.groupId,
      author: act.author,
      content: act.content,
      time: "Just now",
      likes: 1,
      replies: [],
    });
  } else if (act.type === "reply-post") {
    currentUser = act.author;
    db.posts = db.posts.map((p) =>
      p.id === act.postId
        ? {
            ...p,
            replies: [
              ...p.replies,
              { id: `r-${Date.now()}`, author: act.author, content: act.content, time: "Just now" },
            ],
          }
        : p
    );
  } else if (act.type === "like-post") {
    currentUser = req.nextUrl.searchParams.get("user") ?? "";
    db.posts = db.posts.map((p) =>
      p.id === act.postId ? { ...p, likes: p.likes + 1 } : p
    );
  }

  await writeDB(db);
  return NextResponse.json({ ...filterForUser(db, currentUser), activeGroupId: joinedGroupId });
}
