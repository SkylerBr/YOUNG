/* Guilda Young — app estático, sem build. Dados salvos no navegador (localStorage). */
(() => {
  "use strict";
  const KEY = "young-guild-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const EPS = 0.005;

  /* ---------------- estado ---------------- */
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  const mkPoke = (p, byName) => ({
    id: uid(), name: p.name, role: p.role, boost: p.boost, attdef: p.attdef, value: p.value,
    img: SEED.images[p.name] || "",
    guild: p.role !== "SUP" && p.value != null, // "da guild": DPS/Tank com valor definido
    parts: p.parts.map((x) => {
      const [n, fixed] = x.split(":");
      return { m: byName[n.toLowerCase()], fixed: fixed ? Number(fixed) : null };
    }).filter((x) => x.m)
  });
  function seedState() {
    const members = SEED.members.map((name) => ({ id: uid(), name, active: true }));
    const byName = Object.fromEntries(members.map((m) => [m.name.toLowerCase(), m.id]));
    return { v: 3, mode: "guild", members, pokes: SEED.pokes.map((p) => mkPoke(p, byName)), bank: { start: "2026-12-07", goal: 3, deposits: [], withdrawals: [] }, skills: {} };
  }
  function migrate(s) {
    if ((s.v || 1) < 2) {
      const byName = Object.fromEntries(s.members.map((m) => [m.name.toLowerCase(), m.id]));
      s.pokes.forEach((p) => { if (p.guild == null) p.guild = p.value != null; });
      s.skills = {}; // timers agora começam sem skills
      s.v = 2;
    }
    if (s.v < 3) { // devolve ao inventário qualquer Pokémon do documento que não esteja na lista
      const byName = Object.fromEntries(s.members.map((m) => [m.name.toLowerCase(), m.id]));
      SEED.pokes.filter((p) => !s.pokes.some((x) => x.name.toLowerCase() === p.name.toLowerCase())).forEach((p) => s.pokes.push(mkPoke(p, byName)));
      s.v = 3;
    }
    s.members.forEach((m) => { m.active = true; }); // opção de inativos removida
    s.mode = s.mode === "total" ? "total" : "guild";
    s.bank.withdrawals = s.bank.withdrawals || [];
    s.skills = s.skills || {};
    return s;
  }

  let state = load();
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const s = JSON.parse(raw); if (s && s.members && s.pokes) return migrate(s); }
    } catch (e) { /* storage indisponível: segue em memória */ }
    return seedState();
  }
  function writeLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignora */ }
  }
  // toda alteração: guarda no navegador e envia para o servidor (veja "sincronização")
  function save() { writeLocal(); sync.dirty = true; clearTimeout(sync.timer); sync.timer = setTimeout(syncNow, 400); }

  /* ---------------- formatação ---------------- */
  const nf = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
  const fmt = (n) => `${nf.format(Math.round(n * 100) / 100)}kk`;
  const sfmt = (n) => (n > EPS ? "+" : n < -EPS ? "−" : "") + fmt(Math.abs(n));
  const mname = (id) => (state.members.find((m) => m.id === id) || { name: "?" }).name;
  const dBR = (iso) => iso.split("-").reverse().join("/");

  /* ---------------- cálculo ---------------- */
  function shares(p) {
    // devolve {memberId: valor em kk}
    const out = {};
    if (p.value == null || !p.parts.length) return out;
    const fixedSum = p.parts.reduce((a, x) => a + (x.fixed || 0), 0);
    const free = p.parts.filter((x) => x.fixed == null);
    const each = free.length ? Math.max(0, p.value - fixedSum) / free.length : 0;
    p.parts.forEach((x) => { out[x.m] = (out[x.m] || 0) + (x.fixed != null ? x.fixed : each); });
    return out;
  }
  const pokesInMode = () => state.pokes.filter((p) => state.mode === "total" || p.guild);
  function compute() {
    const active = state.members.filter((m) => m.active);
    const invested = Object.fromEntries(state.members.map((m) => [m.id, 0]));
    const bank = Object.fromEntries(state.members.map((m) => [m.id, 0]));
    let total = 0, pending = 0;
    pokesInMode().forEach((p) => {
      if (p.value == null) { pending++; return; }
      total += p.value;
      const s = shares(p);
      for (const id in s) invested[id] = (invested[id] || 0) + s[id];
    });
    let bankTotal = 0;
    const dep = Object.fromEntries(state.members.map((m) => [m.id, 0]));
    let out = 0;
    state.bank.deposits.forEach((d) => { bank[d.m] = (bank[d.m] || 0) + d.amount; dep[d.m] = (dep[d.m] || 0) + d.amount; bankTotal += d.amount; });
    state.bank.withdrawals.forEach((w) => { out += w.amount; bankTotal -= w.amount; if (w.charge) bank[w.m] = (bank[w.m] || 0) - w.amount; });
    const fair = active.length ? total / active.length : 0;
    const rows = state.members.map((m) => ({
      m, invested: invested[m.id], bank: bank[m.id], dep: dep[m.id], fair: m.active ? fair : 0,
      balance: invested[m.id] + bank[m.id] - (m.active ? fair : 0)
    }));
    return { rows, total, pending, fair, bankTotal, out, activeCount: active.length };
  }

  /* ---------------- abas e rotas (#balanco, #bosses, #bosses/entei) ---------------- */
  const TABS = ["balanco", "bank", "bosses", "membros"];
  let currentTab = "balanco";
  function go(hash) { if (location.hash.slice(1) === hash) route(); else location.hash = hash; }
  function route() {
    const [t, sub] = location.hash.slice(1).split("/");
    currentTab = TABS.includes(t) ? t : "balanco";
    $$(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === currentTab));
    $$(".panel").forEach((p) => (p.hidden = p.id !== "tab-" + currentTab));
    if (currentTab === "bosses") {
      const ok = BOSSES.some((b) => b.id === sub);
      if (ok) { bossId = sub; capturing = null; renderBosses(); }
      $("#boss-grid-view").hidden = ok; $("#boss-detail").hidden = !ok;
      if (!ok) renderBossGrid();
      window.scrollTo(0, 0);
    }
  }
  window.addEventListener("hashchange", route);
  $(".tabs").addEventListener("click", (e) => { const b = e.target.closest("button[data-tab]"); if (b) go(b.dataset.tab); });

  function toast(msg) {
    const ts = [$("#toast")]; if (pop) ts.push(P("#ptoast"));
    ts.forEach((t) => { t.textContent = msg; t.classList.add("show"); });
    clearTimeout(toast.h); toast.h = setTimeout(() => ts.forEach((t) => t.classList.remove("show")), 2600);
  }

  /* ---------------- BALANÇO ---------------- */
  let roleFilter = "ALL";
  function renderBalanco() {
    const c = compute();
    $("#sum-balanco").innerHTML = `
      <div><b>${fmt(c.total)}</b><span>${state.mode === "total" ? "valor do inventário total" : "investido em Pokémons da guild"}</span></div>
      <div><b>${c.activeCount}</b><span>membros</span></div>
      <div><b>${fmt(c.fair)}</b><span>cota igual por membro</span></div>
      <div><b>${fmt(c.bankTotal)}</b><span>no guild bank</span></div>
      <div><b>${c.pending}</b><span>Pokémon sem valor</span></div>`;
    $$("#mode-switch button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.mode === state.mode));

    const max = Math.max(1, ...c.rows.map((r) => Math.abs(r.balance)));
    $("#ledger").innerHTML = `
      <div class="ledger-head"><span>Membro</span><span>Abaixo ◂ cota igual ▸ Acima</span>
        <span class="num">Pokémons</span><span class="num">Guild bank</span><span class="num">Cota igual</span><span class="num">Balanço</span></div>` +
      c.rows.map((r) => {
        const b = r.balance, w = Math.min(50, (Math.abs(b) / max) * 50);
        const cls = b > EPS ? "pos" : b < -EPS ? "neg" : "";
        const word = b > EPS ? "positivo" : b < -EPS ? "devedor" : "em dia";
        return `<div class="ledger-row" ${r.m.active ? "" : 'style="opacity:.5"'}>
          <span class="name">${esc(r.m.name)}${r.m.active ? "" : " (inativo)"}</span>
          <div class="meter" role="img" aria-label="${esc(r.m.name)}: ${sfmt(b)}">${cls ? `<i class="${cls}" style="width:${w}%"></i>` : ""}</div>
          <span class="num" data-l="Pokémons">${fmt(r.invested)}</span>
          <span class="num" data-l="Guild bank">${fmt(r.bank)}</span>
          <span class="num" data-l="Cota igual">${fmt(r.fair)}</span>
          <span class="num bal ${cls}" data-l="Balanço">${sfmt(b)}<small>${word}</small></span></div>`;
      }).join("");

    const list = pokesInMode().filter((p) => roleFilter === "ALL" || p.role === roleFilter);
    $("#poke-table").innerHTML = `<thead><tr><th>Pokémon</th><th>Função</th><th class="num">Boost</th><th class="num">Att/Def</th><th class="num">Valor</th><th>Participantes</th><th></th></tr></thead><tbody>` +
      (list.length ? list.map((p) => {
        const s = shares(p);
        const chips = p.parts.map((x) => `<span class="chip">${esc(mname(x.m))} <em>${p.value == null ? "" : fmt(s[x.m] || 0)}</em></span>`).join("");
        return `<tr data-id="${p.id}">
          <td><div class="poke-cell">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : '<span class="ph"></span>'}<b>${esc(p.name)}</b></div></td>
          <td><span class="tag ${p.role.toLowerCase()}">${{ TANK: "Tank", SUP: "Suporte", DPS: "DPS" }[p.role]}</span></td>
          <td class="num">+${p.boost}</td><td class="num">${p.attdef}</td>
          <td class="num">${p.value == null ? '<span class="tag warn">sem valor</span>' : fmt(p.value)}</td>
          <td><div class="chips">${chips || '<span class="none">sem participantes</span>'}</div></td>
          <td class="num" style="white-space:nowrap"><button class="linklike" data-act="edit">Editar</button><button class="linklike del" data-act="del">Excluir</button></td></tr>`;
      }).join("") : '<tr><td colspan="7" class="none">Nenhum Pokémon aqui. Use "Adicionar Pokémon".</td></tr>') + "</tbody>";
  }

  $("#mode-switch").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-mode]"); if (!b) return;
    state.mode = b.dataset.mode; save(); renderAll();
  });
  $("#role-filter").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    roleFilter = b.dataset.role;
    $$("#role-filter button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    renderBalanco();
  });
  $("#poke-table").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const id = b.closest("tr").dataset.id;
    if (b.dataset.act === "edit") openPoke(id);
    else if (confirm("Excluir este Pokémon do balanço?")) {
      state.pokes = state.pokes.filter((p) => p.id !== id); save(); renderAll(); toast("Pokémon excluído");
    }
  });
  $("#add-poke").addEventListener("click", () => openPoke(null));

  /* diálogo de Pokémon */
  const dlg = $("#poke-dialog"), pf = $("#poke-form");
  let editingId = null;
  function openPoke(id) {
    editingId = id;
    const p = id ? state.pokes.find((x) => x.id === id) : { name: "", role: "DPS", boost: 70, attdef: 8, value: null, parts: [], guild: state.mode === "guild" };
    $("#poke-dialog-title").textContent = id ? "Editar Pokémon" : "Adicionar Pokémon";
    pf.name.value = p.name; pf.role.value = p.role; pf.boost.value = p.boost; pf.attdef.value = p.attdef;
    pf.value.value = p.value == null ? "" : p.value; pf.guild.checked = !!p.guild;
    const rows = state.members.filter((m) => m.active || p.parts.some((x) => x.m === m.id));
    $("#parts-list").innerHTML = rows.map((m) => {
      const x = p.parts.find((q) => q.m === m.id);
      return `<div class="part-row"><input type="checkbox" id="pc-${m.id}" data-m="${m.id}" ${x ? "checked" : ""}>
        <label class="nm" for="pc-${m.id}" style="display:block">${esc(m.name)}</label>
        <input type="number" min="0" step="0.1" placeholder="fixo" aria-label="Valor fixo de ${esc(m.name)} em kk" data-fixed="${m.id}" value="${x && x.fixed != null ? x.fixed : ""}"></div>`;
    }).join("");
    $("#poke-error").textContent = "";
    dlg.showModal(); pf.name.focus();
  }
  $("#poke-save").addEventListener("click", (e) => {
    e.preventDefault();
    const name = pf.name.value.trim();
    if (!name) { $("#poke-error").textContent = "Informe o nome do Pokémon."; return; }
    const value = pf.value.value === "" ? null : Number(pf.value.value);
    const parts = $$("#parts-list input[type=checkbox]").filter((c) => c.checked).map((c) => {
      const f = $(`input[data-fixed="${c.dataset.m}"]`).value;
      return { m: c.dataset.m, fixed: f === "" ? null : Number(f) };
    });
    if (!parts.length) { $("#poke-error").textContent = "Marque pelo menos um participante."; return; }
    if (value != null) {
      const fixedSum = parts.reduce((a, x) => a + (x.fixed || 0), 0);
      const free = parts.filter((x) => x.fixed == null).length;
      if (fixedSum > value + EPS) { $("#poke-error").textContent = `Os valores fixos (${fmt(fixedSum)}) passam do valor do Pokémon (${fmt(value)}).`; return; }
      if (!free && Math.abs(fixedSum - value) > EPS) { $("#poke-error").textContent = `Todos têm valor fixo, mas a soma (${fmt(fixedSum)}) difere do valor (${fmt(value)}). Deixe um participante sem valor fixo para dividir o resto.`; return; }
    }
    const data = { name, guild: pf.guild.checked, role: pf.role.value, boost: Number(pf.boost.value) || 0, attdef: Number(pf.attdef.value) || 0, value, parts };
    if (editingId) Object.assign(state.pokes.find((p) => p.id === editingId), data);
    else state.pokes.push({ id: uid(), img: SEED.images[name] || "", ...data });
    save(); dlg.close(); renderAll(); toast(editingId ? "Pokémon salvo" : "Pokémon adicionado");
  });
  pf.addEventListener("submit", (e) => e.preventDefault());
  $("#poke-cancel").addEventListener("click", () => dlg.close());

  /* ---------------- GUILD BANK ---------------- */
  const dayMs = 864e5;
  const utc = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  const weekIdx = (iso) => Math.max(0, Math.floor((utc(iso) - utc(state.bank.start)) / (7 * dayMs)));

  function renderBank() {
    const b = state.bank, c = compute();
    const active = state.members.filter((m) => m.active);
    const cur = weekIdx(todayISO());
    const weekSum = (m, w) => b.deposits.filter((d) => d.m === m && weekIdx(d.date) === w).reduce((a, d) => a + d.amount, 0);
    const paidNow = active.filter((m) => weekSum(m.id, cur) >= b.goal - EPS).length;
    const totalIn = b.deposits.reduce((x, d) => x + d.amount, 0);
    $("#sum-bank").innerHTML = `
      <div><b>${fmt(c.bankTotal)}</b><span>saldo do guild bank</span></div>
      <div><b>${fmt(totalIn)}</b><span>total aportado</span></div>
      <div><b>${fmt(c.out)}</b><span>total retirado</span></div>
      <div><b>${paidNow}/${active.length}</b><span>em dia nesta semana (meta ${fmt(b.goal)})</span></div>`;
    const sel = $("#deposit-form").m, keep = sel.value;
    sel.innerHTML = active.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join("");
    if (keep) sel.value = keep;
    const df = $("#deposit-form"); if (!df.date.value) df.date.value = todayISO();
    $("#weekly-goal").value = b.goal; $("#bank-start").value = b.start;

    const lastDep = b.deposits.reduce((a, d) => Math.max(a, weekIdx(d.date)), 0);
    const last = Math.max(cur, lastDep);
    let head = `<thead><tr><th>Semana</th>${active.map((m) => `<th>${esc(m.name)}</th>`).join("")}</tr></thead><tbody>`;
    let body = "";
    for (let w = last; w >= 0; w--) {
      const start = new Date(utc(b.start) + w * 7 * dayMs).toISOString().slice(0, 10);
      body += `<tr><td>Semana ${w + 1} · ${dBR(start).slice(0, 5)}${w === cur ? ' <span class="tag">atual</span>' : ""}</td>` + active.map((m) => {
        const s = weekSum(m.id, w);
        return `<td>${s >= b.goal - EPS && s > 0 ? '<span class="ok" title="meta batida">✓</span>' : s > 0 ? `<span class="part">${fmt(s)}</span>` : '<span class="none">—</span>'}</td>`;
      }).join("") + "</tr>";
    }
    const tot = `<tr><td><b>Total aportado</b></td>${active.map((m) => `<td><b>${fmt(c.rows.find((r) => r.m.id === m.id).dep)}</b></td>`).join("")}</tr>`;
    $("#week-table").innerHTML = head + body + tot + "</tbody>";

    const moves = [...b.deposits.map((d) => ({ ...d, kind: "in" })), ...b.withdrawals.map((w) => ({ ...w, kind: "out" }))]
      .sort((x, y) => y.date.localeCompare(x.date));
    $("#deposit-table").innerHTML = `<thead><tr><th>Data</th><th>Tipo</th><th>Membro</th><th class="num">Valor</th><th>Observação</th><th></th></tr></thead><tbody>` +
      (moves.length ? moves.map((d) => `<tr data-id="${d.id}" data-kind="${d.kind}"><td>${dBR(d.date)}</td>
        <td><span class="tag ${d.kind === "in" ? "sup" : "warn"}">${d.kind === "in" ? "Aporte" : "Retirada"}</span></td>
        <td>${esc(mname(d.m))}</td><td class="num ${d.kind === "in" ? "pos" : "neg"}">${d.kind === "in" ? "+" : "−"}${fmt(d.amount)}</td>
        <td>${esc(d.note || "")}${d.kind === "out" && d.charge ? ' <span class="tag">descontou do balanço</span>' : ""}</td>
        <td class="num"><button class="linklike del" data-act="del">Excluir</button></td></tr>`).join("") : '<tr><td colspan="6" class="none">Nenhuma movimentação ainda. Registre a primeira acima.</td></tr>') + "</tbody>";
    renderBankChart();
  }

  /* gráfico: barras semanais (aportes e retiradas) + linha do saldo acumulado */
  function renderBankChart() {
    const b = state.bank, el = $("#bank-chart");
    const ev = [...b.deposits.map((d) => ({ w: weekIdx(d.date), v: d.amount })), ...b.withdrawals.map((x) => ({ w: weekIdx(x.date), v: -x.amount }))];
    if (!ev.length) { el.innerHTML = '<p class="none chart-empty">Registre um aporte ou retirada para ver o histórico aqui.</p>'; return; }
    const last = Math.max(weekIdx(todayISO()), ...ev.map((e) => e.w));
    const weeks = [];
    let bal = 0;
    for (let w = 0; w <= last; w++) {
      const i = ev.filter((e) => e.w === w && e.v > 0).reduce((a, e) => a + e.v, 0);
      const o = ev.filter((e) => e.w === w && e.v < 0).reduce((a, e) => a - e.v, 0);
      bal += i - o;
      weeks.push({ w, i, o, bal, label: dBR(new Date(utc(b.start) + w * 7 * dayMs).toISOString().slice(0, 10)).slice(0, 5) });
    }
    const W = 720, H = 280, L = 52, R = 14, T = 16, B = 36;
    const top = Math.max(1, ...weeks.map((x) => Math.max(x.i, x.o, x.bal)));
    const min = Math.min(0, ...weeks.map((x) => x.bal));
    const nice = (n) => { const p = 10 ** Math.floor(Math.log10(n)); const f = n / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
    const yMax = nice(top), yMin = min < 0 ? -nice(-min) : 0;
    const y = (v) => T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B);
    const slot = (W - L - R) / weeks.length, bw = Math.min(26, slot * 0.34);
    const cx = (i) => L + slot * i + slot / 2;
    let g = "";
    for (let k = 0; k <= 4; k++) { const v = yMin + ((yMax - yMin) * k) / 4; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="ax">${nf.format(Math.round(v * 10) / 10)}</text>`; }
    const every = Math.ceil(weeks.length / 10);
    const bars = weeks.map((x, i) => `<g><title>Semana ${x.w + 1} (${x.label}): aportes ${fmt(x.i)}, retiradas ${fmt(x.o)}, saldo ${fmt(x.bal)}</title>
      ${x.i ? `<rect x="${cx(i) - bw - 1}" y="${y(x.i)}" width="${bw}" height="${y(0) - y(x.i)}" rx="3" class="b-in"/>` : ""}
      ${x.o ? `<rect x="${cx(i) + 1}" y="${y(x.o)}" width="${bw}" height="${y(0) - y(x.o)}" rx="3" class="b-out"/>` : ""}
      ${i % every === 0 ? `<text x="${cx(i)}" y="${H - 14}" text-anchor="middle" class="ax">${x.label}</text>` : ""}</g>`).join("");
    const pts = weeks.map((x, i) => `${cx(i)},${y(x.bal)}`).join(" ");
    const dots = weeks.map((x, i) => `<circle cx="${cx(i)}" cy="${y(x.bal)}" r="4" class="dot"><title>Saldo após a semana ${x.w + 1}: ${fmt(x.bal)}</title></circle>`).join("");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Histórico do guild bank por semana">${g}<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" class="zero"/>${bars}<polyline points="${pts}" class="ln"/>${dots}</svg>
      <div class="legend"><span><i class="lg in"></i>Aportes</span><span><i class="lg out"></i>Retiradas</span><span><i class="lg ln"></i>Saldo acumulado</span></div>`;
  }
  const kindOf = () => $("#kind-switch .on")?.dataset.kind || "in";
  $("#kind-switch").addEventListener("click", (e) => {
    const bt = e.target.closest("button[data-kind]"); if (!bt) return;
    $$("#kind-switch button").forEach((x) => { x.classList.toggle("on", x === bt); x.setAttribute("aria-pressed", x === bt); });
    const out = bt.dataset.kind === "out";
    $("#deposit-form").dataset.kind = out ? "out" : "in";
    $("#dep-submit").textContent = out ? "Registrar retirada" : "Registrar aporte";
    $("#who-label").firstChild.textContent = out ? "Retirado por " : "Membro ";
    $("#deposit-form").amount.value = out ? "" : 3;
  });
  $("#deposit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, out = kindOf() === "out";
    const amount = Number(f.amount.value);
    if (!(amount > 0)) return;
    const rec = { id: uid(), m: f.m.value, amount, date: f.date.value, note: f.note.value.trim() };
    if (out) { rec.charge = f.charge.checked; state.bank.withdrawals.push(rec); }
    else state.bank.deposits.push(rec);
    save(); f.note.value = ""; renderAll();
    toast(out ? `Retirada de ${fmt(amount)} registrada (${mname(rec.m)})` : `Aporte de ${fmt(amount)} registrado para ${mname(rec.m)}`);
  });
  $("#deposit-table").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act=del]"); if (!b) return;
    if (!confirm("Excluir esta movimentação? Saldo e balanços serão recalculados.")) return;
    const tr = b.closest("tr"), key = tr.dataset.kind === "out" ? "withdrawals" : "deposits";
    state.bank[key] = state.bank[key].filter((d) => d.id !== tr.dataset.id);
    save(); renderAll(); toast("Movimentação excluída");
  });
  $("#weekly-goal").addEventListener("change", (e) => { state.bank.goal = Math.max(0, Number(e.target.value) || 0); save(); renderAll(); });
  $("#bank-start").addEventListener("change", (e) => { if (e.target.value) { state.bank.start = e.target.value; save(); renderAll(); } });

  /* ---------------- MEMBROS ---------------- */
  function renderMembers() {
    $("#member-table").innerHTML = `<thead><tr><th>Nome</th><th class="num">Pokémons</th><th class="num">Aportes</th><th></th></tr></thead><tbody>` +
      state.members.map((m) => {
        const np = state.pokes.filter((p) => p.parts.some((x) => x.m === m.id)).length;
        const nd = state.bank.deposits.filter((d) => d.m === m.id).length;
        return `<tr data-id="${m.id}"><td><input value="${esc(m.name)}" data-f="name" aria-label="Nome do membro"></td>
          <td class="num">${np}</td><td class="num">${nd}</td>
          <td class="num">${np || nd ? '<span class="none" title="Tem Pokémons ou aportes e não pode ser removido.">em uso</span>' : '<button class="linklike del" data-act="del">Remover</button>'}</td></tr>`;
      }).join("") + "</tbody>";
  }
  $("#member-table").addEventListener("change", (e) => {
    const tr = e.target.closest("tr"), m = state.members.find((x) => x.id === tr.dataset.id);
    if (e.target.dataset.f === "name") { const v = e.target.value.trim(); if (v) m.name = v; else e.target.value = m.name; }
    save(); renderAll();
  });
  $("#member-table").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act=del]"); if (!b) return;
    state.members = state.members.filter((m) => m.id !== b.closest("tr").dataset.id); save(); renderAll();
  });
  $("#member-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const n = e.target.name.value.trim(); if (!n) return;
    if (state.members.some((m) => m.name.toLowerCase() === n.toLowerCase())) { toast("Já existe um membro com esse nome"); return; }
    state.members.push({ id: uid(), name: n, active: true }); e.target.name.value = ""; save(); renderAll(); toast("Membro adicionado");
  });
  $("#export").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    a.download = `young-guilda-${todayISO()}.json`; a.click(); URL.revokeObjectURL(a.href);
  });
  $("#import").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const s = JSON.parse(await f.text());
      if (!Array.isArray(s.members) || !Array.isArray(s.pokes) || !s.bank) throw new Error();
      if (!confirm("Importar substitui os dados de TODA a guilda (inclusive para os outros membros). Continuar?")) return;
      state = migrate(s); save(); renderAll(); toast("Dados importados");
    } catch { toast("Arquivo inválido: use um JSON exportado por este site"); }
    e.target.value = "";
  });
  $("#reset").addEventListener("click", () => {
    if (!confirm("Isso apaga aportes e edições de TODA a guilda e volta ao inventário original do documento. Continuar?")) return;
    state = seedState(); save(); renderAll(); toast("Inventário original restaurado");
  });

  /* ---------------- BOSSES ---------------- */
  let bossId = BOSSES[0].id;
  const timers = {}; // skillId -> {end,total,last,done}
  const boss = () => BOSSES.find((b) => b.id === bossId);
  const panel = $("#skills-panel");
  const P = (sel) => panel.querySelector(sel); // o painel pode estar na janela flutuante
  let pop = null; // janela flutuante ativa
  function skillsOf(id) {
    if (!state.skills[id]) {
      state.skills[id] = [];
      save();
    }
    return state.skills[id];
  }
  const running = (id) => skillsOf(id).some((s) => timers[s.id] && !timers[s.id].done);

  const BEAST_COLOR = { entei: ["#e4572e", "#f3a15f"], raikou: ["#d9a406", "#f6dc6b"], suicune: ["#2f86c9", "#8fd0f2"] };
  function renderBossGrid() {
    const groups = [...new Set(BOSSES.map((b) => b.group))];
    $("#boss-grid").innerHTML = groups.map((g) => `<h3>${esc(g)}</h3><div class="tiles">` + BOSSES.filter((b) => b.group === g).map((b) => {
      const art = BEAST_COLOR[b.id]
        ? `<span class="orb" style="--c1:${BEAST_COLOR[b.id][0]};--c2:${BEAST_COLOR[b.id][1]}">${esc(b.name[0])}</span>`
        : `<img src="assets/boss/${b.id}.png" alt="" loading="lazy">`;
      return `<a class="tile" href="#bosses/${b.id}">${art}<span class="tname">${esc(b.name.split(" (")[0])}</span>${running(b.id) ? '<span class="live" title="timer rodando">●</span>' : ""}</a>`;
    }).join("") + "</div>").join("");
  }
  const renderBossList = renderBossGrid;
  function renderBossInfo() {
    const b = boss();
    $("#boss-info").innerHTML = `
      <div class="boss-title"><h2>${esc(b.name.split(" (")[0])}</h2><span class="tag">${esc(b.group === "Bestas Lendárias" ? "Besta Lendária" : "Nightmare Terror")}</span></div>
      <dl class="facts">
        <div><dt>Tipo</dt><dd>${esc(b.type)}</dd></div>
        <div><dt>Fraquezas</dt><dd>${esc(b.weak)}</dd></div>
        <div><dt>Onde fica</dt><dd>${esc(b.where)}</dd></div>
        <div><dt>Berries</dt><dd>${esc(b.berries)}</dd></div>
      </dl>
      <div class="table-wrap"><table class="grid"><thead><tr><th>Dificuldade</th><th>Nível</th><th>Custo</th><th>Meta de HP</th></tr></thead><tbody>
        ${b.diffs.map((d) => `<tr><td>${esc(d.n)}</td><td>${esc(d.lvl)}</td><td>${esc(d.cost)}</td><td>${esc(d.hp)}</td></tr>`).join("")}</tbody></table></div>`;
  }

  const prettyKey = (k) => {
    if (!k) return "";
    return k.split("+").map((p) => p.replace(/^Key/, "").replace(/^Digit/, "").replace(/^Numpad/, "Num ").replace("Arrow", "Seta ").replace("Backquote", "`").replace("Minus", "-").replace("Equal", "=")).join("+");
  };
  let capturing = null;

  function renderSkills() {
    const list = skillsOf(bossId);
    P("#skills").innerHTML = list.map((s) => `
      <div class="skill" data-id="${s.id}">
        <div class="fill"></div>
        <div class="sname"><b>${esc(s.name)}</b><small>${esc(s.note)}</small></div>
        <label>Recarga (s)<input class="cd" type="number" min="0" step="0.5" value="${s.cd ?? ""}" data-f="cd" aria-label="Recarga de ${esc(s.name)} em segundos"></label>
        <button class="btn keybtn ${capturing === s.id ? "capturing" : ""}" data-act="key" title="Clique e aperte a tecla desejada. Esc cancela, Delete limpa.">${capturing === s.id ? "Aperte uma tecla…" : s.key ? prettyKey(s.key) : "Definir tecla"}</button>
        <div class="time" data-time>${s.cd ? "" : '<span class="nocd">defina a recarga</span>'}</div>
        <div class="acts">
          <label class="auto"><input type="checkbox" data-f="auto" ${s.auto ? "checked" : ""}> repetir</label>
          <button class="btn small" data-act="start">Iniciar</button>
          <button class="btn small" data-act="stop">Parar</button>
          <button class="linklike del" data-act="del">Remover</button>
        </div>
      </div>`).join("") || '<p class="hint empty">Nenhuma skill ainda.</p>';
    tick(true);
  }
  $("#boss-back").addEventListener("click", () => go("bosses"));
  function renderBosses() { P("#panel-title").textContent = `Timers · ${boss().name}`; renderBossInfo(); renderSkills(); }

  /* áudio */
  let actx = null;
  function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } } if (actx.state === "suspended") actx.resume(); return actx; }
  function beep(freq, dur, when = 0) {
    if (!P("#sound-on").checked) return;
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), v = (P("#volume").value / 100) ** 2 * 0.5;
    o.type = "square"; o.frequency.value = freq;
    const t = a.currentTime + when;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }

  function startSkill(s) {
    if (!s.cd || s.cd <= 0) { toast(`Defina a recarga de ${s.name} antes de iniciar`); return; }
    audio();
    timers[s.id] = { end: performance.now() + s.cd * 1000, total: s.cd * 1000, last: null, done: false };
    tick(true); renderBossList();
  }
  function stopSkill(s) { delete timers[s.id]; tick(true); renderBossList(); }

  function tick(force) {
    const now = performance.now();
    let listDirty = false;
    for (const id in timers) {
      const t = timers[id];
      if (t.done) continue;
      const rem = (t.end - now) / 1000;
      const sec = Math.ceil(rem);
      if (rem > 0 && sec <= 5 && t.last !== sec) { t.last = sec; beep(880, 0.12); }
      if (rem <= 0) {
        beep(1320, 0.18); beep(1320, 0.28, 0.24);
        const sk = findSkill(id);
        if (sk && sk.auto) { t.end += t.total; t.last = null; } else { t.done = true; listDirty = true; }
      }
    }
    if (listDirty) renderBossList();
    $$(".skill", P("#skills")).forEach((el) => {
      const t = timers[el.dataset.id], timeEl = $("[data-time]", el), fill = $(".fill", el);
      el.classList.remove("running", "warn", "ready");
      if (!t) { fill.style.width = "0"; const s = findSkill(el.dataset.id); timeEl.innerHTML = s && s.cd ? "" : '<span class="nocd">defina a recarga</span>'; return; }
      if (t.done) { el.classList.add("ready"); fill.style.width = "100%"; timeEl.textContent = "Pronta"; return; }
      const rem = Math.max(0, (t.end - now) / 1000);
      el.classList.add(rem <= 5 ? "warn" : "running");
      fill.style.width = `${(1 - rem * 1000 / t.total) * 100}%`;
      timeEl.textContent = rem >= 10 ? Math.ceil(rem) + "s" : rem.toFixed(1) + "s";
    });
  }
  function findSkill(id) { for (const b in state.skills) { const s = state.skills[b].find((x) => x.id === id); if (s) return s; } return null; }
  try { // worker não sofre a limitação de timers de abas em segundo plano
    const wk = new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),100)"], { type: "text/javascript" })));
    wk.onmessage = () => tick();
  } catch { setInterval(tick, 100); }

  P("#skills").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    const row = e.target.closest(".skill");
    if (!btn) { // no modo janela, tocar na linha inicia o timer
      if (row && panel.classList.contains("hud") && !panel.classList.contains("editing") && !e.target.closest("input,label")) {
        const sk = skillsOf(bossId).find((x) => x.id === row.dataset.id); if (sk) startSkill(sk);
      }
      return;
    }
    const s = skillsOf(bossId).find((x) => x.id === btn.closest(".skill").dataset.id);
    switch (btn.dataset.act) {
      case "start": startSkill(s); break;
      case "stop": stopSkill(s); break;
      case "key": capturing = capturing === s.id ? null : s.id; renderSkills(); break;
      case "del": delete timers[s.id]; state.skills[bossId] = state.skills[bossId].filter((x) => x !== s); save(); renderBosses(); break;
    }
  });
  P("#skills").addEventListener("change", (e) => {
    const s = skillsOf(bossId).find((x) => x.id === e.target.closest(".skill").dataset.id);
    if (e.target.dataset.f === "cd") { s.cd = e.target.value === "" ? null : Math.max(0, Number(e.target.value)); delete timers[s.id]; }
    if (e.target.dataset.f === "auto") s.auto = e.target.checked;
    save(); renderSkills();
  });
  P("#skill-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    skillsOf(bossId).push({ id: uid(), name: f.name.value.trim(), cd: Number(f.cd.value), note: "", key: "", auto: false });
    save(); f.reset(); renderSkills(); toast("Skill adicionada");
  });
  P("#start-all").addEventListener("click", () => { skillsOf(bossId).filter((s) => s.cd).forEach(startSkill); });
  P("#stop-all").addEventListener("click", () => { skillsOf(bossId).forEach((s) => delete timers[s.id]); tick(true); renderBossList(); });

  /* hotkeys */
  const MODS = new Set(["ControlLeft", "ControlRight", "ShiftLeft", "ShiftRight", "AltLeft", "AltRight", "MetaLeft", "MetaRight"]);
  const combo = (e) => [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Meta", e.code].filter(Boolean).join("+");
  function onKey(e) {
    if (capturing) {
      if (MODS.has(e.code)) return;
      e.preventDefault();
      const s = findSkill(capturing);
      if (e.code === "Escape") { /* cancela */ }
      else if (e.code === "Delete" || e.code === "Backspace") s.key = "";
      else {
        const c = combo(e);
        skillsOf(bossId).forEach((x) => { if (x.key === c && x !== s) x.key = ""; }); // evita tecla duplicada
        s.key = c;
      }
      capturing = null; save(); renderSkills(); return;
    }
    if ((!pop && (currentTab !== "bosses" || $("#boss-detail").hidden)) || e.repeat || dlg.open) return;
    const t = e.target;
    if (t.matches("input:not([type=checkbox]):not([type=range]), textarea, select") || t.isContentEditable) return;
    const c = combo(e);
    const s = skillsOf(bossId).find((x) => x.key && x.key === c);
    if (s) { e.preventDefault(); startSkill(s); }
  }
  document.addEventListener("keydown", onKey);

  /* janela flutuante: o painel de timers é movido para ela e volta ao fechar */
  async function popOut() {
    if (pop) { try { pop.focus(); } catch {} return; }
    audio(); // libera o som enquanto o clique ainda vale
    let w = null;
    if (window.documentPictureInPicture) {
      try { w = await documentPictureInPicture.requestWindow({ width: 360, height: 420 }); } catch { w = null; }
    }
    const pip = !!w;
    if (!w) w = window.open("", "young-skills", "popup=yes,width=380,height=460");
    if (!w) { toast("O navegador bloqueou a janela. Libere pop-ups para este site e tente de novo."); return; }
    const d = w.document;
    d.title = "Young · Timers";
    d.head.innerHTML = '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' + `<base href="${location.href}">`;
    $$('link[rel="stylesheet"]').forEach((l) => { const n = d.createElement("link"); n.rel = "stylesheet"; n.href = l.href; d.head.appendChild(n); });
    d.body.className = "popup";
    panel.classList.add("hud"); panel.classList.remove("editing");
    d.body.appendChild(panel);
    d.addEventListener("keydown", onKey);
    pop = w;
    if (!pip) toast("Este navegador não mantém a janela por cima de outros apps. Para isso, use Chrome ou Edge.");
    $("#panel-away").hidden = false;
    w.addEventListener("pagehide", popBack);
    tick(true);
  }
  function popBack() {
    if (!pop) return;
    const w = pop; pop = null;
    panel.classList.remove("hud", "editing");
    $("#panel-home").insertBefore(panel, $("#panel-away"));
    $("#panel-away").hidden = true;
    try { if (!w.closed && !window.documentPictureInPicture?.window) w.close(); } catch {}
    tick(true);
  }
  P("#pop-out").addEventListener("click", popOut);
  P("#hud-edit").addEventListener("click", () => panel.classList.toggle("editing"));
  $("#pop-back").addEventListener("click", () => { const w = pop; popBack(); try { w && w.close(); } catch {} });
  window.addEventListener("pagehide", () => { try { pop && pop.close(); } catch {} });
  P("#sound-on").addEventListener("change", (e) => { if (e.target.checked) { audio(); beep(660, 0.1); } });
  P("#volume").addEventListener("change", () => beep(880, 0.12));

  /* ---------------- sincronização (todos veem as mesmas informações) ---------------- */
  // Compartilhado: membros, Pokémons e guild bank. Fica só em cada navegador: skills/teclas e o modo do balanço.
  const sync = { on: false, baseV: 0, base: null, dirty: false, busy: false, again: false, timer: null, key: "" };
  try { sync.key = localStorage.getItem("young-guild-key") || ""; } catch {}
  const pick = (st) => ({ members: st.members, pokes: st.pokes, bank: st.bank });
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function setStatus(kind, text) { const el = $("#sync"); el.dataset.s = kind; el.textContent = text; }

  async function api(method, body) {
    const go = () => fetch("/api/state" + (method === "GET" ? "?v=" + sync.baseV : ""), {
      method, cache: "no-store", headers: { "Content-Type": "application/json", "x-guild-key": sync.key },
      body: body ? JSON.stringify(body) : undefined
    });
    let r = await go();
    if (r.status === 401) {
      const k = prompt("Senha da guilda:");
      if (k == null) throw new Error("auth");
      sync.key = k; try { localStorage.setItem("young-guild-key", k); } catch {}
      r = await go();
      if (r.status === 401) { sync.key = ""; try { localStorage.removeItem("young-guild-key"); } catch {} throw new Error("auth"); }
    }
    return r;
  }

  const byId = (a) => new Map((a || []).map((x) => [x.id, x]));
  function mergeColl(base, mine, theirs) {
    const bm = byId(base), mm = byId(mine), out = [...theirs], idx = new Map(out.map((x, i) => [x.id, i]));
    for (const x of mine) {
      const b = bm.get(x.id);
      if (b && JSON.stringify(b) === JSON.stringify(x)) continue; // não mexi
      if (idx.has(x.id)) out[idx.get(x.id)] = x; else { idx.set(x.id, out.length); out.push(x); } // novo ou editado por mim
    }
    const removed = new Set([...bm.keys()].filter((id) => !mm.has(id))); // apaguei
    return out.filter((x) => !removed.has(x.id));
  }
  // junta as minhas alterações (em relação ao que eu tinha) com o que mudou no servidor
  function merge3(base, mine, theirs) {
    return {
      members: mergeColl(base.members, mine.members, theirs.members),
      pokes: mergeColl(base.pokes, mine.pokes, theirs.pokes),
      bank: {
        start: mine.bank.start !== base.bank.start ? mine.bank.start : theirs.bank.start,
        goal: mine.bank.goal !== base.bank.goal ? mine.bank.goal : theirs.bank.goal,
        deposits: mergeColl(base.bank.deposits, mine.bank.deposits, theirs.bank.deposits),
        withdrawals: mergeColl(base.bank.withdrawals, mine.bank.withdrawals, theirs.bank.withdrawals)
      }
    };
  }
  function putShared(d) {
    state.members = d.members; state.pokes = d.pokes; state.bank = d.bank;
    state.bank.withdrawals = state.bank.withdrawals || [];
    state.members.forEach((m) => { m.active = true; });
  }
  const uiBusy = () => { const a = document.activeElement; return dlg.open || (a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && a.closest("main")); };
  function adopt(j, quiet) {
    putShared(clone(j.data)); sync.baseV = j.v; sync.base = clone(pick(state));
    writeLocal(); renderShared(); setStatus("ok", "Sincronizado");
    if (!quiet) toast("Dados atualizados por outro membro");
  }
  const localOnly = (txt) => { sync.on = false; setStatus("local", txt || "Dados só neste navegador"); };

  async function syncNow() {
    if (sync.busy) { sync.again = true; return; }
    sync.busy = true;
    try {
      for (let i = 0; i < 6; i++) {
        sync.again = false;
        if (!sync.dirty || !sync.base) { // ler
          const r = await api("GET");
          if (r.status === 503 || r.status === 404) { localOnly(r.status === 404 ? "Dados só neste navegador (pasta api não publicada)" : "Dados só neste navegador (banco não configurado)"); break; }
          if (!r.ok) throw new Error("http " + r.status);
          const j = await r.json(); sync.on = true;
          if (j.same) setStatus("ok", "Sincronizado");
          else if (j.data == null) { sync.baseV = 0; sync.base = clone(pick(state)); sync.dirty = true; continue; } // servidor vazio: envia o que há aqui
          else if (!sync.base || !sync.dirty) { if (uiBusy()) { setStatus("ok", "Sincronizado"); break; } adopt(j, !sync.base); }
          if (!sync.dirty && !sync.again) break;
          continue;
        }
        setStatus("busy", "Salvando…");
        const r = await api("PUT", { baseV: sync.baseV, data: pick(state) });
        if (r.status === 503 || r.status === 404) { localOnly(); break; }
        const j = await r.json();
        if (r.ok) { sync.baseV = j.v; sync.base = clone(pick(state)); sync.dirty = false; setStatus("ok", "Sincronizado"); if (!sync.again) break; continue; }
        if (r.status === 409 && j.data) { // outra pessoa salvou antes: junta as duas alterações e tenta de novo
          putShared(merge3(sync.base, pick(state), j.data)); sync.base = clone(j.data); sync.baseV = j.v;
          writeLocal(); renderShared(); continue;
        }
        throw new Error("http " + r.status);
      }
    } catch (e) {
      setStatus("off", e.message === "auth" ? "Senha incorreta. Recarregue a página." : /^http 5/.test(e.message) ? "Erro no servidor (" + e.message + "). Tentando de novo…" : "Sem conexão. Tentando de novo…");
    } finally { sync.busy = false; if (sync.again) { sync.again = false; syncNow(); } }
  }
  setInterval(() => { if (document.visibilityState === "visible") syncNow(); }, 30000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncNow(); });
  window.addEventListener("focus", () => syncNow());
  document.addEventListener("focusout", () => setTimeout(() => { if (!uiBusy()) syncNow(); }, 300));

  /* ---------------- init ---------------- */
  function renderShared() { renderBalanco(); renderBank(); renderMembers(); if (currentTab === "bosses" && $("#boss-detail").hidden) renderBossGrid(); }
  function renderAll() { renderBalanco(); renderBank(); renderMembers(); renderBosses(); if (currentTab === "bosses" && $("#boss-detail").hidden) renderBossGrid(); }
  renderAll();
  route();
  syncNow();
})();
