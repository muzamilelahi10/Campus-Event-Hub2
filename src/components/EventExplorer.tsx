"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { EventCard } from "@/lib/events";

export default function EventExplorer({ events }: { events: EventCard[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(events.map((event) => event.category)))];
  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesCategory = category === "All" || event.category === category;
    const matchesQuery = `${event.title} ${event.location} ${event.description}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  }), [category, events, query]);

  return (
    <>
      <div className="search-panel">
        <input aria-label="Search events" placeholder="Search events or locations..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <p aria-live="polite">{filteredEvents.length} event{filteredEvents.length === 1 ? "" : "s"} found</p>
      <div className="grid event-grid">
        {filteredEvents.map((event) => (
          <article className="card" key={event.id}>
            <div className="event-card-image">
              <img src={event.image} alt="" loading="lazy" />
              <span className="tag">{event.category}</span>
            </div>
            <div className="event-card-content">
              <h3>{event.title}</h3>
              <p className="card-description">{event.description}</p>
              <div className="card-meta"><span>{event.date}</span><span>{event.location}</span></div>
              <Link className="card-link" href={`/events/${event.id}`}>View details</Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
