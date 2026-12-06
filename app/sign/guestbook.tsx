"use client";

import { FormEvent, useEffect, useState } from "react";
import { Send } from "lucide-react";
import { Navigation } from "../components/nav";

interface SignEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

export default function Guestbook() {
  const [comments, setComments] = useState<SignEntry[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    fetch("/api/sign")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        return result.comments as SignEntry[];
      })
      .then((entries) => {
        if (isMounted) setComments(entries);
      })
      .catch(() => {
        if (isMounted) setError("The guestbook is temporarily unavailable.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim() || isPosting) return;

    setIsPosting(true);
    setError("");

    try {
      const response = await fetch("/api/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);

      setComments((current) => [result.comment, ...current]);
      setName("");
      setMessage("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Your message could not be posted. Please try again.",
      );
    } finally {
      setIsPosting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-tl from-zinc-950 via-black to-zinc-950 text-zinc-100">
      <Navigation />
      <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-32">
        <header className="mb-10 border-b border-zinc-800 pb-7">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-cyan-400">
            Guestbook
          </p>
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            Sign the page
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-400">
            Leave a note. No account needed.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="max-w-sm">
            <label
              htmlFor="sign-name"
              className="mb-2 block text-sm text-zinc-300"
            >
              Name <span className="text-zinc-500">(optional)</span>
            </label>
            <input
              id="sign-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={40}
              autoComplete="name"
              placeholder="Anonymous"
              className="w-full rounded-md border border-zinc-800 bg-zinc-900/70 px-3 py-2.5 text-sm text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-cyan-700"
            />
          </div>

          <div>
            <label
              htmlFor="sign-message"
              className="mb-2 block text-sm text-zinc-300"
            >
              Message
            </label>
            <textarea
              id="sign-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={1000}
              required
              rows={5}
              placeholder="Write a message..."
              className="w-full resize-y rounded-md border border-zinc-800 bg-zinc-900/70 px-3 py-3 text-sm leading-6 text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-cyan-700"
            />
            <div className="mt-1 text-right text-xs text-zinc-500">
              {message.length}/1000
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={isPosting || !message.trim()}
              className="inline-flex items-center gap-2 rounded-md bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={15} aria-hidden="true" />
              {isPosting ? "Posting..." : "Post message"}
            </button>
            {error && (
              <p role="alert" className="text-sm text-rose-400">
                {error}
              </p>
            )}
          </div>
        </form>

        <section className="mt-14" aria-labelledby="messages-heading">
          <div className="mb-4 flex items-baseline justify-between border-b border-zinc-800 pb-3">
            <h2 id="messages-heading" className="text-lg font-medium">
              Messages
            </h2>
            <span className="text-sm text-zinc-500">{comments.length}</span>
          </div>

          {isLoading ? (
            <p className="py-8 text-sm text-zinc-500">Loading messages...</p>
          ) : comments.length ? (
            <ul className="divide-y divide-zinc-800">
              {comments.map((comment) => (
                <li key={comment.id} className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="text-sm font-medium text-zinc-200">
                      {comment.name}
                    </p>
                    <time
                      dateTime={comment.createdAt}
                      className="text-xs text-zinc-500"
                    >
                      {new Date(comment.createdAt).toLocaleDateString(
                        undefined,
                        { year: "numeric", month: "short", day: "numeric" },
                      )}
                    </time>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-zinc-400">
                    {comment.message}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-sm text-zinc-500">
              No messages yet. Leave the first one.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}