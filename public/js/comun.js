// Utilidades compartidas por el panel
const SCI = {
  token() { try { return localStorage.getItem("sci_token") || ""; } catch { return ""; } },
  guardarSesion(token, usuario) {
    try { localStorage.setItem("sci_token", token); localStorage.setItem("sci_usuario", JSON.stringify(usuario)); } catch {}
  },
  usuario() { try { return JSON.parse(localStorage.getItem("sci_usuario") || "null"); } catch { return null; } },
  salir() { try { localStorage.removeItem("sci_token"); localStorage.removeItem("sci_usuario"); } catch {} location.href = "/login.html"; },
  async api(url, opciones = {}) {
    const op = { method: "GET", ...opciones, headers: { ...(opciones.headers || {}) } };
    if (SCI.token()) op.headers.Authorization = "Bearer " + SCI.token();
    if (op.body && typeof op.body !== "string" && !(op.body instanceof FormData)) {
      op.headers["Content-Type"] = "application/json";
      op.body = JSON.stringify(op.body);
    }
    const r = await fetch(url, op);
    if (r.status === 401 && !url.includes("/auth/login")) { SCI.salir(); throw new Error("Sesión expirada"); }
    const tipo = r.headers.get("content-type") || "";
    const datos = tipo.includes("json") ? await r.json() : await r.text();
    if (!r.ok) throw Object.assign(new Error((datos && datos.error) || "Error " + r.status), { status: r.status, datos });
    return datos;
  },
  esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },
  fecha(v, conHora = true) {
    if (!v) return "—";
    const d = new Date(v);
    if (isNaN(d)) return "—";
    return d.toLocaleString("es-MX", { day: "2-digit", month: "short", year: "numeric", ...(conHora ? { hour: "2-digit", minute: "2-digit" } : {}) });
  },
  hace(v) {
    if (!v) return "nunca";
    const s = Math.round((Date.now() - new Date(v)) / 1000);
    if (s < 60) return "hace un momento";
    if (s < 3600) return `hace ${Math.round(s / 60)} min`;
    if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
    return SCI.fecha(v);
  },
  aviso(texto, ms = 3200) {
    const d = document.createElement("div");
    d.className = "aviso-toast";
    d.textContent = texto;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), ms);
  },
  async descargar(url, nombre) {
    const r = await fetch(url, { headers: { Authorization: "Bearer " + SCI.token() } });
    if (!r.ok) { let e = "No se pudo descargar"; try { e = (await r.json()).error || e; } catch {} throw new Error(e); }
    const blob = await r.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  },
};
