// Shows one project (?slug=...) or one journal post (?post=...)
(async function () {
  const box = document.getElementById("project");
  const q = new URLSearchParams(location.search);
  if (!window.sb) { box.innerHTML = '<p class="empty">Supabase is not configured yet.</p>'; return; }
  const list = (t) => (t || "").split("\n").filter((x) => x.trim()).map((x) => `<li>${esc(x)}</li>`).join("");
  const sec = (h, b) => (b ? `<h2 style="font-size:1.6rem;margin-top:30px">${h}</h2>${b}` : "");
  if (q.get("post")) {
    const { data: p } = await window.sb.from("posts").select("*").eq("id", q.get("post")).eq("published", true).maybeSingle();
    if (!p) { box.innerHTML = '<p class="empty">Post not found.</p>'; return; }
    document.title = p.title + " – DEEPAK.DEV";
    box.innerHTML = `<h1>${esc(p.title)}</h1>${safeUrl(p.image_url) ? `<img class="thumb" src="${safeUrl(p.image_url)}" alt="">` : ""}<p class="post-body">${esc(p.body)}</p>`;
    return;
  }
  const { data: p } = await window.sb.from("projects").select("*").eq("slug", q.get("slug") || "").eq("published", true).maybeSingle();
  if (!p) { box.innerHTML = '<p class="empty">Project not found.</p>'; return; }
  document.title = p.title + " – DEEPAK.DEV";
  const shots = (p.screenshots || "").split(",").filter((u) => safeUrl(u.trim())).map((u) => `<img loading="lazy" src="${safeUrl(u.trim())}" alt="Screenshot of ${esc(p.title)}" style="border:2px solid var(--ink);border-radius:14px;margin:8px 0">`).join("");
  box.innerHTML = `<h1>${esc(p.title)}</h1><p class="lead">${esc(p.description)}</p>
   <span class="tag" style="background:var(--violet)">${esc(p.status)}</span>
   ${sec("Overview", `<p class="post-body">${esc(p.overview)}</p>`)}${sec("Problem", `<p class="post-body">${esc(p.problem)}</p>`)}
   ${sec("Features", `<ul>${list(p.features)}</ul>`)}${sec("Technologies", p.technologies ? (p.technologies.split(",").map((x) => `<span class="tag">${esc(x.trim())}</span>`).join("")) : "")}
   ${sec("Development process", `<p class="post-body">${esc(p.process)}</p>`)}${sec("Screenshots", shots)}
   <p class="btns">${safeUrl(p.github_url) ? `<a class="btn" href="${safeUrl(p.github_url)}" target="_blank" rel="noopener">GitHub</a>` : ""}
   ${safeUrl(p.demo_url) ? `<a class="btn alt" href="${safeUrl(p.demo_url)}" target="_blank" rel="noopener">Live demo</a>` : ""}</p>`;
})();
