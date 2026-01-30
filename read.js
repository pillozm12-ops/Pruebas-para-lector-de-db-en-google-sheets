// PON AQUÍ TU URL /exec DE APPS SCRIPT
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzH9ExM6wb8JRzX0Zed7HkYLnrs0Fd8GCYquG8NaG_MkOS3GkX5va-_x2soU_bNRg8jPg/exec";

const refreshBtn = document.getElementById("refresh");
const msg = document.getElementById("msg");
const thead = document.getElementById("thead");
const tbody = document.getElementById("tbody");
const q = document.getElementById("q");

let cached = { headers: [], rows: [] };

function setMsg(text, type="") {
  msg.textContent = text;
  msg.className = "msg " + type;
}

function renderTable(headers, rows) {
  thead.innerHTML = "";
  const trh = document.createElement("tr");
  headers.forEach(h => {
    const th = document.createElement("th");
    th.textContent = String(h ?? "");
    trh.appendChild(th);
  });
  thead.appendChild(trh);

  tbody.innerHTML = "";
  rows.forEach(r => {
    const tr = document.createElement("tr");
    r.forEach(cell => {
      const td = document.createElement("td");
      td.textContent = String(cell ?? "");
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

function applyFilter() {
  const term = q.value.trim().toLowerCase();
  if (!term) {
    renderTable(cached.headers, cached.rows);
    return;
  }
  const filtered = cached.rows.filter(row =>
    row.some(cell => String(cell ?? "").toLowerCase().includes(term))
  );
  renderTable(cached.headers, filtered);
}

async function loadSheet() {
  if (!WEB_APP_URL.startsWith("https://")) {
    setMsg("Configura WEB_APP_URL con tu link /exec de Apps Script.", "err");
    return;
  }

  refreshBtn.disabled = true;
  refreshBtn.textContent = "Cargando...";
  setMsg("");

  try {
    const res = await fetch(WEB_APP_URL, { method: "GET" });
    const data = await res.json();

    if (!data.ok) throw new Error(data.error || "Respuesta inválida");

    cached = { headers: data.headers || [], rows: data.rows || [] };

    if (!cached.headers.length && cached.rows.length) {
      cached.headers = cached.rows[0].map((_, i) => `Col ${i+1}`);
    }

    renderTable(cached.headers, cached.rows);
    setMsg(`✅ Cargado: ${cached.rows.length} filas`, "ok");
    applyFilter();

  } catch (err) {
    setMsg("❌ Error leyendo el Sheet: " + String(err), "err");
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = "Actualizar";
  }
}

refreshBtn.addEventListener("click", loadSheet);
q.addEventListener("input", applyFilter);

loadSheet();
