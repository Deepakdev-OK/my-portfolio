// Mini games: Tic-Tac-Toe (vs computer) and Memory Match
(function () {
  // ----- Tic-Tac-Toe -----
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  let b, over;
  const winner = () => { for (const [x,y,z] of lines) if (b[x] && b[x] === b[y] && b[x] === b[z]) return b[x]; return b.every(Boolean) ? "draw" : null; };
  const tttMsg = document.getElementById("tttMsg");
  function draw() {
    const el = document.getElementById("ttt");
    el.innerHTML = b.map((v, i) => `<button class="cell" data-i="${i}" aria-label="Cell ${i + 1} ${v || "empty"}">${v}</button>`).join("");
  }
  function end() { const w = winner(); if (!w) return false; over = true; tttMsg.textContent = w === "draw" ? "Draw! 🤝" : w === "X" ? "You win! 🎉" : "I win this time 😄"; return true; }
  function ttt() { b = Array(9).fill(""); over = false; tttMsg.textContent = "Your turn (X)"; draw(); }
  document.getElementById("ttt").addEventListener("click", (e) => {
    const i = e.target.dataset.i;
    if (over || i === undefined || b[i]) return;
    b[i] = "X"; if (!end()) {
      const free = b.map((v, k) => (v ? null : k)).filter((k) => k !== null);
      const tryMove = (p) => free.find((k) => { b[k] = p; const w = winner() === p; b[k] = ""; return w; });
      const m = tryMove("O") ?? tryMove("X") ?? (b[4] ? free[Math.floor(Math.random() * free.length)] : 4);
      b[m] = "O"; end();
    }
    draw();
  });
  document.getElementById("tttReset").addEventListener("click", ttt);

  // ----- Memory Match -----
  let first = null, lock = false, moves = 0, pairs = 0;
  function mem() {
    const icons = ["🐍", "🤖", "💾", "⚡", "🧠", "🚀", "🎨", "🔍"];
    const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
    first = null; lock = false; moves = 0; pairs = 0;
    document.getElementById("memMsg").textContent = "Moves: 0";
    document.getElementById("mem").innerHTML = deck.map((d, i) => `<button class="mem" data-v="${d}" aria-label="Card ${i + 1}"></button>`).join("");
  }
  document.getElementById("mem").addEventListener("click", (e) => {
    const c = e.target.closest(".mem");
    if (!c || lock || c.classList.contains("up") || c.classList.contains("done")) return;
    c.textContent = c.dataset.v; c.classList.add("up");
    if (!first) { first = c; return; }
    moves++; const msg = document.getElementById("memMsg");
    if (first.dataset.v === c.dataset.v) {
      first.className = c.className = "mem done"; first = null; pairs++;
      msg.textContent = pairs === 8 ? `Done in ${moves} moves! 🎉` : `Moves: ${moves}`;
    } else {
      lock = true; msg.textContent = `Moves: ${moves}`;
      setTimeout(() => { [first, c].forEach((x) => { x.textContent = ""; x.classList.remove("up"); }); first = null; lock = false; }, 800);
    }
  });
  document.getElementById("memReset").addEventListener("click", mem);
  ttt(); mem();
})();
