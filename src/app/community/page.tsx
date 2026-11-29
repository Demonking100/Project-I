"use client";

import React, { useState } from "react";
import { Card, Tabs, Button } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import { Heart, MessageCircle, Plus } from "lucide-react";

export default function CommunityPage() {
  const { communityPosts, toggleLikePost, addCommunityPost } = useNestStore();
  const [tab, setTab] = useState<"feed" | "buddies" | "groups">("feed");
  const [draft, setDraft] = useState("");

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addCommunityPost(draft.trim());
    setDraft("");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Community</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Celebrate small wins with gentle study buddies.
        </p>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: "feed", label: "Feed" },
          { value: "buddies", label: "Buddies" },
          { value: "groups", label: "Groups" },
        ]}
      />

      {tab === "feed" && (
        <>
          <form onSubmit={handlePost} className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="What are you proud of today?"
              className="flex-1 rounded-full bg-[var(--card)] border border-[var(--card-border)] px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <Button type="submit" aria-label="Post">
              <Plus className="w-4 h-4" />
            </Button>
          </form>

          <div className="space-y-3">
            {communityPosts.map((post) => (
              <Card key={post.id} className="p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{ backgroundColor: post.avatarColor }}
                  >
                    🐼
                  </div>
                  <div>
                    <div className="font-bold text-sm">{post.author}</div>
                    <div className="text-xs text-[var(--text-muted)]">{post.time}</div>
                  </div>
                </div>
                <p className="text-sm leading-relaxed">{post.content}</p>
                <div className="flex items-center gap-4 text-xs font-bold text-[var(--text-muted)]">
                  <button
                    type="button"
                    onClick={() => toggleLikePost(post.id)}
                    className={`flex items-center gap-1 cursor-pointer ${
                      post.liked ? "text-[var(--primary)]" : ""
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${post.liked ? "fill-current" : ""}`} />
                    {post.likes}
                  </button>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4" /> {post.comments}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === "buddies" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {["Sammy Panda • Lvl 14", "Happy Owl • Lvl 11", "Mochi Fox • Lvl 9"].map((b) => (
            <Card key={b} className="p-4 flex items-center justify-between">
              <span className="font-bold text-sm">{b}</span>
              <span className="text-xs font-bold text-[var(--sage)]">Active</span>
            </Card>
          ))}
        </div>
      )}

      {tab === "groups" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {["Morning Readers 📚", "DSA Study Nest 💻", "Mindful Mornings 🌿"].map((g) => (
            <Card key={g} className="p-4 flex items-center justify-between">
              <span className="font-bold text-sm">{g}</span>
              <Button variant="soft" className="text-xs px-3 py-1">
                Joined
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
