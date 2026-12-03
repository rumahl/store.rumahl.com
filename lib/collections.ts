import type {EditorialCollection, StoreApp} from "./types";

export interface CollectionSection {
  title: string;
  apps: StoreApp[];
}

interface CollectionStory {
  eyebrow: string;
  intro: string;
  sections: {title: string; appIds: readonly string[]}[];
}

/**
 * A collection is more than a category filter. Every published collection gets
 * its own short story and a curated reading order here; the apps themselves
 * still come from the catalog, so a missing listing simply drops out.
 */
const stories: Record<string, CollectionStory> = {
  home: {
    eyebrow: "Collection",
    intro: "A home server is only as good as the apps on it. This collection brings the control room, the media library and the private cloud together on hardware you own.",
    sections: [
      {title: "Run the house", appIds: ["io.home-assistant.app", "com.adguard.home.server", "pet.kuma.uptime"]},
      {title: "A library in every room", appIds: ["org.jellyfin.server", "org.audiobookshelf", "app.immich.server"]},
      {title: "Your own cloud", appIds: ["com.nextcloud.server", "net.syncthing", "com.tailscale.server"]},
    ],
  },
  data: {
    eyebrow: "Collection",
    intro: "Files, photos and documents that stay where you put them. These apps keep the originals on your hardware and give you safe access from every device.",
    sections: [
      {title: "Files and photos", appIds: ["com.nextcloud.server", "app.immich.server"]},
      {title: "Scan, sort, archive", appIds: ["com.paperless-ngx.server", "com.rumahl.examples.notes"]},
      {title: "Keep every device in step", appIds: ["net.syncthing", "com.tailscale.server", "net.vaultwarden"]},
    ],
  },
  create: {
    eyebrow: "Collection",
    intro: "Tools for writing, thinking and making, without account walls or per-seat pricing. Everything runs on your own machine and keeps working when the internet does not.",
    sections: [
      {title: "Think and write", appIds: ["com.ollama.server", "com.paperless-ngx.server", "com.rumahl.examples.notes"]},
      {title: "Keep the day moving", appIds: ["com.rumahl.examples.tasks", "com.rumahl.examples.clock", "com.rumahl.examples.calculator"]},
      {title: "Share what you make", appIds: ["com.nextcloud.server", "app.immich.server", "org.jellyfin.server"]},
    ],
  },
};

export function collectionStory(collection: EditorialCollection) {
  return stories[collection.id] ?? {
    eyebrow: "Collection",
    intro: collection.summary,
    sections: [] as {title: string; appIds: readonly string[]}[],
  };
}

/** Apps that belong to a collection when no curated story exists. */
export function collectionApps(collection: EditorialCollection, apps: readonly StoreApp[]): StoreApp[] {
  const category = collection.category;
  if (!category || category === "All Apps" || category === "All") return [...apps];
  const entries = apps.filter((app) => app.categories.includes(category));
  return entries.length ? entries : [...apps];
}

/** Curated sections, in story order, with unknown or duplicate listings removed. */
export function collectionSections(collection: EditorialCollection, apps: readonly StoreApp[]): CollectionSection[] {
  const story = stories[collection.id];
  if (!story) {
    const entries = collectionApps(collection, apps);
    return entries.length ? [{title: "In this collection", apps: entries}] : [];
  }
  const byId = new Map(apps.map((app) => [app.id, app]));
  const used = new Set<string>();
  const sections: CollectionSection[] = [];
  for (const section of story.sections) {
    const picked: StoreApp[] = [];
    for (const id of section.appIds) {
      const app = byId.get(id);
      if (!app || used.has(app.id)) continue;
      used.add(app.id);
      picked.push(app);
    }
    if (picked.length) sections.push({title: section.title, apps: picked});
  }
  return sections;
}

/** The lead apps shown on a collection card. */
export function collectionPreviewApps(collection: EditorialCollection, apps: readonly StoreApp[], limit = 4): StoreApp[] {
  const curated = collectionSections(collection, apps).flatMap((section) => section.apps);
  const entries = curated.length ? curated : collectionApps(collection, apps);
  return entries.slice(0, limit);
}

export function collectionAppCount(collection: EditorialCollection, apps: readonly StoreApp[]): number {
  const sectionIds = new Set(collectionSections(collection, apps).flatMap((section) => section.apps.map((app) => app.id)));
  return sectionIds.size || collectionApps(collection, apps).length;
}
