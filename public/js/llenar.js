// Pantalla que abre el responsable desde el QR (pensada para celular).
// Dibuja el formulario a partir de su definición, guarda solo cada pocos
// segundos y deja una copia en el teléfono por si se pierde la señal.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = SCI.esc;
  const TOKEN = new URLSearchParams(location.search).get("t") || "";
  const CLAVE_LOCAL = "sci_borrador_" + TOKEN;
  // La administración abre con &vista=admin para revisar sin marcar la hora de apertura
  const SUFIJO_VISTA = new URLSearchParams(location.search).get("vista") === "admin" ? "?vista=admin" : "";

  let INFO = null;      // respuesta del servidor
  let F = null;         // definición del formulario
  let DATOS = {};       // lo que se está llenando
  let VERSION = 0;
  let SOLO_LECTURA = false;
  let sucio = false;
  let guardando = false;
  let temporizador = null;

  // ------------------------------------------------------------------ util
  function aLocalInput(v) {
    if (!v) return "";
    const d = new Date(v);
    if (isNaN(d)) return "";
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function desdeLocalInput(v) { return v ? new Date(v).toISOString() : ""; }
  function marcar(texto) { $("estadoGuardado").textContent = texto; }
  function guardarLocal() { try { localStorage.setItem(CLAVE_LOCAL, JSON.stringify({ version: VERSION, datos: DATOS, fecha: Date.now() })); } catch {} }
  function borrarLocal() { try { localStorage.removeItem(CLAVE_LOCAL); } catch {} }
  function leerLocal() { try { return JSON.parse(localStorage.getItem(CLAVE_LOCAL) || "null"); } catch { return null; } }

  async function api(url, op = {}) {
    const r = await fetch(url, { ...op, headers: { "Content-Type": "application/json", ...(op.headers || {}) } });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || "Error " + r.status), { status: r.status, datos: d });
    return d;
  }

  // ------------------------------------------------------------------ carga
  async function cargar() {
    if (!TOKEN) { $("cuerpo").innerHTML = `<div class="vacio">Este enlace está incompleto. Vuelve a escanear el QR.</div>`; return; }
    try {
      INFO = await api(`/api/llenar/${encodeURIComponent(TOKEN)}${SUFIJO_VISTA}`);
    } catch (e) {
      $("cabIncidente").textContent = "Enlace no válido";
      $("cuerpo").innerHTML = `<div class="vacio">${esc(e.message)}</div>`;
      return;
    }
    F = INFO.formulario;
    VERSION = INFO.asignacion.version || 0;
    DATOS = JSON.parse(JSON.stringify(INFO.asignacion.datos || {}));
    SOLO_LECTURA = INFO.soloLectura;

    // Si quedó algo sin subir en este teléfono (se fue la señal), se recupera
    const local = leerLocal();
    if (!SOLO_LECTURA && local && local.version === VERSION && JSON.stringify(local.datos) !== JSON.stringify(DATOS)) {
      DATOS = local.datos;
      sucio = true;
      setTimeout(() => SCI.aviso("Se recuperó lo que habías escrito sin conexión. Se subirá ahora."), 400);
      programarGuardado(1500);
    }

    const i = INFO.incidente;
    $("cabIncidente").textContent = `${i.folio} · ${i.nombre}`;
    document.title = `${F.codigo} — ${i.nombre}`;
    pintar();
    $("barraGuardar").classList.toggle("oculto", SOLO_LECTURA);
  }

  // ------------------------------------------------------------------ pintar
  function valorAuto(c) {
    const campo = c.auto.split(".")[1];
    return INFO.incidente[campo] || "";
  }

  function controlSimple(c, valor, ruta) {
    const dis = SOLO_LECTURA ? "disabled" : "";
    const attrs = `data-ruta="${esc(ruta)}" ${dis}`;
    const lista = c.catalogo ? `list="dl-${c.catalogo}" data-catalogo="${c.catalogo}"` : "";
    switch (c.tipo) {
      case "area": return `<textarea ${attrs}>${esc(valor)}</textarea>`;
      case "ubicacion": return controlUbicacion(valor, ruta);
      case "numero": return `<input type="number" inputmode="numeric" ${attrs} value="${esc(valor)}">`;
      case "fechahora": return `<div style="display:flex;gap:6px"><input type="datetime-local" ${attrs} data-tipo="fechahora" value="${esc(aLocalInput(valor))}">${SOLO_LECTURA ? "" : `<button type="button" class="btn btn-borde btn-chico" data-ahora="${esc(ruta)}" title="Poner fecha y hora actual">Ahora</button>`}</div>`;
      case "seleccion": return `<select ${attrs}><option value="">— Elegir —</option>${(c.opciones || []).map((o) => `<option ${o === valor ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
      default: return `<input type="text" ${attrs} ${lista} value="${esc(valor)}" autocomplete="off">`;
    }
  }

  // ------------------------------------------------------------------ ubicación (GPS / búsqueda / Google Maps)
  function normalizarUbic(v) {
    if (!v) return { texto: "" };
    if (typeof v === "string") return { texto: v };
    return v;
  }
  function tienePunto(u) { return Number.isFinite(u.lat) && Number.isFinite(u.lng); }
  function urlGoogle(u) { return `https://www.google.com/maps/search/?api=1&query=${u.lat},${u.lng}`; }

  function controlUbicacion(valor, ruta) {
    const u = normalizarUbic(valor);
    const r = esc(ruta);
    const punto = tienePunto(u);
    const mapa = punto
      ? `<iframe class="ubic-mapa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${u.lat},${u.lng}&z=17&output=embed" title="Mapa"></iframe>
         <div class="ubic-coords">📌 ${u.lat.toFixed(6)}, ${u.lng.toFixed(6)}${u.origen === "gps" ? ` · GPS${u.precision ? " ±" + u.precision + " m" : ""}` : " · búsqueda"}
           · <a href="${urlGoogle(u)}" target="_blank" rel="noopener">Abrir en Google Maps</a></div>`
      : "";
    if (SOLO_LECTURA) return `<div class="ubic"><div>${esc(u.texto || (punto ? "" : "—"))}</div>${mapa}</div>`;
    return `<div class="ubic">
      <input type="text" data-ruta="${r}.texto" value="${esc(u.texto || "")}" placeholder="Descripción: calle, cruce, referencia…" autocomplete="off">
      <div class="ubic-botones">
        <button type="button" class="btn btn-oscuro btn-chico" data-ubic-gps="${r}">📍 Usar mi ubicación</button>
        <button type="button" class="btn btn-borde btn-chico" data-ubic-abrir="${r}">🔎 Buscar en el mapa</button>
        ${punto ? `<button type="button" class="btn btn-peligro btn-chico" data-ubic-quitar="${r}">Quitar punto</button>` : ""}
      </div>
      <div class="ubic-busqueda oculto" data-ubic-caja="${r}">
        <div style="display:flex;gap:6px">
          <input type="search" data-ubic-q="${r}" placeholder="Dirección, lugar, o pega un enlace de Google Maps" autocomplete="off">
          <button type="button" class="btn btn-rojo btn-chico" data-ubic-buscar="${r}">Buscar</button>
        </div>
        <ul class="ubic-resultados" data-ubic-res="${r}"></ul>
      </div>
      ${mapa}
    </div>`;
  }

  function guardarPunto(ruta, punto, textoSugerido) {
    const actual = normalizarUbic(leerRuta(ruta));
    const nuevo = { ...actual, ...punto };
    if (textoSugerido && !String(actual.texto || "").trim()) nuevo.texto = textoSugerido;
    asignarRuta(ruta, nuevo);
    pintarConservandoScroll();
    cambio();
  }

  async function direccionDe(lat, lng) {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&accept-language=es`);
      const d = await r.json();
      const a = d.address || {};
      const partes = [[a.road, a.house_number].filter(Boolean).join(" "), a.neighbourhood || a.suburb, a.city || a.town || a.village].filter(Boolean);
      return partes.join(", ") || d.display_name || "";
    } catch { return ""; }
  }

  function usarGPS(ruta, boton) {
    if (!navigator.geolocation) { SCI.aviso("Este teléfono no permite obtener la ubicación."); return; }
    const txt = boton.textContent;
    boton.disabled = true; boton.textContent = "Obteniendo ubicación…";
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude, lng = pos.coords.longitude;
      const dir = await direccionDe(lat, lng);
      guardarPunto(ruta, { lat, lng, precision: Math.round(pos.coords.accuracy || 0), origen: "gps" }, dir);
      SCI.aviso(pos.coords.accuracy > 100 ? "Ubicación tomada, pero con poca precisión. Si puedes, sal a cielo abierto y vuelve a intentarlo." : "Ubicación marcada.");
    }, (err) => {
      boton.disabled = false; boton.textContent = txt;
      SCI.aviso(err.code === 1
        ? "No diste permiso de ubicación. Actívalo en el candado de la barra de direcciones o en Ajustes > Ubicación del navegador."
        : "No se pudo obtener la ubicación. Revisa que el GPS esté prendido.", 6000);
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 15000 });
  }

  // Acepta coordenadas ("32.52, -117.03") o enlaces de Google Maps con @lat,lng / q=lat,lng / !3d..!4d..
  function coordenadasEnTexto(t) {
    const pats = [/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, /[?&](?:q|query|ll)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/];
    for (const p of pats) { const m = t.match(p); if (m) return { lat: Number(m[1]), lng: Number(m[2]) }; }
    return null;
  }

  async function buscarLugar(ruta) {
    const q = document.querySelector(`[data-ubic-q="${CSS.escape(ruta)}"]`).value.trim();
    const lista = document.querySelector(`[data-ubic-res="${CSS.escape(ruta)}"]`);
    if (!q) return;
    const c = coordenadasEnTexto(q);
    if (c) { guardarPunto(ruta, { ...c, origen: "busqueda" }, await direccionDe(c.lat, c.lng)); return; }
    if (/goo\.gl|maps\.app/.test(q)) { lista.innerHTML = `<li class="ayuda">Los enlaces cortos de Google Maps no traen las coordenadas. En Google Maps mantén presionado el punto, copia los números (ej. 32.5149, -117.0382) y pégalos aquí.</li>`; return; }
    lista.innerHTML = `<li class="ayuda">Buscando…</li>`;
    try {
      const zona = INFO.incidente.delegacion ? `, ${INFO.incidente.delegacion}, Baja California` : ", Baja California";
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=mx&accept-language=es&viewbox=-118.6,33.0,-112.5,27.9&q=${encodeURIComponent(/baja california|b\.?c\.?$/i.test(q) ? q : q + zona)}`;
      let res = await (await fetch(url)).json();
      if (!res.length) res = await (await fetch(url.replace(/&q=.*/, "&q=" + encodeURIComponent(q)))).json();
      UBIC_RESULTADOS[ruta] = res;
      lista.innerHTML = res.length
        ? res.map((x, i) => `<li data-ubic-elegir="${esc(ruta)}" data-i="${i}">📍 ${esc(x.display_name)}</li>`).join("")
        : `<li class="ayuda">No se encontró. Prueba con calle y colonia, o usa "Usar mi ubicación".</li>`;
    } catch { lista.innerHTML = `<li class="ayuda">Sin conexión para buscar. Puedes usar tu GPS o escribir la descripción.</li>`; }
  }
  const UBIC_RESULTADOS = {};

  function campoHTML(c) {
    const ancho = c.ancho === "medio" ? "f-medio" : c.ancho === "tercio" ? "f-tercio" : "f-completo";
    if (c.tipo === "aviso") return `<div class="f-aviso">${esc(c.etiqueta)}</div>`;
    if (c.auto) return `<label class="campo ${ancho}"><span>${esc(c.etiqueta)}</span><input type="text" value="${esc(valorAuto(c))}" disabled></label>`;
    if (c.autoApertura) return `<label class="campo ${ancho}"><span>${esc(c.etiqueta)}</span><input type="text" value="${esc(DATOS[c.id] ? SCI.fecha(DATOS[c.id]) : "Se registra al abrir")}" disabled><small class="ayuda">🕒 Se registró sola cuando abriste esta sección.</small></label>`;
    if (c.tipo === "ubicacion") return `<div class="campo ${ancho}" style="margin-bottom:14px"><span class="campo-titulo">${esc(c.etiqueta)}</span>${controlUbicacion(DATOS[c.id], c.id)}</div>`;
    const v = DATOS[c.id];

    if (c.tipo === "casillas") {
      const marcadas = Array.isArray(v) ? v : [];
      return `<div class="campo ${ancho}" style="margin-bottom:14px"><span class="campo-titulo">${esc(c.etiqueta)}</span><div class="casillas">
        ${(c.opciones || []).map((o) => `<label><input type="checkbox" data-casilla="${esc(c.id)}" value="${esc(o)}" ${marcadas.includes(o) ? "checked" : ""} ${SOLO_LECTURA ? "disabled" : ""}> ${esc(o)}</label>`).join("")}
      </div></div>`;
    }
    if (c.tipo === "firma") {
      const f = v || {};
      return `<div class="campo ${ancho}" style="margin-bottom:14px"><span class="campo-titulo">${esc(c.etiqueta)}</span>
        <input type="text" placeholder="Nombre y apellidos" data-ruta="${esc(c.id)}.nombre" value="${esc(f.nombre || "")}" ${SOLO_LECTURA ? "disabled" : ""} style="margin-bottom:8px">
        ${f.trazo ? `<div class="firma-caja"><img class="firma-img" src="${f.trazo}" alt="Firma"></div>${SOLO_LECTURA ? "" : `<button type="button" class="btn btn-borde btn-chico" data-firma-borrar="${esc(c.id)}" style="margin-top:6px">Volver a firmar</button>`}`
          : SOLO_LECTURA ? `<div class="ayuda">Sin firma</div>` : `<div class="firma-caja"><canvas data-firma="${esc(c.id)}"></canvas></div><div style="display:flex;gap:6px;margin-top:6px"><button type="button" class="btn btn-borde btn-chico" data-firma-limpiar="${esc(c.id)}">Limpiar</button><button type="button" class="btn btn-oscuro btn-chico" data-firma-ok="${esc(c.id)}">Guardar firma</button><span class="ayuda" style="align-self:center">Firma con el dedo</span></div>`}
      </div>`;
    }
    if (c.tipo === "imagen") {
      return `<div class="campo ${ancho}" style="margin-bottom:14px"><span class="campo-titulo">${esc(c.etiqueta)}</span>
        ${v ? `<img class="imagen-prev" src="${esc(v)}" alt="">` : `<div class="ayuda" style="margin-bottom:6px">Sin imagen</div>`}
        ${SOLO_LECTURA ? "" : `<label class="btn btn-borde btn-chico">📷 ${v ? "Cambiar" : "Tomar o subir"} imagen<input type="file" accept="image/*" data-imagen="${esc(c.id)}" hidden></label>
        ${v ? `<button type="button" class="btn btn-peligro btn-chico" data-imagen-quitar="${esc(c.id)}">Quitar</button>` : ""}`}
      </div>`;
    }
    if (c.tipo === "tabla") {
      const filas = Array.isArray(v) ? v : [];
      let triage = "";
      if (F.recibeTriage && c.id === "pacientes" && INFO.victimas?.length) {
        triage = `<p class="ayuda" style="margin:0 0 8px">⬇ ${INFO.victimas.length} víctima(s) llegaron desde la app de triage (solo lectura). Abajo puedes agregar más a mano.</p>` +
          INFO.victimas.map((p) => `<div class="fila-tarjeta fila-triage" style="border-left-color:${{ Rojo: "#d0021b", Amarillo: "#f5b800", Verde: "#1f9d55", Negro: "#222" }[p.triage] || "#999"}">
            <div class="num">${esc(p.triage || "Sin clasificar")} · App de triage</div>
            <div style="padding-bottom:10px"><b>${esc(p.nombre || "Desconocido")}</b> · ${esc(p.sexo || "")} ${p.edad ? "· " + esc(p.edad) + " años" : ""}<br>
            <small class="ayuda">${p.lugarTraslado ? "Traslado: " + esc(p.lugarTraslado) : ""} ${p.trasladadoPor ? "· Por: " + esc(p.trasladadoPor) : ""} · ${SCI.fecha(p.fechaHora)}</small></div></div>`).join("");
      }
      return `<div class="tabla-campo"><span class="campo-titulo" style="font-size:1rem">${esc(c.etiqueta)}</span>${triage}
        <div data-tabla="${esc(c.id)}">${filas.map((fila, n) => filaHTML(c, fila, n)).join("")}</div>
        ${SOLO_LECTURA ? (filas.length ? "" : `<div class="ayuda">Sin registros</div>`) : `<button type="button" class="btn btn-borde" data-fila-agregar="${esc(c.id)}">+ Agregar renglón</button>`}
      </div>`;
    }
    return `<label class="campo ${ancho}"><span>${esc(c.etiqueta)}</span>${controlSimple(c, v ?? "", c.id)}</label>`;
  }

  function filaHTML(c, fila, n) {
    return `<div class="fila-tarjeta">
      <div class="num">Renglón ${n + 1}</div>
      ${SOLO_LECTURA ? "" : `<button type="button" class="btn btn-peligro btn-chico quitar" data-fila-quitar="${esc(c.id)}" data-n="${n}">Quitar</button>`}
      <div class="rejilla-fila">${(c.columnas || []).map((col) => `<label class="campo"><span>${esc(col.etiqueta)}</span>${controlSimple(col, fila?.[col.id] ?? "", `${c.id}.${n}.${col.id}`)}</label>`).join("")}</div>
    </div>`;
  }

  function pintar() {
    const a = INFO.asignacion;
    const i = INFO.incidente;
    $("cuerpo").innerHTML = `
      ${SOLO_LECTURA ? `<div class="cinta-lectura">${i.estado !== "activo" ? "🔒 Este reporte ya fue cerrado. Solo puedes consultarlo." : "✅ Ya marcaste esta sección como terminada. Si necesitas corregir algo, pide a la administración que la reabra."}</div>` : ""}
      <div class="form-titulo">
        <div class="codigo">FORMULARIO ${esc(F.codigo)}</div>
        <h2>${esc(F.titulo)}${a.etiqueta ? ` — ${esc(a.etiqueta)}` : ""}</h2>
        <div class="ayuda">${esc(i.delegacion)} · ${esc(i.lugar || "")}<br>Responsable: <b>${esc(a.responsable?.nombre || "—")}</b> · ${esc(F.responsableSugerido)}</div>
      </div>
      <form class="form-bloque" id="formSCI" onsubmit="return false">${F.campos.map(campoHTML).join("")}</form>
      <datalist id="dl-hospitales"></datalist><datalist id="dl-unidades"></datalist><datalist id="dl-personal"></datalist><datalist id="dl-canales"></datalist>`;
    activarFirmas();
  }

  // ------------------------------------------------------------------ edición
  // Escribe un valor en DATOS siguiendo una ruta tipo "tabla.0.columna.texto"
  function asignarRuta(ruta, valor) {
    const partes = ruta.split(".");
    let obj = DATOS;
    for (let i = 0; i < partes.length - 1; i++) {
      const k = partes[i];
      const siguienteEsIndice = /^\d+$/.test(partes[i + 1]);
      if (obj[k] === undefined || obj[k] === null || typeof obj[k] !== "object") obj[k] = siguienteEsIndice ? [] : {};
      obj = obj[k];
    }
    obj[partes[partes.length - 1]] = valor;
  }
  function leerRuta(ruta) {
    return ruta.split(".").reduce((o, k) => (o == null ? undefined : o[k]), DATOS);
  }
  function cambio() {
    sucio = true;
    marcar("Cambios sin guardar…");
    guardarLocal();
    programarGuardado(2500);
  }
  function programarGuardado(ms) {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => guardar(false), ms);
  }

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (SOLO_LECTURA) return;
    if (el.dataset.ruta) {
      asignarRuta(el.dataset.ruta, el.dataset.tipo === "fechahora" ? desdeLocalInput(el.value) : el.value);
      cambio();
      if (el.dataset.catalogo && el.value.length >= 2) sugerir(el.dataset.catalogo, el.value);
    }
  });
  document.addEventListener("change", async (e) => {
    const el = e.target;
    if (SOLO_LECTURA) return;
    if (el.dataset.casilla) {
      const id = el.dataset.casilla;
      DATOS[id] = [...document.querySelectorAll(`[data-casilla="${CSS.escape(id)}"]:checked`)].map((x) => x.value);
      cambio();
    }
    if (el.dataset.ruta && el.tagName === "SELECT") { asignarRuta(el.dataset.ruta, el.value); cambio(); }
    if (el.dataset.imagen) await subirImagen(el.dataset.imagen, el.files[0]);
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || SOLO_LECTURA) return;
    if (b.dataset.ubicGps) { usarGPS(b.dataset.ubicGps, b); return; }
    if (b.dataset.ubicAbrir) {
      const caja = document.querySelector(`[data-ubic-caja="${CSS.escape(b.dataset.ubicAbrir)}"]`);
      caja.classList.toggle("oculto");
      caja.querySelector("input")?.focus();
      return;
    }
    if (b.dataset.ubicBuscar) { buscarLugar(b.dataset.ubicBuscar); return; }
    if (b.dataset.ubicQuitar) {
      const u = normalizarUbic(leerRuta(b.dataset.ubicQuitar));
      asignarRuta(b.dataset.ubicQuitar, { texto: u.texto || "" });
      pintarConservandoScroll(); cambio(); return;
    }
    if (b.dataset.ahora) {
      asignarRuta(b.dataset.ahora, new Date().toISOString());
      b.previousElementSibling.value = aLocalInput(new Date());
      cambio();
    }
    if (b.dataset.filaAgregar) {
      const id = b.dataset.filaAgregar;
      DATOS[id] = [...(Array.isArray(DATOS[id]) ? DATOS[id] : []), {}];
      pintarConservandoScroll();
      cambio();
      const cont = document.querySelector(`[data-tabla="${CSS.escape(id)}"]`);
      cont?.lastElementChild?.querySelector("input,textarea,select")?.focus();
    }
    if (b.dataset.filaQuitar) {
      if (!confirm("¿Quitar este renglón?")) return;
      DATOS[b.dataset.filaQuitar].splice(Number(b.dataset.n), 1);
      pintarConservandoScroll();
      cambio();
    }
    if (b.dataset.imagenQuitar) { DATOS[b.dataset.imagenQuitar] = ""; pintarConservandoScroll(); cambio(); }
    if (b.dataset.firmaBorrar) { DATOS[b.dataset.firmaBorrar] = { ...(DATOS[b.dataset.firmaBorrar] || {}), trazo: "", fecha: "" }; pintarConservandoScroll(); cambio(); }
    if (b.dataset.firmaLimpiar) { const cv = document.querySelector(`canvas[data-firma="${CSS.escape(b.dataset.firmaLimpiar)}"]`); cv?.getContext("2d").clearRect(0, 0, cv.width, cv.height); cv && (cv.dataset.trazos = "0"); }
    if (b.dataset.firmaOk) {
      const id = b.dataset.firmaOk;
      const cv = document.querySelector(`canvas[data-firma="${CSS.escape(id)}"]`);
      if (!cv || cv.dataset.trazos === "0" || !cv.dataset.trazos) { SCI.aviso("Primero firma en el recuadro."); return; }
      DATOS[id] = { ...(DATOS[id] || {}), trazo: cv.toDataURL("image/png"), fecha: new Date().toISOString() };
      pintarConservandoScroll();
      cambio();
    }
  });

  document.addEventListener("click", (e) => {
    const li = e.target.closest("li[data-ubic-elegir]");
    if (!li || SOLO_LECTURA) return;
    const x = (UBIC_RESULTADOS[li.dataset.ubicElegir] || [])[Number(li.dataset.i)];
    if (x) guardarPunto(li.dataset.ubicElegir, { lat: Number(x.lat), lng: Number(x.lon), origen: "busqueda" }, x.display_name.split(",").slice(0, 3).join(","));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.ubicQ) { e.preventDefault(); buscarLugar(e.target.dataset.ubicQ); }
  });

  function pintarConservandoScroll() { const y = window.scrollY; pintar(); window.scrollTo(0, y); }

  // ------------------------------------------------------------------ firmas (dedo / mouse)
  function activarFirmas() {
    document.querySelectorAll("canvas[data-firma]").forEach((cv) => {
      const r = cv.getBoundingClientRect();
      cv.width = Math.max(300, Math.round(r.width));
      cv.height = 150;
      const ctx = cv.getContext("2d");
      ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.strokeStyle = "#0d1b3e";
      let dibujando = false;
      const pos = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * (cv.width / b.width), (e.clientY - b.top) * (cv.height / b.height)]; };
      cv.addEventListener("pointerdown", (e) => { dibujando = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); cv.dataset.trazos = String(Number(cv.dataset.trazos || 0) + 1); });
      cv.addEventListener("pointermove", (e) => { if (!dibujando) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); });
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => cv.addEventListener(ev, () => { dibujando = false; }));
    });
  }

  // ------------------------------------------------------------------ imágenes
  async function reducirImagen(archivo) {
    // Fotos del celular pesan mucho: se reducen a 1600 px antes de subir
    try {
      const bmp = await createImageBitmap(archivo);
      const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(bmp.width * escala); cv.height = Math.round(bmp.height * escala);
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      return await new Promise((ok) => cv.toBlob((b) => ok(b || archivo), "image/jpeg", 0.82));
    } catch { return archivo; }
  }
  async function subirImagen(id, archivo) {
    if (!archivo) return;
    marcar("Subiendo imagen…");
    try {
      const fd = new FormData();
      fd.append("imagen", await reducirImagen(archivo), "foto.jpg");
      const r = await fetch(`/api/llenar/${encodeURIComponent(TOKEN)}/imagen`, { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "No se pudo subir");
      DATOS[id] = d.url;
      pintarConservandoScroll();
      cambio();
    } catch (e) { SCI.aviso(e.message); marcar("Error al subir la imagen"); }
  }

  // ------------------------------------------------------------------ catálogos (SQL Server)
  const cacheSug = {};
  let tSug;
  function sugerir(tipo, q) {
    clearTimeout(tSug);
    tSug = setTimeout(async () => {
      const k = tipo + "|" + q.toLowerCase();
      try {
        const lista = cacheSug[k] || (cacheSug[k] = await api(`/api/llenar/${encodeURIComponent(TOKEN)}/catalogo/${tipo}?q=${encodeURIComponent(q)}`));
        const dl = document.getElementById("dl-" + tipo);
        if (dl) dl.innerHTML = lista.map((x) => `<option value="${esc(x.texto)}">`).join("");
      } catch {}
    }, 250);
  }

  // ------------------------------------------------------------------ guardar
  async function guardar(terminar) {
    if (SOLO_LECTURA || guardando) { if (guardando) programarGuardado(1500); return false; }
    if (!sucio && !terminar) return true;
    guardando = true;
    clearTimeout(temporizador);
    marcar("Guardando…");
    const enviado = JSON.stringify(DATOS);
    try {
      const r = await api(`/api/llenar/${encodeURIComponent(TOKEN)}`, { method: "PUT", body: JSON.stringify({ datos: DATOS, version: VERSION, terminar }) });
      VERSION = r.version;
      if (JSON.stringify(DATOS) === enviado) { sucio = false; borrarLocal(); } else guardarLocal();
      marcar(`Guardado ${new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })} · ${r.avance}%`);
      if (terminar) {
        SOLO_LECTURA = true;
        INFO.asignacion.estado = "terminado";
        $("barraGuardar").classList.add("oculto");
        pintar();
        window.scrollTo(0, 0);
        SCI.aviso("¡Listo! Tu sección quedó entregada. Gracias.", 5000);
      }
      return true;
    } catch (e) {
      if (e.status === 409) {
        SCI.aviso(e.message, 5000);
        VERSION = e.datos.version; DATOS = e.datos.datos || {}; sucio = false; borrarLocal();
        pintarConservandoScroll();
        marcar("Se cargó la versión más reciente");
      } else if (e.status === 423) {
        SCI.aviso(e.message, 5000);
        SOLO_LECTURA = true; $("barraGuardar").classList.add("oculto"); pintar();
      } else {
        marcar("Sin conexión — guardado en este teléfono, se reintentará");
        programarGuardado(8000);
      }
      return false;
    } finally { guardando = false; }
  }

  $("btnGuardar").addEventListener("click", () => { sucio = true; guardar(false); });
  $("btnTerminar").addEventListener("click", async () => {
    if (!confirm("¿Terminar y entregar esta sección? Ya no podrás editarla (la administración puede reabrirla).")) return;
    sucio = true;
    await guardar(true);
  });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && sucio) guardar(false); });
  window.addEventListener("online", () => { if (sucio) guardar(false); });
  window.addEventListener("beforeunload", (e) => { if (sucio && !SOLO_LECTURA) { guardarLocal(); e.preventDefault(); e.returnValue = ""; } });

  // Si el triage manda víctimas nuevas mientras el formulario está abierto
  setInterval(async () => {
    if (!F?.recibeTriage || document.visibilityState !== "visible") return;
    try {
      const r = await api(`/api/llenar/${encodeURIComponent(TOKEN)}${SUFIJO_VISTA}`);
      if ((r.victimas || []).length !== (INFO.victimas || []).length) {
        INFO.victimas = r.victimas;
        if (!document.activeElement || document.activeElement === document.body) pintarConservandoScroll();
        SCI.aviso("Llegaron víctimas nuevas desde la app de triage.");
      }
    } catch {}
  }, 20000);

  cargar();
})();
