import "server-only";
import events from "@/data/events.json";

// A4 Mitigation 4: data access layer.
// Props passed to a Client Component are serialized into the page.
// Return only the fields the event cards display, so other fields
// (details, time and anything added to the data later) stay on the server.
export type EventCard = {
  id: string;
  title: string;
  category: string;
  date: string;
  location: string;
  description: string;
  image: string;
};

export function getEventCards(): EventCard[] {
  return events.map(({ id, title, category, date, location, description, image }) => ({
    id,
    title,
    category,
    date,
    location,
    description,
    image,
  }));
}
