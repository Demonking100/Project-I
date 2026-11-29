"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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
  Link2,
  RefreshCw,
} from "lucide-react";

function CommunityInner() {
  const { userName, setProfile } = useNestStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [posts, setPosts] = useState<GroupPost[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("g-dsa");
  const [draft, setDraft] = useState("");
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [inviteInput, setInviteInput] = useState("");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);

  const [groupModal, setGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupTopic, setNewGroupTopic] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");

  const [nameModal, setNameModal] = useState(false);
  const [tempName, setTempName] = useState(userName);
  const chatEndRef = useRef<HTMLDivElement>(null);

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

  // Auto-join when visiting /community?join=CODE
  useEffect(() => {
    const joinCode = searchParams.get("join");
    if (joinCode && userName) {
      act({ type: "join-by-code", inviteCode: joinCode.trim(), member: userName }).then(() => {
        router.replace("/community");
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, userName]);

  // Initial load + 2.5s live polling like Discord/WhatsApp
  useEffect(() => {
    load();
    const id = setInterval(load, 2500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userName]);

  const myGroups = groups.filter(
    (g) => g.members.includes(userName) || g.owner === userName
  );
  const discoverPublicGroups = groups.filter(
    (g) => g.visibility === "public" && !g.members.includes(userName) && g.owner !== userName
  );

  const activeGroup = groups.find((g) => g.id === selectedGroupId) ?? groups[0];
  const isMemberOfActive = activeGroup
    ? activeGroup.members.includes(userName) || activeGroup.owner === userName
    : false;
  // Show chronological order (oldest -> newest) for WhatsApp/Discord chat flow
  const groupPosts = posts
    .filter((p) => p.groupId === activeGroup?.id)
    .slice()
    .reverse();

  const handleJoinInput = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    // Support pasting full invite link OR just the 6-char code
    const match = trimmed.match(/[?&]join=([A-Za-z0-9]+)/);
    const code = match ? match[1] : trimmed;
    act({ type: "join-by-code", inviteCode: code, member: userName });
    setInviteInput("");
  };

  const copyInvite = (type: "code" | "link", code: string) => {
    const value =
      type === "link" && typeof window !== "undefined"
        ? `${window.location.origin}/community?join=${code}`
        : code;
    navigator.clipboard.writeText(value);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Study Grounds</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Live group chat — share an invite link or code so anyone can join & talk in real time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTempName(userName);
              setNameModal(true);
            }}
            className="rounded-full bg-[var(--card)] border border-[var(--card-border)] px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 hover:border-[var(--primary)]/50 cursor-pointer"
            title="Switch handle to test chatting as another user"
          >
            <RefreshCw className="w-3 h-3 text-[var(--sage)]" />
            <span>{userName}</span>
          </button>
          <Button onClick={() => setGroupModal(true)}>
            <Plus className="w-4 h-4" /> Create Group
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-3.5 space-y-2">
            <div className="text-xs font-bold flex items-center gap-1.5 text-[var(--text-muted)]">
              <KeyRound className="w-3.5 h-3.5 text-[var(--purple)]" /> Join via Code or Link
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleJoinInput(inviteInput);
              }}
              className="flex gap-2"
            >
              <input
                value={inviteInput}
                onChange={(e) => setInviteInput(e.target.value)}
                placeholder="Code or invite link..."
                className="flex-1 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-3.5 py-1.5 text-xs outline-none"
              />
              <Button type="submit" variant="soft" className="text-xs px-3 py-1.5">
                Join
              </Button>
            </form>
            {inviteError && <div className="text-[11px] font-bold text-[var(--primary)]">{inviteError}</div>}
          </Card>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
              Your Groups ({myGroups.length})
            </h2>
            {myGroups.length === 0 ? (
              <Card className="p-4 text-xs text-[var(--text-muted)]">
                Join a public group below or create your own!
              </Card>
            ) : (
              myGroups.map((g) => (
                <Card
                  key={g.id}
                  onClick={() => setSelectedGroupId(g.id)}
                  className={`p-3.5 space-y-1 cursor-pointer ${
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

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
              Public Groups ({discoverPublicGroups.length})
            </h2>
            {discoverPublicGroups.map((g) => (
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
            ))}
          </div>
        </div>

        {/* Right: WhatsApp / Discord Style Live Chat */}
        <Card className="lg:col-span-8 flex flex-col h-[72vh] min-h-[500px] p-0 overflow-hidden">
          {activeGroup && (
            <div className="p-4 border-b border-[var(--card-border)] flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-soft)]">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-bold text-base">{activeGroup.name}</h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold inline-flex items-center gap-1 ${
                      activeGroup.visibility === "private"
                        ? "bg-[var(--purple-soft)] text-[var(--purple)]"
                        : "bg-[var(--sage-soft)] text-[var(--sage)]"
                    }`}
                  >
                    {activeGroup.visibility === "private" ? (
                      <>
                        <Lock className="w-2.5 h-2.5" /> Private
                      </>
                    ) : (
                      <>
                        <Globe className="w-2.5 h-2.5" /> Public
                      </>
                    )}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {activeGroup.members.length} members: {activeGroup.members.slice(0, 4).join(", ")}
                  {activeGroup.members.length > 4 ? ` +${activeGroup.members.length - 4}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {activeGroup.inviteCode && (
                  <>
                    <button
                      type="button"
                      onClick={() => copyInvite("code", activeGroup.inviteCode!)}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--card)] border border-[var(--card-border)] px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:border-[var(--purple)]"
                      title="Copy invite code"
                    >
                      {copiedType === "code" ? <Check className="w-3 h-3 text-[var(--sage)]" /> : <Copy className="w-3 h-3" />}
                      {activeGroup.inviteCode}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyInvite("link", activeGroup.inviteCode!)}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--purple-soft)] text-[var(--purple)] px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                      title="Copy invite link to open in another browser/tab"
                    >
                      {copiedType === "link" ? <Check className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
                      {copiedType === "link" ? "Link Copied!" : "Copy Invite Link"}
                    </button>
                  </>
                )}

                {isMemberOfActive ? (
                  <Button
                    variant="ghost"
                    onClick={() => act({ type: "leave-group", groupId: activeGroup.id, member: userName })}
                    className="text-xs px-2.5 py-1"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Leave
                  </Button>
                ) : (
                  <Button
                    onClick={() => act({ type: "join-group", groupId: activeGroup.id, member: userName })}
                    className="text-xs px-3.5 py-1"
                  >
                    Join
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {groupPosts.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)] text-center">
                No messages yet. Say hi or share your Invite Link to chat live with friends!
              </div>
            ) : (
              groupPosts.map((post) => {
                const isMe = post.author === userName;
                return (
                  <div
                    key={post.id}
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm space-y-1.5 ${
                        isMe
                          ? "bg-[var(--primary)] text-white rounded-br-sm"
                          : "bg-[var(--bg-soft)] border border-[var(--card-border)] rounded-bl-sm"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[11px] opacity-80 font-bold">
                        <span>{isMe ? "You" : post.author}</span>
                        <span>{post.time}</span>
                      </div>
                      <p className="leading-relaxed">{post.content}</p>

                      <div className="flex items-center gap-3 text-[11px] font-bold opacity-85 pt-0.5">
                        <button
                          type="button"
                          onClick={() => act({ type: "like-post", postId: post.id })}
                          className="flex items-center gap-1 cursor-pointer hover:opacity-100"
                        >
                          <Heart className="w-3 h-3" /> {post.likes}
                        </button>
                        {isMemberOfActive && (
                          <button
                            type="button"
                            onClick={() =>
                              setReplyOpenId((prev) => (prev === post.id ? null : post.id))
                            }
                            className="flex items-center gap-1 cursor-pointer hover:opacity-100"
                          >
                            <MessageCircle className="w-3 h-3" /> {post.replies.length} Reply
                          </button>
                        )}
                      </div>

                      {post.replies.length > 0 && (
                        <div
                          className={`mt-1.5 pl-2.5 border-l-2 space-y-1 text-xs ${
                            isMe ? "border-white/40" : "border-[var(--card-border)]"
                          }`}
                        >
                          {post.replies.map((r) => (
                            <div key={r.id}>
                              <span className="font-bold">{r.author === userName ? "You" : r.author}: </span>
                              <span>{r.content}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {replyOpenId === post.id && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const text = replyDrafts[post.id]?.trim();
                            if (!text) return;
                            act({ type: "reply-post", postId: post.id, author: userName, content: text });
                            setReplyDrafts((prev) => ({ ...prev, [post.id]: "" }));
                            setReplyOpenId(null);
                          }}
                          className="flex gap-1.5 pt-1"
                        >
                          <input
                            value={replyDrafts[post.id] ?? ""}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                            }
                            placeholder="Reply..."
                            className="flex-1 rounded-full bg-[var(--card)] text-[var(--text)] px-3 py-1 text-xs outline-none"
                          />
                          <button
                            type="submit"
                            className="rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                          >
                            Send
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Bottom Message Input Bar */}
          {activeGroup && isMemberOfActive ? (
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
                setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
              }}
              className="p-3 border-t border-[var(--card-border)] bg-[var(--bg-soft)] flex gap-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message #${activeGroup.name}...`}
                className="flex-1 rounded-full bg-[var(--card)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
              <Button type="submit" aria-label="Send message">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          ) : (
            <div className="p-3 border-t border-[var(--card-border)] bg-[var(--bg-soft)] text-center text-xs text-[var(--text-muted)]">
              Join this group to send messages.
            </div>
          )}
        </Card>
      </div>

      {/* Create Group Modal */}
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
                  Listed for everyone + invite link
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
                  Only joinable via code or link
                </div>
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full">
            Create {visibility === "public" ? "Public" : "Private"} Group
          </Button>
        </form>
      </Modal>

      {/* Switch Handle Modal for quick 2-user testing */}
      <Modal open={nameModal} onClose={() => setNameModal(false)} title="Switch Your Chat Handle">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!tempName.trim()) return;
            setProfile({ userName: tempName.trim() });
            setNameModal(false);
          }}
          className="space-y-3"
        >
          <p className="text-xs text-[var(--text-muted)]">
            Want to test how another person&apos;s messages look? Switch your handle here or open the
            <strong> Copy Invite Link</strong> in an Incognito window!
          </p>
          <input
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            placeholder="e.g. StudyBuddy-99"
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none"
            required
          />
          <Button type="submit" className="w-full">
            Switch Handle
          </Button>
        </form>
      </Modal>
    </div>
  );
}

export default function CommunityPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--text-muted)]">Loading Study Grounds...</div>}>
      <CommunityInner />
    </Suspense>
  );
}
