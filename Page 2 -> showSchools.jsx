Step 1 : Create the page file
Create /pages/showSchools.jsx and paste the code below.
  // pages/showSchools.jsx
import { useEffect, useState } from "react";

export default function ShowSchools() {
  // --- UI state
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- Filter / sort / pagination state
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // options: newest, name_asc, name_desc
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 9; // cards per page

  // --- Fetch schools from API on mount
  useEffect(() => {
    async function fetchSchools() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/getSchools");
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const data = await res.json();
        setSchools(data || []);
      } catch (err) {
        setError(err.message || "Failed to fetch schools");
      } finally {
        setLoading(false);
      }
    }
    fetchSchools();
  }, []);

  // --- Derived values
  const cities = Array.from(new Set(schools.map((s) => s.city).filter(Boolean))).sort();

  // Filtering
  const filtered = schools.filter((s) => {
    const q = search.trim().toLowerCase();
    const name = (s.name || "").toLowerCase();
    const addr = (s.address || "").toLowerCase();

    const matchesSearch = !q || name.includes(q) || addr.includes(q);
    const matchesCity = !cityFilter || s.city === cityFilter;

    return matchesSearch && matchesCity;
  });

  // Sorting (make a new array so we don't mutate original)
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "name_asc") return (a.name || "").localeCompare(b.name || "");
    if (sortBy === "name_desc") return (b.name || "").localeCompare(a.name || "");
    // newest by id desc (assumes auto-increment id)
    return (b.id || 0) - (a.id || 0);
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  // keep current page valid when filters change
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [totalPages, currentPage]);

  const start = (currentPage - 1) * perPage;
  const pageItems = sorted.slice(start, start + perPage);

  // Helper to display address concisely
  const shortAddress = (s) => {
    const parts = [];
    if (s.address) parts.push(s.address);
    if (s.city) parts.push(s.city);
    return parts.join(", ");
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Schools</h1>

        <div className="flex gap-2 items-center">
          <a
            href="/addSchool"
            className="hidden sm:inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            aria-label="Add a school"
          >
            + Add School
          </a>
        </div>
      </header>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by name or address"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          className="border p-2 rounded w-full"
          aria-label="Search schools"
        />

        <select
          value={cityFilter}
          onChange={(e) => { setCityFilter(e.target.value); setCurrentPage(1); }}
          className="border p-2 rounded"
          aria-label="Filter by city"
        >
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value); }}
          className="border p-2 rounded"
          aria-label="Sort schools"
        >
          <option value="newest">Newest</option>
          <option value="name_asc">Name ↑</option>
          <option value="name_desc">Name ↓</option>
        </select>
      </div>

      {/* Content: loading / error / grid */}
      {loading ? (
        // simple skeleton loader
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="border rounded-lg p-4 animate-pulse">
              <div className="bg-gray-200 h-40 w-full rounded mb-4" />
              <div className="h-4 bg-gray-200 rounded mb-2 w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-red-600">Error: {error}</div>
      ) : sorted.length === 0 ? (
        <div className="text-gray-700">No schools found. Try broadening your filters.</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {pageItems.map((school) => {
              const imgSrc = school.image ? `/schoolImages/${school.image}` : "/placeholder.png";
              return (
                <article
                  key={school.id}
                  className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition transform hover:-translate-y-0.5"
                >
                  <div className="w-full h-44 bg-gray-100 overflow-hidden">
                    <img
                      src={imgSrc}
                      alt={school.name || "School image"}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => { e.currentTarget.src = "/placeholder.png"; }}
                    />
                  </div>

                  <div className="p-4">
                    <h2 className="font-semibold text-lg truncate">{school.name}</h2>
                    <p className="text-sm text-gray-600 mt-1">{shortAddress(school)}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-gray-500">City: {school.city || "—"}</span>
                      <a
                        href={`/school/${school.id}`}
                        className="text-sm text-blue-600 hover:underline"
                        aria-label={`View ${school.name}`}
                      >
                        View
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {start + 1}–{Math.min(start + pageItems.length, sorted.length)} of {sorted.length}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Prev
              </button>

              {/* page numbers (small) */}
              <div className="hidden sm:flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const page = i + 1;
                  const active = page === currentPage;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 border rounded ${active ? "bg-blue-600 text-white" : ""}`}
                      aria-current={active ? "page" : undefined}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

Step 2 : Minimal /api/getSchools
Put this at /pages/api/getSchools.js. It simply returns the rows from schools table.
  // pages/api/getSchools.js
import { connectDB } from "@/lib/db"; // adapt path to your db helper

export default async function handler(req, res) {
  try {
    const conn = await connectDB();
    const [rows] = await conn.execute(
      "SELECT id, name, address, city, state, contact, image, email_id FROM schools ORDER BY id DESC"
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error("getSchools error:", err);
    res.status(500).json({ error: "Database error" });
  }
}

Step 3 : Put a placeholder image in /public/placeholder.png

Step 4 : Run & test
Start your dev server:
npm run dev
