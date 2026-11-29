import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { promises as fs } from "fs";
import path from "path";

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
  members: string[];
}

interface CommunityDB {
  groups: StudyGroup[];
  posts: GroupPost[];
}

const DB_PATH = path.join(process.cwd(), ".nest-community.json");

const DEFAULT_DB: CommunityDB = {
  groups: [
    { id: "g-dsa", name: "DSA & Coding Ground", topic: "Algorithms, LeetCode & System Design", members: ["SilentPanda-402", "ZenOwl-119"] },
    { id: "g-exams", name: "Exam Prep Room", topic: "Daily Pomodoro sprints & notes", members: ["CalmFox-881"] },
    { id: "g-calm", name: "Mindful Study Club", topic: "Breathing, journaling & steady habits", members: ["BrightBear-204"] },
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

async function readDB(): Promise<CommunityDB> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as CommunityDB;
  } catch {
    return DEFAULT_DB;
  }
}

async function writeDB(db: CommunityDB): Promise<void> {
  try {
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Read-only fs fallback (e.g. serverless)
  }
}

export async function GET() {
  const db = await readDB();
  return NextResponse.json(db);
}

const actionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("create-group"),
    name: z.string().min(2).max(60),
    topic: z.string().min(2).max(120),
    member: z.string().min(1),
  }),
  z.object({
    type: z.literal("add-member"),
    groupId: z.string(),
    member: z.string().min(1).max(40),
  }),
  z.object({
    type: z.literal("create-post"),
    groupId: z.string(),
    author: z.string().min(1),
    content: z.string().min(1).max(500),
  }),
  z.object({
    type: z.literal("reply-post"),
    postId: z.string(),
    author: z.string().min(1),
    content: z.string().min(1).max(300),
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

  if (act.type === "create-group") {
    db.groups.unshift({
      id: `g-${Date.now()}`,
      name: act.name,
      topic: act.topic,
      members: [act.member],
    });
  } else if (act.type === "add-member") {
    db.groups = db.groups.map((g) =>
      g.id === act.groupId && !g.members.includes(act.member)
        ? { ...g, members: [...g.members, act.member] }
        : g
    );
  } else if (act.type === "create-post") {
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
    db.posts = db.posts.map((p) =>
      p.id === act.postId ? { ...p, likes: p.likes + 1 } : p
    );
  }

  await writeDB(db);
  return NextResponse.json(db);
}
