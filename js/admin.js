// Admin dashboard logic. Security note: the REAL protection is the database
// (Row Level Security in supabase/schema.sql). This file only provides the screen.
const $ = (s) => document.querySelector(s);
const S = window.ADMIN_SECTIONS;
let current = "projects", editingId = null, rows = [];

function toast(msg, err) { const t = $("#toast"); t.textContent = msg; t.className = "show" + (err ? " err" : ""); setTimeout(() => (t.className = ""), 3000); }

// ---------- Auth ----------
async function checkSession() {
  if (!sb) { toast("Fill in js/config.js first", true); return; }
  const { data } = await sb.auth.getSession();
  const user = data.session?.user;
  if (user) {
    const { data: ok } = await sb.rpc("is_admin");   // server-side check
    if (!ok) { await sb.auth.signOut(); toast("This account is not an administrator", true); return show(false); }
  }
  show(!!user);
}
function show(loggedIn) {
  $("#loginView").hidden = loggedIn; $("#dashView").hidden = !loggedIn;
  if (loggedIn) { buildTabs(); openSection(current); }
}
$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { error } = await sb.auth.signInWithPassword({ email: $("#email").value, password: $("#password").value });
  if (error) return toast("Login failed: " + error.message, true);
  checkSession();
});
$("#resetBtn").addEventListener("click", async () => {
  if (!$("#email").value) return toast("Type your email first", true);
  const { error } = await sb.auth.resetPasswordForEmail($("#email").value, { redirectTo: location.href });
  toast(error ? error.message : "Password reset email sent");
});
$("#logoutBtn").addEventListener("click", async () => { await sb.auth.signOut(); show(false); });
sb?.auth.onAuthStateChange((ev) => {
  if (ev === "PASSWORD_RECOVERY") { const p = prompt("Type your new password (min 8 characters):"); if (p) sb.auth.updateUser({ password: p }).then(({ error }) => toast(error ? error.message : "Password updated")); }
});

// ---------- Navigation ----------
function buildTabs() {
  $("#tabs").innerHTML = Object.entries(S).map(([k, v]) => `<button data-k="${k}" class="${k === current ? "on" : ""}">${v.label}</button>`).join("");
}
$("#tabs").addEventListener("click", (e) => { const k = e.target.dataset.k; if (k) { current = k; buildTabs(); openSection(k); } });
$("#addBtn").addEventListener("click", () => openEditor(null));

// ---------- List ----------
async function openSection(k) {
  $("#title").textContent = S[k].label; $("#editor").hidden = true;
  $("#addBtn").hidden = !!S[k].readOnly;
  const { data, error } = await sb.from(k).select("*").order(S[k].key || "created_at", { ascending: false });
  if (error) return toast(error.message, true);
  rows = data;
  $("#list").innerHTML = rows.length ? rows.map((r) => {
    const id = r[S[k].key || "id"], f = S[k].fields;
    return `<div class="card"><h3>${esc(r[f[0][0]])}</h3>
      ${!S[k].noPublish ? `<span class="tag ${r.published ? "" : "draft"}">${r.published ? "Published" : "Draft"}</span>` : ""}
      <p>${esc(String(r[f[1]?.[0]] ?? "").slice(0, 80))}</p>
      <div class="row">${S[k].readOnly ? "" : `<button class="btn small" data-edit="${esc(id)}">Edit</button>`}
      <button class="btn small danger" data-del="${esc(id)}">Delete</button></div></div>`;
  }).join("") : '<p class="empty">Nothing here yet. Click "Add new".</p>';
}
$("#list").addEventListener("click", async (e) => {
  const k = current, idf = S[k].key || "id";
  if (e.target.dataset.edit) openEditor(rows.find((r) => String(r[idf]) === e.target.dataset.edit));
  if (e.target.dataset.del && confirm("Delete this permanently?")) {
    const { error } = await sb.from(k).delete().eq(idf, e.target.dataset.del);
    toast(error ? error.message : "Deleted", !!error); openSection(k);
  }
});

// ---------- Editor ----------
function openEditor(row) {
  const k = current, f = S[k].fields; editingId = row ? row[S[k].key || "id"] : null;
  const val = (n) => esc(row?.[n] ?? "");
  $("#editor").innerHTML = f.map(([n, label, t]) => {
    const id = "f_" + n;
    if (t === "textarea") return `<label for="${id}">${label}</label><textarea id="${id}" name="${n}" rows="4">${val(n)}</textarea>`;
    if (t === "image" || t === "file" || t === "images")
      return `<label for="${id}">${label}</label><input type="${t === "images" ? "text" : "text"}" id="${id}" name="${n}" value="${val(n)}" placeholder="Uploaded link appears here">
        <input type="file" data-for="${n}" ${t === "images" ? "multiple" : ""} accept="${t === "file" ? "image/*,application/pdf" : "image/*"}" aria-label="Upload for ${label}">
        <progress hidden max="100" value="0" id="p_${n}"></progress><div id="prev_${n}"></div>`;
    return `<label for="${id}">${label}</label><input id="${id}" name="${n}" type="${t}" value="${val(n)}">`;
  }).join("") + (S[k].noPublish ? "" : `<label><input type="checkbox" name="published" ${row?.published ? "checked" : ""}> Publish (visible on the public website)</label>`)
    + `<div class="row"><button class="btn" type="submit">Save</button><button class="btn alt" type="button" id="cancelBtn">Cancel</button></div>`;
  $("#editor").hidden = false; f.forEach(([n]) => previewImgs(n)); $("#editor").scrollIntoView({ behavior: "smooth" });
  $("#cancelBtn").onclick = () => ($("#editor").hidden = true);
}
function previewImgs(n) {
  const i = document.getElementById("f_" + n), p = document.getElementById("prev_" + n);
  if (i && p) p.innerHTML = i.value.split(",").filter((u) => /^https?:/.test(u.trim()) && !/\.pdf/i.test(u)).map((u) => `<img src="${esc(u.trim())}" alt="Preview">`).join("");
}
$("#editor").addEventListener("change", async (e) => {
  const n = e.target.dataset.for; if (!n) return;
  const bar = document.getElementById("p_" + n), out = document.getElementById("f_" + n), urls = [];
  bar.hidden = false;
  for (const [i, file] of [...e.target.files].entries()) {
    bar.value = (i / e.target.files.length) * 100;
    const path = `${current}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    const { error } = await sb.storage.from("media").upload(path, file);
    if (error) { toast("Upload failed: " + error.message, true); bar.hidden = true; return; }
    urls.push(sb.storage.from("media").getPublicUrl(path).data.publicUrl);
  }
  bar.value = 100;
  out.value = e.target.multiple && out.value ? out.value + "," + urls.join(",") : urls.join(",");
  previewImgs(n); toast("Uploaded. Now click Save.");
});
$("#editor").addEventListener("submit", async (e) => {
  e.preventDefault();
  const k = current, fd = new FormData(e.target), rec = {};
  S[k].fields.forEach(([n, , t]) => { const v = fd.get(n); rec[n] = t === "number" ? (v === "" ? null : +v) : t === "date" && !v ? null : v; });
  if (!S[k].noPublish) rec.published = fd.get("published") === "on";
  const q = S[k].key ? sb.from(k).upsert(rec) : editingId ? sb.from(k).update(rec).eq("id", editingId) : sb.from(k).insert(rec);
  const { error } = await q;
  if (error) return toast("Could not save: " + error.message, true);
  toast(rec.published === false ? "Saved as draft" : "Saved"); $("#editor").hidden = true; openSection(k);
});
checkSession();
