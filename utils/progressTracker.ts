import { getStorageItem, setStorageItem } from "@/hooks/useLocalStorage";

export type EpisodeProgress = {
    watched: number[];
    total: number;
};

export type SeriesProgress = {
    seriesId: number;
    seriesName: string;
    seasons: Record<string, EpisodeProgress>;
};

const PROGRESS_PREFIX = "series_progress_";

export async function getSeriesProgress(seriesId: number): Promise<SeriesProgress | null> {
    return getStorageItem<SeriesProgress>(`${PROGRESS_PREFIX}${seriesId}`);
}

export async function saveSeriesProgress(progress: SeriesProgress): Promise<void> {
    await setStorageItem(`${PROGRESS_PREFIX}${progress.seriesId}`, progress);
}

export async function toggleEpisodeWatched(
    seriesId: number,
    seriesName: string,
    seasonNumber: number,
    episodeNumber: number,
    totalEpisodes: number
): Promise<SeriesProgress> {
    let progress = await getSeriesProgress(seriesId);

    if (!progress) {
        progress = {
            seriesId,
            seriesName,
            seasons: {},
        };
    }

    const seasonKey = String(seasonNumber);
    if (!progress.seasons[seasonKey]) {
        progress.seasons[seasonKey] = { watched: [], total: totalEpisodes };
    }

    const seasonProgress = progress.seasons[seasonKey];
    const watchedIndex = seasonProgress.watched.indexOf(episodeNumber);

    if (watchedIndex > -1) {
        // Remove from watched
        seasonProgress.watched.splice(watchedIndex, 1);
    } else {
        // Add to watched
        seasonProgress.watched.push(episodeNumber);
        seasonProgress.watched.sort((a, b) => a - b);
    }

    seasonProgress.total = totalEpisodes;
    await saveSeriesProgress(progress);
    return progress;
}

export async function markSeasonWatched(
    seriesId: number,
    seriesName: string,
    seasonNumber: number,
    totalEpisodes: number
): Promise<SeriesProgress> {
    let progress = await getSeriesProgress(seriesId);

    if (!progress) {
        progress = {
            seriesId,
            seriesName,
            seasons: {},
        };
    }

    const seasonKey = String(seasonNumber);
    progress.seasons[seasonKey] = {
        watched: Array.from({ length: totalEpisodes }, (_, i) => i + 1),
        total: totalEpisodes,
    };

    await saveSeriesProgress(progress);
    return progress;
}

export async function clearSeasonProgress(
    seriesId: number,
    seriesName: string,
    seasonNumber: number,
    totalEpisodes: number
): Promise<SeriesProgress> {
    let progress = await getSeriesProgress(seriesId);

    if (!progress) {
        progress = {
            seriesId,
            seriesName,
            seasons: {},
        };
    }

    const seasonKey = String(seasonNumber);
    progress.seasons[seasonKey] = { watched: [], total: totalEpisodes };

    await saveSeriesProgress(progress);
    return progress;
}

export function calculateTotalProgress(progress: SeriesProgress | null): { watched: number; total: number } {
    if (!progress) return { watched: 0, total: 0 };

    let watched = 0;
    let total = 0;

    Object.values(progress.seasons).forEach((season) => {
        watched += season.watched.length;
        total += season.total;
    });

    return { watched, total };
}
