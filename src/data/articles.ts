export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  author: string;
}

export const articles: Article[] = [
  {
    slug: "the-weight-of-empty-rooms",
    title: "The Weight of Empty Rooms",
    excerpt: "There is a particular silence that inhabits abandoned spaces—not the absence of sound, but a presence unto itself. These rooms remember what we have forgotten.",
    date: "December 2025",
    readTime: "8 min read",
    author: "almas_poeticas"
  },
  {
    slug: "nocturnal-cities",
    title: "Nocturnal Cities",
    excerpt: "At three in the morning, cities reveal their true nature. The facades we construct for daylight hours dissolve into fog and streetlight, and something more honest emerges.",
    date: "November 2025",
    readTime: "12 min read",
    author: "hesitant_whispers"
  },
  {
    slug: "on-slowness",
    title: "On Slowness",
    excerpt: "We have lost the art of lingering. Everything demands speed, efficiency, the shortest path between two points. But what lives in the spaces we skip over?",
    date: "October 2025",
    readTime: "6 min read",
    author: "the_silent_scribe"
  },
];
