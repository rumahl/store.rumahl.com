import type {StoreApp} from "./types";

export const MAX_SEARCH_QUERY = 120;
export const MAX_SEARCH_RESULTS = 8;
/** The full catalog page reuses this search; the live preview keeps its own cap. */
export const MAX_SEARCH_LIMIT = 512;

function normalize(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function wordList(value: string): string[] {
  return [...new Set(normalize(value).split(" ").filter(Boolean))];
}

function compact(value: string): string {
  return normalize(value).replace(/ /g, "");
}

/**
 * Small bounded Levenshtein check. It stops as soon as a row cannot fall back
 * under the limit, so a catalogue of a few hundred apps stays cheap.
 */
function withinDistance(left: string, right: string, limit: number): boolean {
  if (Math.abs(left.length - right.length) > limit) return false;
  let previous = Array.from({length: right.length + 1}, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    let rowBest = row;
    for (let column = 1; column <= right.length; column += 1) {
      const cost = left[row - 1] === right[column - 1] ? 0 : 1;
      const distance = Math.min(previous[column] + 1, current[column - 1] + 1, previous[column - 1] + cost);
      current.push(distance);
      if (distance < rowBest) rowBest = distance;
    }
    if (rowBest > limit) return false;
    previous = current;
  }
  return previous[right.length] <= limit;
}

function subsequence(needle: string, haystack: string): boolean {
  if (!needle) return true;
  let index = 0;
  for (const character of haystack) {
    if (character === needle[index]) index += 1;
    if (index === needle.length) return true;
  }
  return false;
}

/** Scores one query term against one word. Exact, prefix and substring win. */
function wordScore(term: string, word: string): number {
  if (word === term) return 14;
  if (word.startsWith(term)) return 12;
  if (term.length >= 2 && word.includes(term)) return 9;
  if (term.length < 4) return 0;
  const limit = term.length >= 7 ? 2 : 1;
  if (withinDistance(term, word, limit)) return 7;
  if (word.length >= term.length && subsequence(term, word)) return 4;
  return 0;
}

interface SearchField {
  words: string[];
  compact: string;
  weight: number;
}

function appFields(app: StoreApp): SearchField[] {
  const sources: Array<[string, number]> = [
    [app.title, 5],
    [(app.searchTags ?? []).join(" "), 4],
    [app.categories.join(" "), 3],
    [app.summary, 2],
    [app.description, 1],
    [`${app.publisher} ${app.publisherId} ${app.developer}`, 1],
    [app.id, 1],
  ];
  return sources.map(([value, weight]) => ({
    words: wordList(value),
    compact: compact(value),
    weight,
  }));
}

/**
 * Rank catalogue entries for the live search and the full app list.
 *
 * The matcher tolerates typos, missing letters, missing spaces and partial
 * words. It scores title and search tags highest, then categories, summary and
 * description. Every query term has to match somewhere.
 */
export function searchApps(apps: readonly StoreApp[], query: string, limit = MAX_SEARCH_RESULTS): StoreApp[] {
  const normalized = normalize(query.slice(0, MAX_SEARCH_QUERY));
  if (!normalized) return [];
  const terms = [...new Set(normalized.split(" ").filter(Boolean))].slice(0, 8);
  const compactQuery = normalized.replace(/ /g, "");
  const scored: Array<{app: StoreApp; score: number}> = [];

  for (const app of apps) {
    const fields = appFields(app);
    let score = 0;
    let matched = true;
    for (const term of terms) {
      let best = 0;
      for (const field of fields) {
        for (const word of field.words) {
          const value = wordScore(term, word) * field.weight;
          if (value > best) best = value;
        }
        if (term.length >= 3 && field.weight >= 4 && field.compact.includes(term)) {
          const value = 8 * field.weight;
          if (value > best) best = value;
        }
        if (term.length >= 4 && field.weight >= 5 && subsequence(term, field.compact)) {
          const value = 5 * field.weight;
          if (value > best) best = value;
        }
      }
      if (best === 0) {
        matched = false;
        break;
      }
      score += best;
    }
    if (!matched) continue;

    const title = normalize(app.title);
    const tags = (app.searchTags ?? []).map(normalize);
    if (title === normalized) score += 120;
    else if (title.startsWith(normalized)) score += 70;
    else if (title.includes(normalized)) score += 45;
    if (compactQuery && compact(app.title).includes(compactQuery)) score += 25;
    if (tags.some((tag) => tag === normalized)) score += 40;
    else if (tags.some((tag) => tag.includes(normalized))) score += 20;
    if (app.signed && !app.showcase) score += 4;
    if (app.featured) score += 3;
    if (app.system) score += 2;
    scored.push({app, score});
  }

  return scored
    .sort((left, right) => right.score - left.score || left.app.title.localeCompare(right.app.title, "en"))
    .slice(0, Math.max(1, Math.min(limit, MAX_SEARCH_LIMIT)))
    .map((entry) => entry.app);
}
