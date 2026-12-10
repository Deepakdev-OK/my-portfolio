// Public site logic: menu, animations, and loading content from Supabase
const $ = (s) => document.querySelector(s);
const empty = (msg) => `<p class="empty">${msg}</p>`;

// Mobile menu
$("#menuBtn").addEventListener("click", (e) => {
  const open = $("#links").classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", open);
});
$("#links").addEventListener("click", () => $("#links").classList.remove("open"));
$("#year").textContent = new Date().getFullYear();

// Scroll reveal
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Avatar looks toward the mouse (small surprise)
const av = $("#avatar img");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  addEventListener("mousemove", (e) => {
    const x = (e.clientX / innerWidth - 0.5) * 10, y = (e.clientY / innerHeight - 0.5) * 8;
    av.style.transform = `translate(${x}px,${y}px)`;
  });
}

const card = (title, body, extra = "") => `<div class="card"><h3>${esc(title)}</h3>${body}${extra}</div>`;
const tags = (t) => (t || "").split(",").filter((x) => x.trim()).map((x) => `<span class="tag">${esc(x.trim())}</span>`).join("");
const img = (u, alt) => (safeUrl(u) ? `<img class="thumb" loading="lazy" src="${safeUrl(u)}" alt="${esc(alt)}">` : "");

async function init() {
  if (!window.sb) { console.warn("Supabase not configured yet. See README."); }
  // Editable text blocks
  if (window.sb) {
    const { data } = await window.sb.from("site_content").select("*");
    (data || []).forEach((r) => document.querySelectorAll(`[data-content="${r.key}"]`).forEach((el) => (el.textContent = r.value)));
  }
  const [edu, skills, projects, ach, lab, posts] = await Promise.all([
    loadTable("education", "sort_order"), loadTable("skills", "category"), loadTable("projects"),
    loadTable("achievements", "date"), loadTable("ai_lab"), loadTable("posts"),
  ]);

  $("#education").innerHTML = edu.map((e) => card(e.title, `<p>${esc(e.subtitle)}</p><p>${esc(e.details)}</p>`)).join("");

  const cats = {};
  skills.forEach((s) => (cats[s.category] = [...(cats[s.category] || []), s.name]));
  const fallback = { Programming: ["Python"], Database: ["MySQL"], "Areas of Interest": ["Generative AI", "Technology Management"] };
  const src = skills.length ? cats : fallback;
  $("#skillsGrid").innerHTML = Object.entries(src).map(([c, list]) => card(c, tags(list.join(",")))).join("");

  $("#projectsGrid").innerHTML = projects.length ? projects.map((p) =>
    `<div class="card">${img(p.image_url, p.title)}<h3><a class="stretch" href="project.html?slug=${encodeURIComponent(p.slug)}">${esc(p.title)}</a></h3>
     <p>${esc(p.description)}</p>${tags(p.technologies)}<span class="tag" style="background:var(--violet)">${esc(p.status)}</span></div>`).join("")
    : empty("Projects are coming soon. 🚧");

  $("#achGrid").innerHTML = ach.length ? ach.map((a) =>
    card(a.title, `<p><b>${esc(a.organization)}</b> · ${esc(a.date)}</p><p>${esc(a.description)}</p>` +
      (safeUrl(a.file_url) ? `<p><a href="${safeUrl(a.file_url)}" target="_blank" rel="noopener">View certificate</a></p>` : "") +
      (safeUrl(a.verify_url) ? `<p><a href="${safeUrl(a.verify_url)}" target="_blank" rel="noopener">Verify</a></p>` : ""))).join("")
    : empty("Nothing here yet. Achievements will show up as I earn them.");

  $("#labGrid").innerHTML = lab.length ? lab.map((l) =>
    `<div class="card">${img(l.image_url, l.title)}<h3>${esc(l.title)}</h3><p>${esc(l.description)}</p>` +
    (safeUrl(l.link_url) ? `<a href="${safeUrl(l.link_url)}" target="_blank" rel="noopener">Try it</a>` : "") + `</div>`).join("")
    : empty("The lab is warming up. 🧪");

  $("#postsGrid").innerHTML = posts.length ? posts.map((p) =>
    `<div class="card">${img(p.image_url, p.title)}<h3><a class="stretch" href="project.html?post=${p.id}">${esc(p.title)}</a></h3>${tags(p.category)}</div>`).join("")
    : empty("First journal post coming soon. ✍️");
}
init();

// Contact form -> saves to the "messages" table
$("#contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const m = $("#formMsg");
  if (!window.sb) { m.textContent = "Form is not connected yet. Email me instead."; return; }
  const f = Object.fromEntries(new FormData(e.target));
  const { error } = await window.sb.from("messages").insert(f);
  m.textContent = error ? "Could not send. Please email me directly." : "Thanks! Message sent 🎉";
  if (!error) e.target.reset();
});
