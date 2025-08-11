"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

export default function EventsForm({ defaultParams }: { defaultParams: Record<string, string> }) {
  const router = useRouter();

  const onSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const [k, v] of fd.entries()) {
      if (typeof v === "string" && v.trim()) params.set(k, v);
    }
    router.push("/?" + params.toString());
  }, [router]);

  return (
    <form onSubmit={onSubmit} className="grid md:grid-cols-5 gap-3 bg-white p-3 rounded-2xl shadow">
      <input
        name="text"
        defaultValue={defaultParams.text}
        placeholder="Search (e.g. jazz, design)"
        className="border rounded-xl px-3 py-2"
      />
      <input
        name="keyword"
        defaultValue={defaultParams.keyword}
        placeholder="Keyword ID(s) (comma-separated)"
        className="border rounded-xl px-3 py-2"
      />
      <select name="language" defaultValue={defaultParams.language} className="border rounded-xl px-3 py-2">
        <option value="en">English</option>
        <option value="fi">Finnish</option>
        <option value="sv">Swedish</option>
      </select>
      <select name="start" defaultValue={defaultParams.start} className="border rounded-xl px-3 py-2">
        <option value="today">Today</option>
        <option value="now">Now</option>
        <option value="this_week">This week</option>
        <option value="next_week">Next week</option>
      </select>
      <button type="submit" className="bg-black text-white rounded-xl px-4 py-2 font-medium">Update</button>
    </form>
  );
}
