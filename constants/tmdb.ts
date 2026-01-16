export const TMDB_API_KEY = process.env.EXPO_PUBLIC_TMDB_API_KEY || "";
export const TMDB_ACCESS_TOKEN = process.env.EXPO_PUBLIC_TMDB_ACCESS_TOKEN || "";
export const TMDB_BASE_URL = "https://api.themoviedb.org/3";

// Use Bearer token for API requests (more reliable)
export const tmdbFetch = async (endpoint: string) => {
  const url = endpoint.includes("?")
    ? `${TMDB_BASE_URL}${endpoint}&api_key=${TMDB_API_KEY}`
    : `${TMDB_BASE_URL}${endpoint}?api_key=${TMDB_API_KEY}`;

  const response = await fetch(url, {
    headers: {
      "Authorization": `Bearer ${TMDB_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  return response.json();
};

export const imageUrl = (path: string | null, size: "w500" | "w780" | "original" = "w500") => {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/${size}${path}`;
};

// Genre IDs for filtering
export const GENRES = {
  movie: [
    { id: 28, name: "Action" },
    { id: 12, name: "Adventure" },
    { id: 16, name: "Animation" },
    { id: 35, name: "Comedy" },
    { id: 80, name: "Crime" },
    { id: 18, name: "Drama" },
    { id: 14, name: "Fantasy" },
    { id: 27, name: "Horror" },
    { id: 10749, name: "Romance" },
    { id: 878, name: "Sci-Fi" },
    { id: 53, name: "Thriller" },
  ],
  tv: [
    { id: 10759, name: "Action & Adventure" },
    { id: 16, name: "Animation" },
    { id: 35, name: "Comedy" },
    { id: 80, name: "Crime" },
    { id: 18, name: "Drama" },
    { id: 10765, name: "Sci-Fi & Fantasy" },
    { id: 10768, name: "War & Politics" },
  ],
};
