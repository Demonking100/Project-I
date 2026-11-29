"use client";

import React, { useEffect, useState } from "react";
import { Card, Button, Modal } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import type { StudyGroup, GroupPost } from "@/app/api/community/route";
import {
  Heart,
  MessageCircle,
  Plus,
  Users,
  Send,
  Globe,
  Lock,
  Copy,
  Check,
  KeyRound,
  LogOut,
} from "lucide-react";

export default function CommunityPage() {
  const userName = useNestStore((s) => s.userName);
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [posts, setPosts] = useState<GroupPost[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("g-dsa");
  const [draft, setDraft] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [inviteInput, setInviteInput] = useState("");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [groupModal, setGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupTopic, setNewGroupTopic] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");

  const load = async () => {
    const res = await fetch(`/api/community?user=${encodeURIComponent(userName)}`);
    if (res.ok) {
      const data = (await res.json()) as { groups: StudyGroup[]; posts: GroupPost[] };
      setGroups(data.groups);
      setPosts(data.posts);
      if (data.groups.length > 0 && !data.groups.some((g) => g.id === selectedGroupId)) {
        setSelectedGroupId(data.groups[0].id);
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userName]);

  const act = async (payload: Record<string, unknown>) => {
    setInviteError(null);
    const res = await fetch(`/api/community?user=${encodeURIComponent(userName)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      groups?: StudyGroup[];
      posts?: GroupPost[];
      activeGroupId?: string;
      error?: string;
    };
    if (!res.ok) {
      setInviteError(data.error ?? "Action failed");
      return;
    }
    if (data.groups) setGroups(data.groups);
    if (data.posts) setPosts(data.posts);
    if (data.activeGroupId) setSelectedGroupId(data.activeGroupId);
  };

  const myGroups = groups.filter(
    (g) => g.members.includes(userName) || g.owner === userName
  );
  const discoverPublicGroups = groups.filter(
    (g) => g.visibility === "public" && !g.members.includes(userName) && g.owner !== userName
  );

  const activeGroup = groups.find((g) => g.id === selectedGroupId) ?? groups[0];
  const isMemberOfActive =
    activeGroup ? activeGroup.members.includes(userName) || activeGroup.owner === userName : false;
  const groupPosts = posts.filter((p) => p.groupId === activeGroup?.id);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Study Grounds</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Create public or private study groups, join public rooms, and chat together.
          </p>
        </div>
        <Button onClick={() => setGroupModal(true)}>
          <Plus className="w-4 h-4" /> Create Group
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Sidebar: My Groups + Discover Public Groups + Invite Code */}
        <div className="lg:col-span-4 space-y-5">
          {/* Join Private Group by Code */}
          <Card className="p-3.5 space-y-2">
            <div className="text-xs font-bold flex items-center gap-1.5 text-[var(--text-muted)]">
              <KeyRound className="w-3.5 h-3.5 text-[var(--purple)]" /> Join Private Group
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!inviteInput.trim()) return;
                act({ type: "join-by-code", inviteCode: inviteInput.trim(), member: userName });
                setInviteInput("");
              }}
              className="flex gap-2"
            >
              <input
                value={inviteInput}
                onChange={(e) => setInviteInput(e.target.value.toUpperCase())}
                placeholder="Enter invite code..."
                className="flex-1 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-3.5 py-1.5 text-xs uppercase tracking-wider outline-none"
              />
              <Button type="submit" variant="soft" className="text-xs px-3 py-1.5">
                Join
              </Button>
            </form>
            {inviteError && <div className="text-[11px] font-bold text-[var(--primary)]">{inviteError}</div>}
          </Card>

          {/* My Groups */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
              Your Groups ({myGroups.length})
            </h2>
            {myGroups.length === 0 ? (
              <Card className="p-4 text-xs text-[var(--text-muted)]">
                You haven&apos;t joined a group yet. Join a public group below or create one!
              </Card>
            ) : (
              myGroups.map((g) => (
                <Card
                  key={g.id}
                  onClick={() => setSelectedGroupId(g.id)}
                  className={`p-3.5 space-y-1.5 cursor-pointer ${
                    activeGroup?.id === g.id ? "ring-2 ring-[var(--primary)]" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm truncate flex items-center gap-1.5">
                      {g.visibility === "private" ? (
                        <Lock className="w-3.5 h-3.5 text-[var(--purple)] shrink-0" />
                      ) : (
                        <Globe className="w-3.5 h-3.5 text-[var(--sage)] shrink-0" />
                      )}
                      {g.name}
                    </span>
                    <span className="text-[11px] font-bold text-[var(--text-muted)] flex items-center gap-1 shrink-0">
                      <Users className="w-3 h-3" /> {g.members.length}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-1">{g.topic}</p>
                </Card>
              ))
            )}
          </div>

          {/* Public Groups Created by Others */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
              Public Groups ({discoverPublicGroups.length})
            </h2>
            {discoverPublicGroups.length === 0 ? (
              <Card className="p-4 text-xs text-[var(--text-muted)]">
                You&apos;ve joined all available public groups!
              </Card>
            ) : (
              discoverPublicGroups.map((g) => (
                <Card
                  key={g.id}
                  onClick={() => setSelectedGroupId(g.id)}
                  className={`p-3.5 space-y-2 cursor-pointer ${
                    activeGroup?.id === g.id ? "ring-2 ring-[var(--primary)]" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm truncate flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[var(--sage)] shrink-0" />
                      {g.name}
                    </span>
                    <span className="text-[11px] font-bold text-[var(--text-muted)] flex items-center gap-1 shrink-0">
                      <Users className="w-3 h-3" /> {g.members.length}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{g.topic}</p>
                  <Button
                    variant="soft"
                    onClick={(e) => {
                      e.stopPropagation();
                      act({ type: "join-group", groupId: g.id, member: userName });
                    }}
                    className="w-full text-xs py-1"
                  >
                    Join Public Group
                  </Button>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Right: Active Group Conversation */}
        <div className="lg:col-span-8 space-y-4">
          {activeGroup && (
            <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-bold text-lg">{activeGroup.name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1 ${
                      activeGroup.visibility === "private"
                        ? "bg-[var(--purple-soft)] text-[var(--purple)]"
                        : "bg-[var(--sage-soft)] text-[var(--sage)]"
                    }`}
                  >
                    {activeGroup.visibility === "private" ? (
                      <>
                        <Lock className="w-3 h-3" /> Private
                      </>
                    ) : (
                      <>
                        <Globe className="w-3 h-3" /> Public
                      </>
                    )}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {activeGroup.topic} • {activeGroup.members.length} members
                </p>
              </div>

              <div className="flex items-center gap-2">
                {activeGroup.visibility === "private" && activeGroup.inviteCode && (
                  <button
                    type="button"
                    onClick={() => copyCode(activeGroup.inviteCode!)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--purple-soft)] text-[var(--purple)] px-3 py-1.5 text-xs font-bold cursor-pointer"
                    title="Copy private invite code"
                  >
                    Code: {activeGroup.inviteCode}
                    {copiedCode === activeGroup.inviteCode ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}

                {isMemberOfActive ? (
                  <Button
                    variant="ghost"
                    onClick={() => act({ type: "leave-group", groupId: activeGroup.id, member: userName })}
                    className="text-xs px-3 py-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Leave
                  </Button>
                ) : (
                  <Button
                    onClick={() => act({ type: "join-group", groupId: activeGroup.id, member: userName })}
                    className="text-xs px-4 py-1.5"
                  >
                    Join Group
                  </Button>
                )}
              </div>
            </Card>
          )}

          {/* Post Composer (enabled if member of active group) */}
          {activeGroup && isMemberOfActive && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                act({
                  type: "create-post",
                  groupId: activeGroup.id,
                  author: userName,
                  content: draft.trim(),
                });
                setDraft("");
              }}
              className="flex gap-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Write a message in ${activeGroup.name}...`}
                className="flex-1 rounded-full bg-[var(--card)] border border-[var(--card-border)] px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
              <Button type="submit" aria-label="Send message">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          )}

          {/* Posts */}
          <div className="space-y-3">
            {groupPosts.length === 0 ? (
              <Card className="p-8 text-center text-sm text-[var(--text-muted)]">
                No messages yet in this group.{" "}
                {isMemberOfActive ? "Start the conversation above!" : "Join the group to post."}
              </Card>
            ) : (
              groupPosts.map((post) => (
                <Card key={post.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{post.author}</span>
                    <span className="text-xs text-[var(--text-muted)]">{post.time}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{post.content}</p>
                  <div className="flex items-center gap-4 text-xs font-bold text-[var(--text-muted)]">
                    <button
                      type="button"
                      onClick={() => act({ type: "like-post", postId: post.id })}
                      className="flex items-center gap-1 hover:text-[var(--primary)] cursor-pointer"
                    >
                      <Heart className="w-4 h-4" /> {post.likes}
                    </button>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" /> {post.replies.length}
                    </span>
                  </div>

                  {post.replies.length > 0 && (
                    <div className="pl-4 border-l-2 border-[var(--card-border)] space-y-1.5">
                      {post.replies.map((r) => (
                        <div key={r.id} className="text-xs bg-[var(--bg-soft)] rounded-xl p-2">
                          <span className="font-bold">{r.author}: </span>
                          <span>{r.content}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {isMemberOfActive && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const text = replyDrafts[post.id]?.trim();
                        if (!text) return;
                        act({ type: "reply-post", postId: post.id, author: userName, content: text });
                        setReplyDrafts((prev) => ({ ...prev, [post.id]: "" }));
                      }}
                      className="flex gap-2 pt-1"
                    >
                      <input
                        value={replyDrafts[post.id] ?? ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="Write a reply..."
                        className="flex-1 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-3.5 py-1.5 text-xs outline-none"
                      />
                      <Button type="submit" variant="soft" className="text-xs px-3 py-1">
                        Reply
                      </Button>
                    </form>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Create Group Modal (Public or Private) */}
      <Modal open={groupModal} onClose={() => setGroupModal(false)} title="Create Study Group">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newGroupName.trim()) return;
            act({
              type: "create-group",
              name: newGroupName.trim(),
              topic: newGroupTopic.trim() || "Focused study group",
              visibility,
              member: userName,
            });
            setNewGroupName("");
            setNewGroupTopic("");
            setVisibility("public");
            setGroupModal(false);
          }}
          className="space-y-4"
        >
          <input
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            placeholder="Group Name (e.g. JEE Physics Squad)"
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none"
            required
          />
          <input
            value={newGroupTopic}
            onChange={(e) => setNewGroupTopic(e.target.value)}
            placeholder="Topic / Goal"
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none"
          />

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[var(--text-muted)]">Group Visibility</div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setVisibility("public")}
                className={`p-3 rounded-2xl border text-left cursor-pointer transition ${
                  visibility === "public"
                    ? "bg-[var(--sage-soft)] border-[var(--sage)]"
                    : "bg-[var(--bg-soft)] border-[var(--card-border)]"
                }`}
              >
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[var(--sage)]" /> Public
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  Anyone can see & join
                </div>
              </button>
              <button
                type="button"
                onClick={() => setVisibility("private")}
                className={`p-3 rounded-2xl border text-left cursor-pointer transition ${
                  visibility === "private"
                    ? "bg-[var(--purple-soft)] border-[var(--purple)]"
                    : "bg-[var(--bg-soft)] border-[var(--card-border)]"
                }`}
              >
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[var(--purple)]" /> Private
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  Invite code required
                </div>
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full">
            Create {visibility === "public" ? "Public" : "Private"} Group
          </Button>
        </form>
      </Modal>
    </div>
  );
}
