const { passwordMatches, validateContent } = require("./_auth");

// POST { password, content } -> commits content.json to GitHub; Vercel redeploys automatically.
// Required env vars: ADMIN_PASSWORD, GITHUB_TOKEN (fine-grained, Contents read/write on the repo),
// GITHUB_REPO (e.g. "Joshva2026/lumen-frames-studio"), optional GITHUB_BRANCH (default "main").
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { GITHUB_TOKEN, GITHUB_REPO, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_PASSWORD || !GITHUB_TOKEN || !GITHUB_REPO) {
    return res.status(500).json({ error: "Server is missing ADMIN_PASSWORD, GITHUB_TOKEN or GITHUB_REPO." });
  }

  const body = req.body || {};
  if (!passwordMatches(body.password)) return res.status(401).json({ error: "Wrong password." });

  const problem = validateContent(body.content);
  if (problem) return res.status(400).json({ error: problem });

  const branch = process.env.GITHUB_BRANCH || "main";
  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/content.json`;
  const headers = {
    Authorization: `Bearer ${GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "lumen-frames-admin",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  // Read the current file to get its SHA (needed to update it).
  let sha;
  const current = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers });
  if (current.ok) {
    sha = (await current.json()).sha;
  } else if (current.status !== 404) {
    return res.status(502).json({ error: `GitHub read failed (${current.status}).` });
  }

  const payload = {
    message: "Update site content from admin",
    content: Buffer.from(JSON.stringify(body.content, null, 2) + "\n").toString("base64"),
    branch,
  };
  if (sha) payload.sha = sha;

  const write = await fetch(url, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!write.ok) return res.status(502).json({ error: `GitHub write failed (${write.status}).` });

  return res.status(200).json({ ok: true, message: "Saved. The site will update in about a minute." });
};
