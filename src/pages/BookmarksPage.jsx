import { useEffect, useMemo, useState } from "react";
import BookmarkCard from "../components/bookmarks/BookmarkCard.jsx";
import PageTitle from "../components/layout/PageTitle.jsx";
import { useBookmarks } from "../contexts/BookmarksContext.jsx";
import useDocumentTitle from "../hooks/useDocumentTitle.jsx";

import { Link } from "react-router-dom";

const sortOptions = ["Name", "Category", "Area", "Recently added"];

export default function BookmarksPage() {
  const { bookmarks } = useBookmarks();
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [sort, setSort] = useState("Recently added");
  useDocumentTitle("Bookmarks");

  const tabs = useMemo(() => {
    const cats = Array.from(
      new Set(bookmarks.map((b) => b.category).filter(Boolean)),
    );
    cats.sort((a, b) => a.localeCompare(b));
    return ["All", ...cats];
  }, [bookmarks]);

  useEffect(() => {
    if (!tabs.includes(activeTab)) setActiveTab("All");
  }, [tabs, activeTab]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = bookmarks.filter((m) => {
      const title = (m.title || "").toLowerCase();
      const category = (m.category || "").toLowerCase();
      const area = (m.area || "").toLowerCase();
      const matchesQuery =
        !q || title.includes(q) || category.includes(q) || area.includes(q);
      const matchesTab =
        activeTab === "All" || category === activeTab.toLowerCase();
      return matchesQuery && matchesTab;
    });

    const sorted = [...list];
    if (sort === "Name")
      sorted.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    if (sort === "Category")
      sorted.sort((a, b) => (a.category || "").localeCompare(b.category || ""));
    if (sort === "Area")
      sorted.sort((a, b) => (a.area || "").localeCompare(b.area || ""));
    // Bookmarks are stored newest first, including older entries with UUID timestamps.
    return sorted;
  }, [bookmarks, query, activeTab, sort]);

  return (
    <section className="flex w-full flex-col gap-6">
      <PageTitle
        title="Saved meals"
        eyebrow="Bookmarks"
        action={
          <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input input-bordered w-full min-w-0 sm:w-56"
              aria-label="Search bookmarks"
              placeholder="Search bookmarks"
            />
            <select
              className="select select-bordered w-full sm:w-44"
              aria-label="Sort bookmarks"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {sortOptions.map((opt) => (
                <option key={opt}>{opt}</option>
              ))}
            </select>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`btn btn-sm rounded-full ${
              activeTab === tab
                ? "btn-primary text-white"
                : "btn-ghost border border-base-200"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-base-300 bg-base-100 p-10 text-center">
          <p className="text-lg font-semibold">
            {bookmarks.length ? "No matching bookmarks" : "No bookmarks yet"}
          </p>
          <p className="text-base-content/70">
            {bookmarks.length
              ? "Try another search or category."
              : "Save a meal to see it here."}
          </p>
          <Link className="btn btn-primary" to="/">
            Explore meals
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((meal) => (
            <BookmarkCard key={meal.id} meal={meal} onRemove={() => {}} />
          ))}
        </div>
      )}
    </section>
  );
}
