"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminPageHeader,
  BtnPrimary,
  BtnSecondary,
  DataTable,
  FieldLabel,
  TextArea,
  TextInput,
  Td,
  Th,
} from "@/components/admin/admin-ui";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  published: boolean;
  updatedAt: string;
};

const emptyPost = {
  id: "",
  title: "",
  excerpt: "",
  content: "",
  category: "General",
  published: false,
};

export default function AdminBlogPage() {
  const [items, setItems] = useState<BlogPost[]>([]);
  const [form, setForm] = useState(emptyPost);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/blog");
    if (!res.ok) {
      setError("Failed to load posts.");
      return;
    }
    const data = (await res.json()) as { items: BlogPost[] };
    setItems(data.items);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startEdit(post: BlogPost) {
    setForm({
      id: post.id,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      published: post.published,
    });
    setEditing(true);
  }

  function resetForm() {
    setForm(emptyPost);
    setEditing(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const method = editing ? "PATCH" : "POST";
    const { id, ...createPayload } = form;
    const body = editing ? form : createPayload;
    const res = await fetch("/api/admin/blog", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setLoading(false);
    if (!res.ok) {
      setError("Save failed.");
      return;
    }
    resetForm();
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/admin/blog?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (form.id === id) resetForm();
    await load();
  }

  return (
    <>
      <AdminPageHeader title="Blog" description="Create and manage blog posts." />

      {error ? (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <div className="min-w-0 overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
          <DataTable>
            <thead>
              <tr>
                <Th>Title</Th>
                <Th>Category</Th>
                <Th>Status</Th>
                <Th>Updated</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <Td colSpan={5} className="text-slate-600">
                    No posts yet.
                  </Td>
                </tr>
              ) : (
                items.map((post) => (
                  <tr key={post.id}>
                    <Td>
                      <span className="font-semibold text-navy-900">{post.title}</span>
                      <br />
                      <span className="text-xs text-slate-600">/{post.slug}</span>
                    </Td>
                    <Td>{post.category}</Td>
                    <Td>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          post.published
                            ? "bg-blue-100 text-blue-600"
                            : "bg-mist text-slate-600"
                        }`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </span>
                    </Td>
                    <Td className="text-xs text-slate-600">
                      {new Date(post.updatedAt).toLocaleDateString()}
                    </Td>
                    <Td className="space-x-2">
                      <button
                        type="button"
                        className="text-sm font-semibold text-blue-600 hover:underline"
                        onClick={() => startEdit(post)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-sm font-semibold text-red-700 hover:underline"
                        onClick={() => void remove(post.id)}
                      >
                        Delete
                      </button>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </DataTable>
        </div>

        <form
          onSubmit={(e) => void save(e)}
          className="space-y-3 rounded-xl border border-line bg-paper p-4 shadow-sm"
        >
          <h2 className="text-sm font-bold text-navy-900">
            {editing ? "Edit post" : "New post"}
          </h2>
          <FormField label="Title" id="post-title">
            <TextInput
              id="post-title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </FormField>
          <FormField label="Category" id="post-cat">
            <TextInput
              id="post-cat"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            />
          </FormField>
          <FormField label="Excerpt" id="post-excerpt">
            <TextArea
              id="post-excerpt"
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
            />
          </FormField>
          <FormField label="Content" id="post-content">
            <TextArea
              id="post-content"
              rows={8}
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="Markdown-style content…"
            />
          </FormField>
          <label className="flex items-center gap-2 text-sm font-medium text-charcoal">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
            />
            Published
          </label>
          <div className="flex gap-2">
            <BtnPrimary type="submit" disabled={loading} className="flex-1">
              {loading ? "Saving…" : editing ? "Update" : "Create"}
            </BtnPrimary>
            {editing ? (
              <BtnSecondary type="button" onClick={resetForm}>
                Cancel
              </BtnSecondary>
            ) : null}
          </div>
        </form>
      </div>
    </>
  );
}

function FormField({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
    </div>
  );
}