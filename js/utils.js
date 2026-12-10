// Small helpers shared by public pages
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? esc(u) : "");
async function loadTable(table, order = "created_at") {
  if (!window.sb) return [];
  const { data, error } = await window.sb.from(table).select("*").eq("published", true).order(order, { ascending: false });
  if (error) { console.error(table, error.message); return []; }
  return data;
}
