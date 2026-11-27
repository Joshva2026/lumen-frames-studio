const { passwordMatches } = require("./_auth");

// POST { password } -> { ok: true } when the admin password is correct.
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: "ADMIN_PASSWORD is not set on the server." });
  const password = req.body && req.body.password;
  if (!passwordMatches(password)) return res.status(401).json({ error: "Wrong password." });
  return res.status(200).json({ ok: true });
};
