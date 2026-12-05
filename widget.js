(() => {
  if (window.__leadWidgetLoaded) return;
  window.__leadWidgetLoaded = true;

  const s = document.currentScript;
  const cfg = {
    title: (s && s.dataset.title) || "Quick Quote",
    accent: (s && s.dataset.accent) || "#111111",
    wa: ((s && s.dataset.whatsapp) || "").replace(/\D/g, ""),
  };

  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = host.attachShadow({ mode: "open" });

  root.innerHTML = `
    <style>
      :host { all: initial; font-family: system-ui, sans-serif; }
      .fab { position: fixed; right: 16px; bottom: 16px; z-index: 2147483000; background: ${cfg.accent}; color: #fff; border: 0; border-radius: 999px; padding: 12px 16px; font-size: 14px; font-weight: 600; cursor: pointer; box-shadow: 0 6px 20px rgba(0,0,0,.22); }
      .panel { display: none; position: fixed; right: 16px; bottom: 72px; z-index: 2147483000; width: min(340px, calc(100vw - 32px)); background: #fff; border: 1px solid #ddd; border-radius: 12px; padding: 12px; box-shadow: 0 12px 32px rgba(0,0,0,.2); box-sizing: border-box; }
      .panel.open { display: block; }
      .head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 14px; font-weight: 700; color: #111; }
      .x { background: none; border: 0; font-size: 18px; cursor: pointer; color: #555; }
      .log { min-height: 150px; max-height: 42dvh; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
      .msg { padding: 8px 10px; border-radius: 8px; font-size: 14px; line-height: 1.4; color: #111; }
      .bot { background: #eef2ff; align-self: flex-start; }
      .usr { background: ${cfg.accent}; color: #fff; align-self: flex-end; }
      form { display: flex; gap: 6px; }
      input { flex: 1; min-width: 0; padding: 10px; font-size: 16px; border: 1px solid #ccc; border-radius: 8px; }
      .btn { padding: 10px 12px; font-size: 14px; border: 0; border-radius: 8px; background: ${cfg.accent}; color: #fff; cursor: pointer; text-decoration: none; display: inline-block; }
      .card { display: none; margin-top: 8px; padding: 10px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; color: #111; }
      pre { margin: 0 0 8px; white-space: pre-wrap; font-family: inherit; }
      .acts { display: flex; gap: 8px; flex-wrap: wrap; }
    </style>
    <button class="fab" type="button">${cfg.title}</button>
    <div class="panel">
      <div class="head"><span>${cfg.title}</span><button class="x" type="button">&times;</button></div>
      <div class="log"></div>
      <form><input placeholder="Type reply..." autocomplete="off" required><button class="btn" type="submit">Send</button></form>
      <div class="card">
        <pre></pre>
        <div class="acts">
          <button class="btn copy" type="button">Copy summary</button>
          <a class="btn wa" target="_blank" rel="noopener" style="display:none">Send on WhatsApp</a>
        </div>
      </div>
    </div>
  `;

  const fab = root.querySelector(".fab");
  const panel = root.querySelector(".panel");
  const closeBtn = root.querySelector(".x");
  const log = root.querySelector(".log");
  const form = root.querySelector("form");
  const inp = root.querySelector("input");
  const card = root.querySelector(".card");
  const pre = root.querySelector("pre");
  const copyBtn = root.querySelector(".copy");
  const waLink = root.querySelector(".wa");

  const data = { need: "", area: "", contact: "", urgency: "normal" };
  let step = 0;

  const add = (text, who) => {
    const d = document.createElement("div");
    d.className = "msg " + who;
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  };

  const isPriceOnly = (t) =>
    /\b(rate|price|cost|charges|kitna|kitne|fees?)\b/i.test(t) && t.trim().split(/\s+/).length <= 5;
  const isUrgent = (t) =>
    /\b(urgent|today|asap|now|emergency|leak|broken|foran|aaj)\b/i.test(t);

  add("What do you need done?", "bot");
  fab.onclick = () => panel.classList.toggle("open");
  closeBtn.onclick = () => panel.classList.remove("open");

  form.onsubmit = (e) => {
    e.preventDefault();
    const val = inp.value.trim();
    if (!val) return;
    add(val, "usr");
    inp.value = "";

    if (step === 0) {
      if (isPriceOnly(val)) {
        add("Got it — what exact service do you need so I can pass it on?", "bot");
        return;
      }
      data.need = val;
      if (isUrgent(val)) data.urgency = "high";
      step = 1;
      add("Which area/city are you in?", "bot");
    } else if (step === 1) {
      data.area = val;
      step = 2;
      add("Best WhatsApp or email to reach you?", "bot");
    } else if (step === 2) {
      data.contact = val;
      step = 3;
      form.style.display = "none";
      const summary = `Need: ${data.need}\nArea: ${data.area}\nContact: ${data.contact}\nUrgency: ${data.urgency}`;
      pre.textContent = summary;
      if (cfg.wa) {
        waLink.href = `https://wa.me/${cfg.wa}?text=${encodeURIComponent(summary)}`;
        waLink.style.display = "inline-block";
      }
      card.style.display = "block";
    }
  };

  copyBtn.onclick = async () => {
    await navigator.clipboard.writeText(pre.textContent);
    copyBtn.textContent = "Copied";
  };
})();
