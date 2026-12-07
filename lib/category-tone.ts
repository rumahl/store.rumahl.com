const tones = ["blue", "violet", "coral", "amber", "teal", "pink"] as const;

export function categoryTone(category = "") {
  const name = category.toLowerCase();
  if (/media|music|video|photo/.test(name)) return "coral";
  if (/automation|home|sync|backup/.test(name)) return "teal";
  if (/security|privacy|network/.test(name)) return "blue";
  if (/service|database|cache|infra/.test(name)) return "violet";
  if (/productiv|creative|design|file/.test(name)) return "pink";
  if (/utilit|tool|finance/.test(name)) return "amber";
  if (/\bai\b|develop/.test(name)) return "violet";
  const count = Array.from(name).reduce((total, character) => total + character.charCodeAt(0), 0);
  return tones[count % tones.length];
}
