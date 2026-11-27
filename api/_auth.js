const crypto = require("crypto");

// Constant-time comparison of the submitted password with ADMIN_PASSWORD.
function passwordMatches(given) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const str = (v, max) => typeof v === "string" && v.length <= max;

// Validate the shape of the content before it is written to the repo.
function validateContent(c) {
  if (!c || typeof c !== "object") return "Content is missing.";
  if (!Array.isArray(c.events) || c.events.length > 30) return "Events must be a list of up to 30 items.";
  for (const e of c.events) {
    if (!str(e.title, 120) || !str(e.date, 40) || !str(e.location, 120) || !str(e.desc, 400) || !str(e.img, 500)) return "An event has missing or too-long fields.";
    if (!["open", "full"].includes(e.status)) return "Event status must be open or full.";
  }
  if (!c.packages || !Array.isArray(c.packages.standard) || !Array.isArray(c.packages.premium)) return "Packages must have standard and premium lists.";
  for (const tier of [c.packages.standard, c.packages.premium]) {
    if (tier.length > 10) return "Too many packages in one tier.";
    for (const p of tier) {
      if (!str(p.name, 80) || !str(p.desc, 300) || !str(p.price, 30) || !str(p.unit, 30)) return "A package has missing or too-long fields.";
      if (!Array.isArray(p.f) || p.f.length > 12 || !p.f.every((x) => str(x, 160))) return "Package features are invalid.";
    }
  }
  if (!Array.isArray(c.hours) || c.hours.length !== 7) return "Hours must list all 7 days.";
  for (const h of c.hours) {
    if (!str(h.day, 20)) return "A day name is invalid.";
    const timeOk = (t) => t === null || (typeof t === "string" && /^\d{2}:\d{2}$/.test(t));
    if (!timeOk(h.open) || !timeOk(h.close)) return "Hours must use HH:MM or be closed.";
  }
  return null;
}

module.exports = { passwordMatches, validateContent };
