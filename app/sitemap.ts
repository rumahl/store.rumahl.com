import type {MetadataRoute} from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://store.rumahl.com";
  return [
    {url: base, changeFrequency: "daily", priority: 1},
    {url: `${base}/apps`, changeFrequency: "daily", priority: 0.9},
    {url: `${base}/services`, changeFrequency: "weekly", priority: 0.7},
    {url: `${base}/themes`, changeFrequency: "weekly", priority: 0.8},
    {url: `${base}/submit`, changeFrequency: "monthly", priority: 0.5},
  ];
}
