// =====================================================================
//  ORGANIGRAMA SCI (panel de administración)
//  Se usa en tres lugares:
//   - "crear":      dentro de Crear reporte (todavía no existe el reporte)
//   - "incidente":  dentro de un reporte ya creado
//   - "referencia": solo para consultar la estructura
//  Un toque en un puesto  -> recuadro para elegir responsable ahí mismo
//  Doble toque            -> panel derecho con descripción, funciones y responsable
// =====================================================================
const OrgSCI = (() => {
  const esc = (s) => SCI.esc(s);
  let ORG = null;
  let MAPA = {};
  const VISTAS = new Map(); // contenedor -> vista

  const SECCION_CLASE = { "Mando": "mando", "Operaciones": "ops", "Planificación": "plan", "Logística": "log", "Administración y Finanzas": "fin" };
  const clase = (p) => "c-" + (SECCION_CLASE[p.seccion] || "mando");

  async function cargar(forzar = false) {
    if (ORG && !forzar) return ORG;
    ORG = await SCI.api("/api/admin/organigrama");
    MAPA = Object.fromEntries(ORG.posiciones.map((p) => [p.codigo, p]));
    return ORG;
  }
  const posicion = (c) => MAPA[c];
  const hijosDe = (codigo) => ORG.posiciones.filter((p) => p.padre === codigo).sort((a, b) => a.orden - b.orden);
  const raiz = () => ORG.posiciones.find((p) => !p.padre) || ORG.posiciones[0];
  const esStaff = (p) => /staff/i.test(p.tipo || "");
  const nombreCorto = (n) => { const c = n.replace(/^(Líder|Supervisor|Coordinador|Encargado|Jefe) (de la |del |de )?/i, ""); return c.charAt(0).toUpperCase() + c.slice(1); };

  function padresPermitidos(codigo) {
    const t = MAPA[codigo];
    if (!t || !t.padre) return [];
    const padre = MAPA[t.padre];
    const lista = new Set([t.padre]);
    if (padre) {
      for (const p of ORG.posiciones) if (p.padre === padre.padre && p.tipo === padre.tipo && p.permiteMultiples && p.codigo !== padre.codigo) lista.add(p.codigo);
      if (padre.permiteMultiples && padre.padre && MAPA[padre.padre] && !MAPA[padre.padre].permiteMultiples) lista.add(padre.padre);
    }
    return [...lista];
  }
  const multiplesQueCuelganDe = (codigo) => ORG.posiciones.filter((t) => t.permiteMultiples && padresPermitidos(t.codigo).includes(codigo)).sort((a, b) => a.nivel - b.nivel || a.orden - b.orden);

  function personaActual(nodo) {
    const lista = (nodo && nodo.personas) || [];
    if (!lista.length) return null;
    const ahora = new Date();
    return lista.find((p) => (p.turnoInicio || p.turnoFin) && (!p.turnoInicio || new Date(p.turnoInicio) <= ahora) && (!p.turnoFin || new Date(p.turnoFin) >= ahora)) || lista[0];
  }

  function relaciones(nodos) {
    const id = (n) => String(n._id);
    const porId = Object.fromEntries(nodos.map((n) => [id(n), n]));
    const unico = {};
    for (const n of nodos) if (MAPA[n.codigo] && !MAPA[n.codigo].permiteMultiples) unico[n.codigo] = n;
    const subir = (c) => { const v = new Set(); while (c && !v.has(c)) { v.add(c); if (unico[c]) return unico[c]; c = MAPA[c]?.padre; } return null; };
    const padre = {};
    for (const n of nodos) {
      let p = null;
      if (n.padreNodo && !n.padreNodo.startsWith("pos:") && porId[n.padreNodo]) p = porId[n.padreNodo];
      else p = subir(n.padreNodo && n.padreNodo.startsWith("pos:") ? n.padreNodo.slice(4) : MAPA[n.codigo]?.padre);
      padre[id(n)] = p && p !== n ? p : null;
    }
    const hijos = {};
    for (const n of nodos) { const p = padre[id(n)]; if (p) (hijos[id(p)] = hijos[id(p)] || []).push(n); }
    const aCargo = (n) => { let t = 0; for (const h of hijos[id(n)] || []) t += (personaActual(h) ? 1 : 0) + aCargo(h); return t; };
    return { porId, unico, padre, hijos, aCargo };
  }

  // ------------------------------------------------------------------ tarjetas
  // variante: "grande" (Comandante y Jefes de Sección), "staff" u "fila" (renglón compacto)
  function tarjeta(t, nodo, vista, variante = "fila") {
    const ref = vista.modo === "referencia";
    const persona = nodo ? personaActual(nodo) : null;
    const key = nodo ? `n:${nodo._id}` : `p:${t.codigo}`;
    const nombre = variante === "grande" || variante === "staff" ? t.nombre : nombreCorto(t.nombre);
    const quien = ref ? esc(t.nivelNom || "") : persona ? esc(persona.nombre) : "Sin asignar";
    return `<button type="button" class="org-card ${variante} ${clase(t)} ${ref ? "ref" : persona ? "asignado" : "vacio"} ${!t.padre ? "mando" : ""}" data-key="${esc(key)}" data-codigo="${esc(t.codigo)}" ${nodo ? `data-nodo="${esc(nodo._id)}"` : ""} title="${esc(t.nombre)}">
      <span class="org-sigla">${esc(t.sigla || t.codigo)}</span>
      <span class="org-txt"><b>${esc(nombre)}${nodo && nodo.etiqueta ? ` — ${esc(nodo.etiqueta)}` : ""}</b><span class="org-persona">${quien}</span></span>
    </button>`;
  }

  // ------------------------------------------------------------------ dibujo
  // ¿El puesto "m" está debajo de "t" en la estructura de la norma?
  function esDescendiente(m, t) { let c = MAPA[m]?.padre; const v = new Set(); while (c && !v.has(c)) { if (c === t) return true; v.add(c); c = MAPA[c]?.padre; } return false; }

  // Renglones debajo de un puesto. Se dibuja SIEMPRE toda la estructura de la
  // norma (igual que el organigrama de consulta): los puestos que pueden ser
  // varios aparecen como recuadro vacío hasta que se agrega uno.
  // ctx = { ref: id de nodo o "pos:CODIGO" del jefe real, codigo }
  function hijosHTML(t, nodo, vista, ctx) {
    const partes = [];
    if (vista.modo === "referencia") {
      for (const h of hijosDe(t.codigo).filter((x) => !esStaff(x))) partes.push(`<li>${tarjeta(h, null, vista)}${subHTML(h, null, vista)}</li>`);
      return partes;
    }
    const rel = vista.rel;
    const aquiBase = nodo ? { ref: String(nodo._id), codigo: t.codigo } : !t.permiteMultiples ? { ref: "pos:" + t.codigo, codigo: t.codigo } : ctx;
    // Debajo de un recuadro vacío solo se muestran (en el lugar de la norma)
    // los puestos cuyo jefe natural es ese recuadro; así nada sale repetido.
    const aquiDe = (h) => (aquiBase && aquiBase.via ? (MAPA[h.codigo]?.padre === aquiBase.via ? aquiBase : null) : aquiBase);
    const aqui = aquiBase && aquiBase.via ? null : aquiBase;
    const plantillas = hijosDe(t.codigo).filter((x) => !esStaff(x));
    const extras = multiplesQueCuelganDe(t.codigo).filter((m) => !plantillas.includes(m) && !esDescendiente(m.codigo, t.codigo));
    for (const h of [...plantillas, ...extras]) {
      if (vista.soloAsignados && !tieneDebajo(vista, h.codigo)) continue;
      if (!h.permiteMultiples) {
        const n = rel.unico[h.codigo] || null;
        partes.push(`<li>${tarjeta(h, n, vista)}${subHTML(h, n, vista)}</li>`);
        continue;
      }
      // Los que ya se agregaron en este lugar
      const aqui = aquiDe(h);
      const instancias = aqui ? vista.nodos.filter((n) => !vista._pintados.has(n) && n.codigo === h.codigo && (n.padreNodo === aqui.ref || n.padreNodo === "pos:" + aqui.codigo || (nodo && rel.padre[String(n._id)] === nodo && !n.padreNodo))) : [];
      instancias.sort((a, b) => String(a.etiqueta).localeCompare(String(b.etiqueta)));
      const permitido = aqui && padresPermitidos(h.codigo).includes(aqui.codigo);
      if (instancias.length) {
        for (const inst of instancias) { vista._pintados.add(inst); partes.push(`<li>${tarjeta(h, inst, vista)}${subHTML(h, inst, vista)}</li>`); }
        if (vista.editable && permitido) partes.push(`<li class="org-agregar"><button type="button" class="org-mas ${clase(h)}" data-agregar="${esc(h.codigo)}" data-padre="${esc(aqui.ref)}">+ Otra: ${esc(nombreCorto(h.nombre).replace(/ \(.*\)$/, ""))}</button></li>`);
      } else if (!vista.soloAsignados) {
        // Recuadro vacío en su lugar (como en el de consulta)
        const key = `g:${h.codigo}:${aqui ? aqui.ref : ""}`;
        partes.push(`<li><button type="button" class="org-card fila ${clase(h)} vacio fantasma" data-key="${esc(key)}" data-agregar="${esc(h.codigo)}" data-padre="${permitido ? esc(aqui.ref) : ""}" ${permitido ? "" : 'data-bloqueado="1"'} title="${esc(h.nombre)}">
          <span class="org-sigla">${esc(h.sigla || h.codigo)}</span>
          <span class="org-txt"><b>${esc(nombreCorto(h.nombre))}</b><span class="org-persona">${vista.editable ? "Toca para agregar" : "Sin asignar"}</span></span>
        </button>${subHTML(h, null, vista, aqui ? { ...aqui, via: h.codigo } : null)}</li>`);
      }
    }
    // Los que dependen directo de este puesto y no salieron arriba
    // (ej. una División sin Rama cuando ya existe otra Rama)
    if (aqui) {
      const sueltos = vista.nodos.filter((n) => !vista._pintados.has(n) && MAPA[n.codigo]?.permiteMultiples && (n.padreNodo === aqui.ref || n.padreNodo === "pos:" + aqui.codigo));
      for (const n of sueltos) { vista._pintados.add(n); partes.push(`<li>${tarjeta(MAPA[n.codigo], n, vista)}${subHTML(MAPA[n.codigo], n, vista)}</li>`); }
    }
    return partes;
  }
  // ¿Hay algún puesto activado en este puesto o debajo de él? (para mostrar solo lo esencial)
  const tieneDebajo = (vista, codigo) => vista.nodos.some((n) => n.codigo === codigo || esDescendiente(n.codigo, codigo));
  function subHTML(t, nodo, vista, ctx) {
    const partes = hijosHTML(t, nodo, vista, ctx);
    return partes.length ? `<ul>${partes.join("")}</ul>` : "";
  }

  // Staff de Comando: se puede activar o apagar según lo necesite el incidente
  function staffHTML(lista, vista, nodoDe) {
    const ref = vista.modo === "referencia";
    const activo = ref || vista.staffActivo;
    const interruptor = !ref && vista.editable
      ? `<button type="button" class="org-switch ${activo ? "on" : ""}" data-staff="${activo ? "0" : "1"}" aria-pressed="${activo}"><i></i>${activo ? "Activado" : "Desactivado"}</button>`
      : !ref ? `<span class="org-switch-txt">${activo ? "Activado" : "Desactivado"}</span>` : "";
    return `<div class="org-staff ${activo ? "" : "apagado"}">
      <div class="org-grupo-titulo">Staff de Comando ${interruptor}</div>
      ${activo ? `<div class="org-staff-fila">${lista.filter((s) => !vista.soloAsignados || nodoDe(s.codigo)).map((s) => tarjeta(s, nodoDe(s.codigo), vista, "staff")).join("")}</div>`
        : `<div class="org-staff-off">No activado: el Comandante del Incidente cubre seguridad, información pública y enlace.</div>`}
    </div>`;
  }

  function formulariosArea(seccion) {
    const a = (ORG.areas || []).find((x) => x.seccion === seccion);
    if (!a) return "";
    return `<div class="org-area-forms" title="Formularios de esta área">${a.formularios.map((f) => `<span>${esc(f.formulario)}</span>`).join("")}</div>`;
  }

  function lienzo(cont) {
    let v = cont.querySelector(":scope > .org-vista");
    if (!v) {
      cont.innerHTML = `<div class="org-vista"><div class="org-lienzo"></div><aside class="org-panel oculto" aria-label="Detalle del puesto"></aside><div class="org-pop oculto"></div></div>`;
      v = cont.querySelector(":scope > .org-vista");
    }
    return v;
  }
  function marcarSeleccion(cont) {
    const vista = VISTAS.get(cont);
    cont.querySelectorAll(".org-card.seleccionado").forEach((c) => c.classList.remove("seleccionado"));
    if (vista && vista.seleccion) cont.querySelector(`.org-card[data-key="${CSS.escape(vista.seleccion)}"]`)?.classList.add("seleccionado");
  }

  function pintar(cont) {
    const vista = VISTAS.get(cont);
    const v = lienzo(cont);
    vista.rel = relaciones(vista.nodos);
    vista._pintados = new Set();
    const rel = vista.rel;
    const r = raiz();
    const hijos = hijosDe(r.codigo);
    const nodoDe = (c) => (vista.modo === "referencia" ? null : rel.unico[c] || null);
    const asignados = vista.nodos.filter((n) => personaActual(n)).length;
    const html = `
      <div class="org-resumen">
        <div class="org-niveles"><span>Comandante</span><i></i><span>Oficiales</span><i></i><span>Jefes de Sección</span><i></i><span>Coordinadores</span><i></i><span>Supervisores</span><i></i><span>Líderes y Encargados</span></div>
        <span class="org-ayuda">${vista.modo === "referencia" ? "Toca un puesto para ver sus funciones (NOM-010-SSPC-2019)" : `<b>${asignados}</b> con responsable · ${vista.editable ? "Un toque: elegir responsable · Doble toque: ver detalle" : "Toca un puesto para ver su detalle"}`}</span>
      </div>
      <div class="org">
        <div class="org-cima">
          <div class="org-mando-fila">${tarjeta(r, nodoDe(r.codigo), vista, "grande")}${formulariosArea(r.seccion)}</div>
          ${hijos.some(esStaff) && !(vista.soloAsignados && (!vista.staffActivo || !hijos.filter(esStaff).some((x) => nodoDe(x.codigo)))) ? staffHTML(hijos.filter(esStaff), vista, nodoDe) : ""}
        </div>
        <div class="org-secciones">${hijos.filter((h) => !esStaff(h)).map((s) => {
          const n = nodoDe(s.codigo);
          const oculta = (vista.seccionesOcultas || []).includes(s.seccion);
          const conAreas = vista.editable && vista.acciones && vista.acciones.seccion;
          if (oculta) {
            return conAreas ? `<div class="org-col org-col-oculta ${clase(s)}">
              <div class="org-col-titulo"><b>${esc(s.nombre)}</b><small>Área quitada: no está trabajando</small></div>
              <button type="button" class="btn btn-borde btn-chico" data-seccion="${esc(s.seccion)}" data-mostrar="1">+ Incluir área</button>
            </div>` : "";
          }
          if (vista.soloAsignados && !vista.nodos.some((x) => MAPA[x.codigo] && MAPA[x.codigo].seccion === s.seccion)) return "";
          return `<div class="org-col ${clase(s)}">
            ${conAreas ? `<button type="button" class="org-quitar-area" data-seccion="${esc(s.seccion)}" data-mostrar="0" title="Quitar esta área del organigrama">Quitar área</button>` : ""}
            ${tarjeta(s, n, vista, "grande")}
            ${formulariosArea(s.seccion)}
            <ul class="org-lista">${hijosHTML(s, n, vista, { ref: n ? String(n._id) : "pos:" + s.codigo, codigo: s.codigo }).join("")}</ul>
          </div>`;
        }).join("")}</div>
      </div>`;
    v.querySelector(".org-lienzo").innerHTML = html;
    marcarSeleccion(cont);
  }

  /**
   * Monta (o actualiza) un organigrama en un contenedor.
   * opciones: { modo: "crear"|"incidente"|"referencia", nodos, editable, acciones }
   * acciones: { guardar(info, personas) -> Promise<{nodoId}>, quitar(nodoId) -> Promise }
   */
  function montar(cont, opciones) {
    // Se actualiza el MISMO objeto de la vista, para que los recuadros y el
    // panel que ya están abiertos vean siempre los datos más recientes.
    const vista = VISTAS.get(cont) || {};
    Object.assign(vista, opciones, { cont, nodos: opciones.nodos || [] });
    VISTAS.set(cont, vista);
    pintar(cont);
    // Si el panel derecho estaba abierto (y no lo están editando), se actualiza
    const panel = cont.querySelector(".org-panel");
    if (vista.panelInfo && panel && !panel.classList.contains("oculto") && !vista.panelSucio) abrirPanel(vista, vista.panelInfo);
  }

  async function pintarReferencia(cont) {
    if (!cont.querySelector(".org-vista")) cont.innerHTML = `<div class="vacio">Cargando organigrama…</div>`;
    try { await cargar(true); } catch (e) { cont.innerHTML = `<div class="vacio">${esc(e.message)}</div>`; return; }
    if (cont.querySelector(":scope > .vacio")) cont.innerHTML = "";
    montar(cont, { modo: "referencia", nodos: [], editable: false });
  }

  // ------------------------------------------------------------------ información de un puesto
  function infoDe(vista, { nodoId, codigo, padreNodo }) {
    const nodo = nodoId ? vista.nodos.find((n) => String(n._id) === String(nodoId)) : null;
    const p = MAPA[nodo ? nodo.codigo : codigo];
    return { nodo, p, padreNodo: nodo ? nodo.padreNodo : padreNodo, nuevoMultiple: !nodo && p && p.permiteMultiples };
  }
  const tituloDe = (p, nodo) => p.nombre + (nodo && nodo.etiqueta ? ` — ${nodo.etiqueta}` : "");

  // Qué persona del organigrama queda como responsable de cada formulario de
  // cada área (misma regla que el servidor: config/areasSci.js)
  function planFormularios(nodos) {
    const activos = nodos.filter((n) => personaActual(n) && MAPA[n.codigo]);
    const porCodigo = {};
    for (const n of activos) (porCodigo[n.codigo] = porCodigo[n.codigo] || []).push(n);
    const activa = (sec) => sec === "Mando" || activos.some((n) => MAPA[n.codigo].seccion === sec);
    const tieneEquipo = (sec) => activos.some((n) => MAPA[n.codigo].seccion === sec && MAPA[n.codigo].tipo !== "Sección");
    const salida = [];
    for (const a of ORG.areas || []) for (const f of a.formularios) {
      let nodo = null;
      for (const c of f.puestos) if (porCodigo[c]) { nodo = porCodigo[c][0]; break; }
      const obligatorio = (ORG.obligatorios || []).includes(f.formulario);
      if (!nodo && obligatorio && porCodigo.CI) nodo = porCodigo.CI[0];
      if (!nodo && f.formulario === "SCI-221" && !tieneEquipo(a.seccion)) nodo = porCodigo.JSP ? porCodigo.JSP[0] : null;
      if (f.formulario === "SCI-214") { if (a.seccion === "Mando" || !nodo || tieneEquipo(a.seccion)) continue; }
      salida.push({ area: a.titulo, seccion: a.seccion, formulario: f.formulario, nodo, obligatorio, activa: activa(a.seccion) });
    }
    const tituloDe = (sec) => ((ORG.areas || []).find((x) => x.seccion === sec) || {}).titulo || sec;
    for (const n of activos) {
      const pos = MAPA[n.codigo];
      if (pos.tipo === "Mando" || pos.tipo === "Staff de Comando" || pos.tipo === "Sección") continue;
      const base = { area: tituloDe(pos.seccion), seccion: pos.seccion, nodo: n, obligatorio: false, activa: true };
      if (["RAMA", "DIV", "GRP", "FT"].includes(n.codigo)) salida.push({ ...base, formulario: "SCI-204" });
      salida.push({ ...base, formulario: "SCI-214" });
    }
    return salida;
  }

  // Sugerencias de personas (de reportes anteriores o del catálogo)
  async function sugerencias(datalist, p, q = "") {
    try {
      const lista = await SCI.api(`/api/admin/personal?posicion=${encodeURIComponent(p.codigo)}&q=${encodeURIComponent(q)}`);
      datalist._lista = lista;
      datalist.innerHTML = lista.map((x) => `<option value="${esc(x.nombre)}">${x.capacitado ? "Ya ocupó este puesto" : x.telefono ? esc(x.telefono) : ""}</option>`).join("");
    } catch {}
  }
  function conectarSugerencias(caja, p) {
    const dl = caja.querySelector("datalist");
    if (!dl) return;
    sugerencias(dl, p);
    let t;
    caja.addEventListener("input", (e) => {
      if (!e.target.classList.contains("pNombre")) return;
      clearTimeout(t);
      t = setTimeout(() => sugerencias(dl, p, e.target.value), 250);
      const elegido = (dl._lista || []).find((x) => x.nombre === e.target.value);
      const tel = e.target.closest("[data-persona]")?.querySelector(".pTel");
      if (elegido && tel && !tel.value) tel.value = elegido.telefono || "";
    });
  }

  // ------------------------------------------------------------------ UN TOQUE: recuadro de selección
  function abrirPopover(vista, datos, tarjetaEl) {
    const { nodo, p, padreNodo, nuevoMultiple } = infoDe(vista, datos);
    if (!p) return;
    if (!vista.editable) { abrirPanel(vista, datos); return; }
    const v = lienzo(vista.cont);
    const pop = v.querySelector(".org-pop");
    const persona = nodo ? personaActual(nodo) : null;
    const idDl = "dlPop" + Math.random().toString(36).slice(2, 8);
    pop.innerHTML = `
      <div class="org-pop-form ${clase(p)}">
        <div class="org-pop-cab"><div><span class="org-sigla">${esc(p.sigla || p.codigo)}</span><b>${esc(nuevoMultiple ? "Agregar " + nombreCorto(p.nombre) : tituloDe(p, nodo))}</b></div>
          <button type="button" class="org-pop-x" aria-label="Cerrar">×</button></div>
        ${nuevoMultiple ? `<label class="campo"><span>Nombre (ej. División A, Grupo Rescate)</span><input type="text" class="pEtiqueta" maxlength="80"></label>` : ""}
        <div data-persona>
          <label class="campo"><span>Responsable</span><input type="text" class="pNombre" list="${idDl}" value="${esc(persona?.nombre || "")}" autocomplete="off" placeholder="Escribe o elige de la lista"></label>
          <label class="campo"><span>Teléfono</span><input type="tel" class="pTel" value="${esc(persona?.telefono || "")}"></label>
        </div>
        <datalist id="${idDl}"></datalist>
        <p class="error"></p>
        <div class="org-pop-botones">
          ${nodo ? `<button type="button" class="btn btn-peligro btn-chico" data-pop="quitar">Quitar</button>` : ""}
          <button type="button" class="btn btn-borde btn-chico" data-pop="detalle">Ver detalle</button>
          <button type="button" class="btn btn-rojo btn-chico" data-pop="guardar">Guardar</button>
        </div>
      </div>`;
    pop.classList.remove("oculto");
    // Posición: debajo de la tarjeta (en celular, abajo de la pantalla por CSS)
    const rv = v.getBoundingClientRect(), rt = tarjetaEl.getBoundingClientRect();
    const anchoLienzo = v.querySelector(".org-lienzo").clientWidth;
    const ancho = Math.min(320, anchoLienzo - 16);
    let left = rt.left - rv.left + rt.width / 2 - ancho / 2;
    left = Math.max(8, Math.min(left, anchoLienzo - ancho - 8));
    pop.style.width = ancho + "px";
    pop.style.left = left + "px";
    pop.style.top = (rt.bottom - rv.top + 8) + "px";
    vista.seleccion = tarjetaEl.dataset.key || null;
    marcarSeleccion(vista.cont);
    // OJO: no se usa <form> porque este organigrama vive dentro del formulario
    // de "Crear reporte" (un formulario dentro de otro lo enviaría completo).
    const form = pop.querySelector(".org-pop-form");
    conectarSugerencias(form, p);
    (form.querySelector(".pEtiqueta") || form.querySelector(".pNombre")).focus({ preventScroll: true });
    form.querySelector(".org-pop-x").addEventListener("click", () => cerrarPopover(vista));
    form.querySelector('[data-pop="detalle"]').addEventListener("click", () => abrirPanel(vista, datos));
    form.querySelector('[data-pop="quitar"]')?.addEventListener("click", async () => {
      if (!confirm(`¿Quitar a ${persona ? persona.nombre : "esta persona"} de ${tituloDe(p, nodo)}?`)) return;
      try { await vista.acciones.quitar(nodo._id); cerrarPopover(vista); } catch (ex) { form.querySelector(".error").textContent = ex.message; }
    });
    form.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); guardarPop(); } });
    form.querySelector('[data-pop="guardar"]').addEventListener("click", () => guardarPop());
    async function guardarPop() {
      const nombre = form.querySelector(".pNombre").value.trim();
      const telefono = form.querySelector(".pTel").value.trim();
      const etiqueta = form.querySelector(".pEtiqueta")?.value.trim();
      if (nuevoMultiple && !etiqueta) { form.querySelector(".error").textContent = "Escribe el nombre (ej. División A)."; return; }
      if (!nombre && !nodo) { form.querySelector(".error").textContent = "Escribe el nombre del responsable."; return; }
      // Se conservan los demás turnos/relevos si los había
      const resto = nodo ? (nodo.personas || []).filter((x) => x !== persona) : [];
      const personas = nombre ? [{ ...(persona || {}), nombre, telefono, rol: persona?.rol || "Titular" }, ...resto] : resto;
      try {
        await vista.acciones.guardar({ nodoId: nodo ? nodo._id : null, codigo: p.codigo, padreNodo, etiqueta }, personas);
        cerrarPopover(vista, true);
      } catch (ex) { form.querySelector(".error").textContent = ex.message; }
    }
  }
  function cerrarPopover(vista, limpiarSeleccion = true) {
    const pop = vista && vista.cont.querySelector(".org-pop");
    if (pop) { pop.classList.add("oculto"); pop.innerHTML = ""; }
    if (vista && limpiarSeleccion && !vista.panelInfo) { vista.seleccion = null; marcarSeleccion(vista.cont); }
  }

  // ------------------------------------------------------------------ DOBLE TOQUE: panel derecho
  function listaFunciones(p) {
    const grupos = { "Función": [], "Autoridad": [] };
    for (const f of p.funciones || []) if (grupos[f.tipo]) grupos[f.tipo].push(f.texto);
    const titulos = { "Función": "Funciones", "Autoridad": "Autoridad" };
    return Object.entries(grupos).filter(([, l]) => l.length).map(([k, l]) => `
      <div class="org-fun ${k === "Función" ? "org-fun-f" : "org-fun-a"}"><h4>${titulos[k]}</h4><ul>${l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("");
  }
  function listaFormularios(p) {
    const lista = p.formularios || [];
    if (!lista.length) return "";
    const color = { Llena: "e-terminado", Aprueba: "e-en_proceso", Revisa: "e-en_proceso", Supervisa: "e-en_proceso" };
    return `<div class="org-forms"><h4>Formularios SCI</h4>${lista.map((f) => `<span class="etiqueta ${color[f.rol] || "e-pendiente"}">${esc(f.formulario)} · ${esc(f.rol)}</span>`).join(" ")}</div>`;
  }
  const local = (d) => { if (!d) return ""; const x = new Date(d); const z = (n) => String(n).padStart(2, "0"); return `${x.getFullYear()}-${z(x.getMonth() + 1)}-${z(x.getDate())}T${z(x.getHours())}:${z(x.getMinutes())}`; };
  function filaPersona(pp, conTurnos, idDl) {
    return `<div class="org-persona-fila" data-persona>
      <label class="campo"><span>Responsable</span><input type="text" class="pNombre" list="${idDl}" value="${esc(pp.nombre || "")}" autocomplete="off" placeholder="Escribe o elige de la lista"></label>
      <label class="campo"><span>Teléfono</span><input type="tel" class="pTel" value="${esc(pp.telefono || "")}"></label>
      ${conTurnos ? `<label class="campo"><span>Turno desde</span><input type="datetime-local" class="pIni" value="${local(pp.turnoInicio)}"></label>
      <label class="campo"><span>Turno hasta</span><input type="datetime-local" class="pFin" value="${local(pp.turnoFin)}"></label>
      <input type="hidden" class="pRol" value="${esc(pp.rol || "Titular")}">
      <button type="button" class="btn btn-peligro btn-chico org-quitar-persona">Quitar</button>` : ""}
    </div>`;
  }

  function abrirPanel(vista, datos) {
    cerrarPopover(vista, false);
    const { nodo, p, padreNodo, nuevoMultiple } = infoDe(vista, datos);
    if (!p) return;
    vista.panelInfo = datos;
    vista.panelSucio = false;
    if (nodo) vista.seleccion = `n:${nodo._id}`;
    else if (!nuevoMultiple) vista.seleccion = `p:${p.codigo}`;
    const v = lienzo(vista.cont);
    const panel = v.querySelector(".org-panel");
    const enReporte = vista.modo !== "referencia";
    const rel = vista.rel;
    const persona = nodo ? personaActual(nodo) : null;
    let jefe = null;
    if (enReporte) jefe = nodo ? rel.padre[String(nodo._id)] : (padreNodo && !padreNodo.startsWith("pos:") ? rel.porId[padreNodo] : (p.padre ? rel.unico[p.padre] : null));
    const jefePersona = jefe ? personaActual(jefe) : null;
    const directos = nodo ? (rel.hijos[String(nodo._id)] || []) : [];
    const idDl = "dlPanel" + Math.random().toString(36).slice(2, 8);
    const conTurnos = vista.modo === "incidente";

    const datosPuesto = !enReporte ? `
        <div class="org-dato"><small>Reporta a</small><b>${p.padre && MAPA[p.padre] ? esc(MAPA[p.padre].nombre) : "Máxima autoridad del incidente"}</b></div>
        <div class="org-dato"><small>Puestos a su cargo</small><b>${hijosDe(p.codigo).map((h) => esc(h.nombre) + (h.permiteMultiples ? " (varios)" : "")).join("<br>") || "Ninguno"}</b></div>` : `
        <div class="org-dato"><small>Responsable</small><b>${persona ? esc(persona.nombre) : "Sin asignar"}</b>${persona && persona.telefono ? `<span>${esc(persona.telefono)}</span>` : ""}</div>
        <div class="org-dato"><small>Reporta a</small><b>${jefe ? esc(tituloDe(MAPA[jefe.codigo] || { nombre: jefe.codigo }, jefe)) : p.padre ? esc(MAPA[p.padre]?.nombre || "") : "Máxima autoridad del incidente"}</b>${jefePersona ? `<span>${esc(jefePersona.nombre)}</span>` : ""}</div>
        ${nodo && rel.aCargo(nodo) ? `<div class="org-dato"><small>Personas a su cargo: ${rel.aCargo(nodo)}</small>
          <ul>${directos.map((d) => { const pp = personaActual(d); return `<li>${esc(tituloDe(MAPA[d.codigo] || { nombre: d.codigo }, d))}: ${pp ? esc(pp.nombre) : "sin asignar"}</li>`; }).join("")}</ul></div>` : ""}`;

    const personas = nodo && nodo.personas && nodo.personas.length ? nodo.personas : [{}];
    const bloqueado = nuevoMultiple && !padreNodo;
    const form = !(enReporte && vista.editable) ? "" : bloqueado ? `<p class="cinta-lectura">Para agregar este puesto primero agrega ${esc(padresPermitidos(p.codigo).map((c) => nombreCorto(MAPA[c]?.nombre || c)).join(" o "))}.</p>` : `
      <div class="org-form">
        <h4>${nodo ? "Responsable de este puesto" : nuevoMultiple ? "Agregar " + esc(nombreCorto(p.nombre)) : "Asignar responsable"}</h4>
        ${p.permiteMultiples ? `<label class="campo"><span>Nombre ${nuevoMultiple ? "(ej. División A)" : ""}</span><input type="text" class="pEtiqueta" value="${esc(nodo?.etiqueta || "")}" maxlength="80"></label>` : ""}
        <div class="org-personas">${(conTurnos ? personas : [personas[0]]).map((pp) => filaPersona(pp, conTurnos, idDl)).join("")}</div>
        ${conTurnos ? `<button type="button" class="btn btn-borde btn-chico org-otra">+ Otro turno / relevo</button>` : ""}
        <datalist id="${idDl}"></datalist>
        <p class="error"></p>
        <div class="org-form-botones">
          ${nodo ? `<button type="button" class="btn btn-peligro btn-chico org-quitar">Quitar del organigrama</button>` : ""}
          <span style="margin-right:auto"></span>
          <button type="button" class="btn btn-rojo org-guardar">Guardar</button>
        </div>
      </div>`;

    panel.innerHTML = `
      <div class="org-panel-cab ${clase(p)}">
        <div><span class="org-sigla">${esc(p.sigla || p.codigo)}${p.nivelNom ? " · " + esc(p.nivelNom) : ""} · ${esc(p.seccion)}</span><h3>${esc(nuevoMultiple ? "Agregar " + nombreCorto(p.nombre) : tituloDe(p, nodo))}</h3></div>
        <button type="button" class="org-panel-cerrar" aria-label="Cerrar">×</button>
      </div>
      <div class="org-panel-cuerpo">
        ${p.descripcion ? `<p class="org-desc">${esc(p.descripcion)}</p>` : ""}
        <div class="org-datos">${datosPuesto}</div>
        ${form}
        ${listaFunciones(p)}
        ${listaFormularios(p)}
        ${p.fuente ? `<p class="org-fuente">Fuente: ${esc(p.fuente)}</p>` : ""}
      </div>`;
    panel.classList.remove("oculto");
    v.classList.add("con-panel");
    panel.querySelector(".org-panel-cerrar").addEventListener("click", () => cerrarPanel(vista.cont));
    marcarSeleccion(vista.cont);

    const f = panel.querySelector(".org-form");
    if (!f) return;
    f.addEventListener("input", () => { vista.panelSucio = true; });
    conectarSugerencias(f, p);
    f.querySelector(".org-personas").addEventListener("click", (e) => { if (e.target.classList.contains("org-quitar-persona")) { e.target.closest("[data-persona]").remove(); vista.panelSucio = true; } });
    f.querySelector(".org-otra")?.addEventListener("click", () => {
      f.querySelector(".org-personas").insertAdjacentHTML("beforeend", filaPersona({ rol: "Relevo" }, true, idDl));
      vista.panelSucio = true;
    });
    f.querySelector(".org-quitar")?.addEventListener("click", async () => {
      if (!confirm(`¿Quitar ${tituloDe(p, nodo)} del organigrama?${nodo && rel.aCargo(nodo) ? "\nTambién se quitan los puestos que dependen de él." : ""}`)) return;
      try { await vista.acciones.quitar(nodo._id); cerrarPanel(vista.cont); } catch (ex) { f.querySelector(".error").textContent = ex.message; }
    });
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); guardarPanel(); } });
    f.querySelector(".org-guardar").addEventListener("click", () => guardarPanel());
    async function guardarPanel() {
      const lista = [...f.querySelectorAll("[data-persona]")].map((x) => ({
        nombre: x.querySelector(".pNombre").value.trim(), telefono: x.querySelector(".pTel").value.trim(),
        rol: x.querySelector(".pRol")?.value || "Titular",
        turnoInicio: x.querySelector(".pIni")?.value ? new Date(x.querySelector(".pIni").value).toISOString() : "",
        turnoFin: x.querySelector(".pFin")?.value ? new Date(x.querySelector(".pFin").value).toISOString() : "",
      })).filter((x) => x.nombre);
      const etiqueta = f.querySelector(".pEtiqueta")?.value.trim();
      if (nuevoMultiple && !etiqueta) { f.querySelector(".error").textContent = "Escribe el nombre (ej. División A)."; return; }
      if (!nodo && !lista.length) { f.querySelector(".error").textContent = "Escribe el nombre del responsable."; return; }
      try {
        vista.panelSucio = false;
        const r = await vista.acciones.guardar({ nodoId: nodo ? nodo._id : null, codigo: p.codigo, padreNodo, etiqueta }, lista);
        // El panel se queda abierto con la información nueva
        if (r && r.nodoId) { vista.panelInfo = { nodoId: r.nodoId }; vista.seleccion = `n:${r.nodoId}`; abrirPanel(vista, vista.panelInfo); }
        SCI.aviso("Guardado.");
      } catch (ex) { f.querySelector(".error").textContent = ex.message; }
    }
  }

  function cerrarPanel(cont) {
    const lista = cont ? [cont] : [...VISTAS.keys()];
    for (const c of lista) {
      const vista = VISTAS.get(c);
      const panel = c.querySelector(".org-panel");
      if (panel) { panel.classList.add("oculto"); panel.innerHTML = ""; panel.closest(".org-vista")?.classList.remove("con-panel"); }
      if (vista) { vista.panelInfo = null; vista.panelSucio = false; vista.seleccion = null; cerrarPopover(vista); marcarSeleccion(c); }
    }
  }

  // ------------------------------------------------------------------ toques (uno = recuadro, dos = panel)
  let ultimo = { key: null, t: 0 };
  let pendiente = null;
  document.addEventListener("click", async (e) => {
    const sw = e.target.closest(".org-lienzo [data-staff]");
    if (sw) {
      const vista = VISTAS.get(sw.closest(".org-vista").parentElement);
      if (vista && vista.acciones && vista.acciones.staff) {
        try { await vista.acciones.staff(sw.dataset.staff === "1"); } catch (ex) { SCI.aviso(ex.message); }
      }
      return;
    }
    const area = e.target.closest(".org-lienzo [data-seccion]");
    if (area) {
      const vista = VISTAS.get(area.closest(".org-vista").parentElement);
      if (vista && vista.acciones && vista.acciones.seccion) {
        try { await vista.acciones.seccion(area.dataset.seccion, area.dataset.mostrar === "1"); } catch (ex) { SCI.aviso(ex.message); }
      }
      return;
    }
    const el = e.target.closest(".org-lienzo .org-card, .org-lienzo [data-agregar]");
    if (!el) {
      // Clic fuera del recuadro: se cierra
      if (!e.target.closest(".org-pop")) for (const v of VISTAS.values()) { const pop = v.cont.querySelector(".org-pop"); if (pop && !pop.classList.contains("oculto")) cerrarPopover(v); }
      return;
    }
    const cont = el.closest(".org-vista").parentElement;
    const vista = VISTAS.get(cont);
    if (!vista) return;
    const datos = el.dataset.agregar
      ? { codigo: el.dataset.agregar, padreNodo: el.dataset.padre }
      : el.dataset.nodo ? { nodoId: el.dataset.nodo } : { codigo: el.dataset.codigo };
    const key = el.dataset.key || `a:${el.dataset.agregar}:${el.dataset.padre}`;
    const ahora = Date.now();
    if (ultimo.key === key && ahora - ultimo.t < 380) {
      clearTimeout(pendiente);
      ultimo = { key: null, t: 0 };
      abrirPanel(vista, datos);
      return;
    }
    ultimo = { key, t: ahora };
    clearTimeout(pendiente);
    pendiente = setTimeout(() => {
      if (vista.modo === "referencia") { abrirPanel(vista, datos); return; }
      if (el.dataset.bloqueado) {
        const p = MAPA[el.dataset.agregar];
        const padres = padresPermitidos(el.dataset.agregar).map((c) => nombreCorto(MAPA[c]?.nombre || c)).join(" o ");
        SCI.aviso(`Para agregar ${nombreCorto(p.nombre)} primero agrega ${padres}.`, 4000);
        return;
      }
      const actual = el.isConnected ? el : cont.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (actual) abrirPopover(vista, datos, actual);
    }, 260);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    for (const v of VISTAS.values()) {
      if (v.cont.querySelector(".org-pop:not(.oculto)")) { e.stopImmediatePropagation(); cerrarPopover(v); return; }
      if (v.cont.querySelector(".org-panel:not(.oculto)")) { e.stopImmediatePropagation(); cerrarPanel(v.cont); return; }
    }
  }, true);

  // ------------------------------------------------------------------ IMAGEN del organigrama (para el SCI-201, punto 18)
  // Dibuja el organigrama tal cual se armó: Comandante, Staff (si está
  // activado) y las secciones con las personas asignadas.
  const COLORES = { "Mando": ["#f0284a", "#ffe8ec"], "Operaciones": ["#ff8a00", "#fff1de"], "Planificación": ["#1e88ff", "#e5f1ff"], "Logística": ["#13b85f", "#e2f8ec"], "Administración y Finanzas": ["#9b4dff", "#f1e8ff"] };
  function imagenOrganigrama(nodos, staffActivo) {
    const rel = relaciones(nodos);
    const r = raiz();
    const W = 1200, M = 24, GAP = 18;
    const cv = document.createElement("canvas");
    const ctx = cv.getContext("2d");
    const fuente = (px, negrita) => `${negrita ? "700 " : ""}${px}px Arial, Helvetica, sans-serif`;
    const lineas = (texto, ancho, px, negrita) => {
      ctx.font = fuente(px, negrita);
      const out = []; let actual = "";
      for (const palabra of String(texto).split(/\s+/)) {
        const prueba = actual ? actual + " " + palabra : palabra;
        if (ctx.measureText(prueba).width > ancho && actual) { out.push(actual); actual = palabra; } else actual = prueba;
      }
      if (actual) out.push(actual);
      return out;
    };
    const medirCaja = (titulo, persona, ancho) => {
      const l1 = lineas(titulo, ancho - 24, 19, true), l2 = lineas(persona, ancho - 24, 17, false);
      return { l1, l2, alto: 16 + l1.length * 23 + l2.length * 21 + 8 };
    };
    const ops = []; // se mide primero y se dibuja después
    const caja = (x, y, ancho, titulo, persona, seccion, fuerte) => {
      const m = medirCaja(titulo, persona, ancho);
      ops.push({ t: "caja", x, y, ancho, alto: m.alto, m, seccion, fuerte });
      return m.alto;
    };
    const linea = (x1, y1, x2, y2) => ops.push({ t: "linea", x1, y1, x2, y2 });
    const nombreDe = (n) => (n ? (personaActual(n)?.nombre || "Sin asignar") : "Sin asignar");
    const tituloNodo = (p, n) => p.nombre + (n && n.etiqueta ? " — " + n.etiqueta : "");

    // Comandante
    let y = M;
    const anchoCI = 460, xCI = (W - anchoCI) / 2;
    const ci = rel.unico[r.codigo];
    const altoCI = caja(xCI, y, anchoCI, r.nombre, nombreDe(ci), "Mando", true);
    let base = y + altoCI;
    // Staff de Comando
    const staff = staffActivo ? hijosDe(r.codigo).filter(esStaff).filter((s) => rel.unico[s.codigo] && personaActual(rel.unico[s.codigo])) : [];
    if (staff.length) {
      const anchoS = 330, total = staff.length * anchoS + (staff.length - 1) * GAP;
      let x = (W - total) / 2;
      const yS = base + 50;
      linea(W / 2, base, W / 2, yS - 18);
      linea(x + anchoS / 2, yS - 18, x + (staff.length - 1) * (anchoS + GAP) + anchoS / 2, yS - 18);
      let maxA = 0;
      for (const s of staff) { linea(x + anchoS / 2, yS - 18, x + anchoS / 2, yS); maxA = Math.max(maxA, caja(x, yS, anchoS, s.nombre, nombreDe(rel.unico[s.codigo]), "Mando", false)); x += anchoS + GAP; }
      base = yS + maxA;
    }
    // Secciones con alguien asignado
    const secciones = hijosDe(r.codigo).filter((h) => !esStaff(h)).filter((sec) => nodos.some((n) => personaActual(n) && MAPA[n.codigo] && MAPA[n.codigo].seccion === sec.seccion));
    let fondo = base;
    if (secciones.length) {
      const k = secciones.length;
      const anchoCol = (W - 2 * M - (k - 1) * GAP) / k;
      const yBarra = base + 40, yCol = yBarra + 24;
      linea(W / 2, base, W / 2, yBarra);
      const centros = secciones.map((_, i) => M + i * (anchoCol + GAP) + anchoCol / 2);
      if (k > 1) linea(centros[0], yBarra, centros[k - 1], yBarra);
      secciones.forEach((sec, i) => {
        const x0 = M + i * (anchoCol + GAP);
        linea(centros[i], yBarra, centros[i], yCol);
        const jefe = rel.unico[sec.codigo];
        const altoJ = caja(x0, yCol, anchoCol, sec.nombre, jefe ? nombreDe(jefe) : "Sin asignar (lo cubre el Comandante)", sec.seccion, true);
        let yy = yCol + altoJ + 12;
        // Puestos de la sección en árbol (solo los activados)
        const raices = nodos.filter((n) => n !== jefe && MAPA[n.codigo] && MAPA[n.codigo].seccion === sec.seccion && (!rel.padre[String(n._id)] || rel.padre[String(n._id)] === jefe || MAPA[rel.padre[String(n._id)].codigo]?.seccion !== sec.seccion));
        const dibujar = (n, nivel, xPadre) => {
          const sangria = 26 * nivel;
          const x = x0 + 18 + sangria, ancho = anchoCol - 18 - sangria;
          const p = MAPA[n.codigo];
          linea(xPadre, yy - 12, xPadre, yy + 22);
          linea(xPadre, yy + 22, x, yy + 22);
          const alto = caja(x, yy, ancho, tituloNodo(p, n), nombreDe(n), sec.seccion, false);
          const yInicio = yy;
          yy += alto + 10;
          for (const h of (rel.hijos[String(n._id)] || []).sort((a, b) => (MAPA[a.codigo]?.orden || 0) - (MAPA[b.codigo]?.orden || 0))) dibujar(h, nivel + 1, x + 12);
          return yInicio;
        };
        for (const n of raices.sort((a, b) => (MAPA[a.codigo]?.nivel || 9) - (MAPA[b.codigo]?.nivel || 9) || (MAPA[a.codigo]?.orden || 0) - (MAPA[b.codigo]?.orden || 0))) dibujar(n, 0, x0 + 9);
        fondo = Math.max(fondo, yy);
      });
    }
    // Dibujo
    cv.width = W;
    cv.height = Math.ceil(fondo + M);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = "#9aa4b1"; ctx.lineWidth = 2;
    for (const o of ops.filter((x) => x.t === "linea")) { ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke(); }
    for (const o of ops.filter((x) => x.t === "caja")) {
      const [fuerte, claro] = COLORES[o.seccion] || COLORES.Mando;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(o.x, o.y, o.ancho, o.alto, 10); else ctx.rect(o.x, o.y, o.ancho, o.alto);
      ctx.fillStyle = o.fuerte ? fuerte : claro; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = fuerte; ctx.stroke();
      let ty = o.y + 12;
      ctx.textBaseline = "top";
      ctx.fillStyle = o.fuerte ? "#ffffff" : "#1d2733";
      ctx.font = fuente(19, true);
      for (const l of o.m.l1) { ctx.fillText(l, o.x + 12, ty); ty += 23; }
      ctx.font = fuente(17, false);
      ctx.fillStyle = o.fuerte ? "#ffffff" : "#3a4552";
      for (const l of o.m.l2) { ctx.fillText(l, o.x + 12, ty); ty += 21; }
    }
    return cv.toDataURL("image/png");
  }
  // Huella para saber si el organigrama cambió desde la última imagen
  function firmaOrganigrama(nodos, staffActivo) {
    return JSON.stringify([staffActivo ? 1 : 0, nodos.map((n) => [String(n._id), n.codigo, n.etiqueta || "", n.padreNodo || "", personaActual(n)?.nombre || ""])]);
  }

  const esStaffCodigo = (codigo) => !!(MAPA[codigo] && esStaff(MAPA[codigo]));
  const seccionDe = (codigo) => (MAPA[codigo] ? MAPA[codigo].seccion : "");
  return { cargar, posicion, montar, imagenOrganigrama, firmaOrganigrama, esStaff: esStaffCodigo, seccionDe, pintarReferencia, cerrarPanel, personaActual, nombreCorto, planFormularios, areas: () => (ORG ? ORG.areas || [] : []) };
})();
