"use client";

import React, { useEffect, useState } from "react";
import { Card, Tabs, Button, Modal } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import type { StudyGroup, GroupPost } from "@/app/api/community/route";
import { Heart, MessageCircle, Plus, Users, UserPlus, Send } from "lucide-react";

export default function CommunityPage() {
  const userName = useNestStore((s) => s.userName);
  const [tab, setTab] = useState<"groups" | "feed">("groups");
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [posts, setPosts] = useState<GroupPost[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("g-dsa");
  const [draft, setDraft] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [memberInput, setMemberInput] = useState("");
  const [groupModal, setGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupTopic, setNewGroupTopic] = useState("");

  const load = async () => {
    const res = await fetch("/api/community");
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
  }, []);

  const act = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { groups: StudyGroup[]; posts: GroupPost[] };
      setGroups(data.groups);
      setPosts(data.posts);
    }
  };

  const activeGroup = groups.find((g) => g.id === selectedGroupId) ?? groups[0];
  const visiblePosts =
    tab === "feed"
      ? posts
      : posts.filter((p) => p.groupId === (activeGroup?.id ?? selectedGroupId));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Study Grounds</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Join study groups, add members, and discuss topics together.
          </p>
        </div>
        <Button onClick={() => setGroupModal(true)}>
          <Plus className="w-4 h-4" /> Create Group
        </Button>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: "groups", label: "Study Groups" },
          { value: "feed", label: "All Conversations" },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Groups Sidebar */}
        <div className="lg:col-span-4 space-y-3">
          {groups.map((g) => {
            const isMember = g.members.includes(userName);
            const active = activeGroup?.id === g.id && tab === "groups";
            return (
              <Card
                key={g.id}
                onClick={() => {
                  setSelectedGroupId(g.id);
                  setTab("groups");
                }}
                className={`p-4 space-y-2 ${active ? "ring-2 ring-[var(--primary)]" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm">{g.name}</span>
                  <span className="text-[11px] font-bold text-[var(--text-muted)] flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {g.members.length}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)]">{g.topic}</p>
                {!isMember && (
                  <Button
                    variant="soft"
                    onClick={(e) => {
                      e.stopPropagation();
                      act({ type: "add-member", groupId: g.id, member: userName });
                    }}
                    className="w-full text-xs py-1"
                  >
                    Join Group
                  </Button>
                )}
              </Card>
            );
          })}
        </div>

        {/* Group Thread / Feed */}
        <div className="lg:col-span-8 space-y-4">
          {tab === "groups" && activeGroup && (
            <Card className="p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg">{activeGroup.name}</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Members: {activeGroup.members.join(", ")}
                  </p>
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!memberInput.trim()) return;
                  act({
                    type: "add-member",
                    groupId: activeGroup.id,
                    member: memberInput.trim(),
                  });
                  setMemberInput("");
                }}
                className="flex gap-2"
              >
                <input
                  value={memberInput}
                  onChange={(e) => setMemberInput(e.target.value)}
                  placeholder="Add member handle (e.g.ZenFox-12)..."
                  className="flex-1 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-3.5 py-1.5 text-xs outline-none"
                />
                <Button type="submit" variant="soft" className="text-xs px-3 py-1.5">
                  <UserPlus className="w-3.5 h-3.5" /> Add
                </Button>
              </form>
            </Card>
          )}

          {/* Post Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim() || !activeGroup) return;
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
              placeholder={`Message ${activeGroup?.name ?? "group"}...`}
              className="flex-1 rounded-full bg-[var(--card)] border border-[var(--card-border)] px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <Button type="submit" aria-label="Send message">
              <Send className="w-4 h-4" />
            </Button>
          </form>

          {/* Posts + Threaded Replies */}
          <div className="space-y-3">
            {visiblePosts.map((post) => (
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
              </Card>
            ))}
          </div>
        </div>
      </div>

      <Modal open={groupModal} onClose={() => setGroupModal(false)} title="Create Study Group">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newGroupName.trim()) return;
            act({
              type: "create-group",
              name: newGroupName.trim(),
              topic: newGroupTopic.trim() || "Focused study group",
              member: userName,
            });
            setNewGroupName("");
            setNewGroupTopic("");
            setGroupModal(false);
          }}
          className="space-y-3"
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
          <Button type="submit" className="w-full">Create Group</Button>
        </form>
      </Modal>
    </div>
  );
}
