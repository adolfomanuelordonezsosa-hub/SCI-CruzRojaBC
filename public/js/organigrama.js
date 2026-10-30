// =====================================================================
//  ORGANIGRAMA SCI (panel de administración)
//  - Vista de referencia: toda la estructura con funciones de cada puesto
//  - Vista por incidente: quién ocupa cada puesto, turnos, a quién reporta,
//    cuántas personas tiene a su cargo; desde aquí se asignan responsables
// =====================================================================
const OrgSCI = (() => {
  const esc = (s) => SCI.esc(s);
  let ORG = null;           // { fuente, actualizado, posiciones }
  let MAPA = {};
  let CTX = null;           // contexto de la vista por incidente
  const $ = (id) => document.getElementById(id);

  async function cargar(forzar = false) {
    if (ORG && !forzar) return ORG;
    ORG = await SCI.api("/api/admin/organigrama");
    MAPA = Object.fromEntries(ORG.posiciones.map((p) => [p.codigo, p]));
    return ORG;
  }
  const hijosDe = (codigo) => ORG.posiciones.filter((p) => p.padre === codigo).sort((a, b) => a.orden - b.orden);
  const raiz = () => ORG.posiciones.find((p) => !p.padre) || ORG.posiciones[0];
  const esStaff = (p) => /staff/i.test(p.tipo || "");

  // Mismas reglas que el servidor: de qué puestos puede depender uno múltiple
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

  // ---- relaciones dentro de un incidente (igual que el servidor)
  function relaciones(nodos) {
    const porId = Object.fromEntries(nodos.map((n) => [String(n._id), n]));
    const unico = {};
    for (const n of nodos) if (MAPA[n.codigo] && !MAPA[n.codigo].permiteMultiples) unico[n.codigo] = n;
    const subir = (c) => { const v = new Set(); while (c && !v.has(c)) { v.add(c); if (unico[c]) return unico[c]; c = MAPA[c]?.padre; } return null; };
    const padre = {};
    for (const n of nodos) {
      let p = null;
      if (n.padreNodo && !n.padreNodo.startsWith("pos:") && porId[n.padreNodo]) p = porId[n.padreNodo];
      else p = subir(n.padreNodo && n.padreNodo.startsWith("pos:") ? n.padreNodo.slice(4) : MAPA[n.codigo]?.padre);
      padre[String(n._id)] = p && p !== n ? p : null;
    }
    const hijos = {};
    for (const n of nodos) { const p = padre[String(n._id)]; if (p) (hijos[String(p._id)] = hijos[String(p._id)] || []).push(n); }
    const aCargo = (n) => { let t = 0; for (const h of hijos[String(n._id)] || []) t += (personaActual(h) ? 1 : 0) + aCargo(h); return t; };
    return { porId, unico, padre, hijos, aCargo };
  }

  // ------------------------------------------------------------------ tarjetas
  function etiquetaTurno(p) {
    if (!p || (!p.turnoInicio && !p.turnoFin)) return "";
    const h = (v) => v ? new Date(v).toLocaleString("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "…";
    return `Turno: ${h(p.turnoInicio)} – ${h(p.turnoFin)}`;
  }

  function tarjetaRef(p) {
    const nf = (p.funciones || []).length;
    return `<button type="button" class="org-card ref ${p.tipo === "Sección" ? "seccion" : ""} ${!p.padre ? "mando" : ""}" data-ref="${esc(p.codigo)}">
      <span class="org-sigla">${esc(p.sigla || p.codigo)}</span>
      <b>${esc(p.nombre)}</b>
      <small>${p.permiteMultiples ? "Pueden ser varios · " : ""}${nf} función(es)</small>
    </button>`;
  }

  function tarjetaNodo(t, nodo, rel) {
    const persona = nodo ? personaActual(nodo) : null;
    const cuantos = nodo ? rel.aCargo(nodo) : 0;
    const estado = !nodo ? "inactivo" : persona ? "activo" : "sinpersona";
    let jefeTxt = "";
    if (!nodo && t.padre) {
      // Quien cubre un puesto sin activar: el primer jefe hacia arriba que sí tenga persona
      let c = t.padre, jefe = null;
      const vistos = new Set();
      while (c && !jefe && !vistos.has(c)) { vistos.add(c); jefe = rel.unico[c] ? personaActual(rel.unico[c]) : null; c = MAPA[c]?.padre; }
      jefeTxt = `<small class="org-cubre">Sin activar${jefe ? " · lo cubre " + esc(jefe.nombre) : ""}</small>`;
    }
    const dataAttr = nodo ? `data-nodo="${esc(nodo._id)}"` : `data-activar="${esc(t.codigo)}"`;
    return `<button type="button" class="org-card ${estado} ${t.tipo === "Sección" ? "seccion" : ""} ${!t.padre ? "mando" : ""}" ${dataAttr}>
      <span class="org-sigla">${esc(t.sigla || t.codigo)}</span>
      <b>${esc(t.nombre)}${nodo && nodo.etiqueta ? ` — ${esc(nodo.etiqueta)}` : ""}</b>
      ${persona ? `<span class="org-persona">${esc(persona.nombre)}</span>` : nodo ? `<span class="org-persona vacio">Sin responsable</span>` : jefeTxt}
      ${persona && etiquetaTurno(persona) ? `<small>${etiquetaTurno(persona)}</small>` : ""}
      ${nodo && (nodo.personas || []).length > 1 ? `<small>+${nodo.personas.length - 1} en otros turnos</small>` : ""}
      ${cuantos ? `<span class="org-acargo">${cuantos} a cargo</span>` : ""}
    </button>`;
  }

  // ------------------------------------------------------------------ vista de referencia
  function ramaRef(p) {
    const hijos = hijosDe(p.codigo);
    return `<li>${tarjetaRef(p)}${hijos.length ? `<ul>${hijos.map(ramaRef).join("")}</ul>` : ""}</li>`;
  }

  // El organigrama se dibuja a la izquierda y el detalle del puesto en un
  // panel a la derecha (el organigrama sigue visible). Si el organigrama se
  // vuelve a dibujar (actualización automática), el panel NO se cierra.
  let SELECCION = null; // { cont, attr, valor }
  function dibujar(cont, html) {
    let vista = cont.querySelector(":scope > .org-vista");
    if (!vista) {
      cont.innerHTML = `<div class="org-vista"><div class="org-lienzo"></div><aside class="org-panel oculto" aria-label="Detalle del puesto"></aside></div>`;
      vista = cont.querySelector(":scope > .org-vista");
    }
    vista.querySelector(".org-lienzo").innerHTML = html;
    marcarSeleccion();
  }
  function marcarSeleccion() {
    document.querySelectorAll(".org-card.seleccionado").forEach((c) => c.classList.remove("seleccionado"));
    if (!SELECCION) return;
    SELECCION.cont.querySelector(`[${SELECCION.attr}="${CSS.escape(SELECCION.valor)}"]`)?.classList.add("seleccionado");
  }

  async function pintarReferencia(cont) {
    if (!cont.querySelector(".org-vista")) cont.innerHTML = `<div class="vacio">Cargando organigrama…</div>`;
    try { await cargar(true); } catch (e) { cont.innerHTML = `<div class="vacio">${esc(e.message)}</div>`; return; }
    const r = raiz();
    const hijos = hijosDe(r.codigo);
    if (cont.querySelector(":scope > .vacio")) cont.innerHTML = "";
    dibujar(cont, `
      <p class="ayuda" style="margin-top:0">${ORG.fuente === "sql" ? `Estructura cargada desde SQL Server (actualizada el ${SCI.fecha(ORG.actualizado)}). ` : ""}Toca cualquier puesto para ver a la derecha sus funciones, limitaciones y formularios.</p>
      <div class="org">
        <div class="org-mando-fila">${tarjetaRef(r)}</div>
        ${hijos.some(esStaff) ? `<div class="org-staff"><div class="org-grupo-titulo">Staff de Comando · reporta directo al ${esc(r.sigla || r.codigo)}</div><div class="org-staff-fila">${hijos.filter(esStaff).map(tarjetaRef).join("")}</div></div>` : ""}
        <div class="org-secciones">${hijos.filter((h) => !esStaff(h)).map((s) => `
          <div class="org-col"><ul class="org-arbol raiz">${ramaRef(s)}</ul></div>`).join("")}
        </div>
      </div>`);
  }

  // ------------------------------------------------------------------ vista por incidente
  function ramaIncidente(t, nodo, rel, editable) {
    // t: plantilla del puesto; nodo: el nodo activado (o null)
    const partes = [];
    const codigoPadre = t.codigo;
    if (!t.permiteMultiples) {
      // Hijos únicos (siempre se muestran, activados o no)
      for (const h of hijosDe(codigoPadre).filter((x) => !x.permiteMultiples && !esStaff(x))) partes.push(ramaIncidente(h, rel.unico[h.codigo] || null, rel, editable));
    }
    // Hijos múltiples que cuelgan de este nodo
    const set = new Set();
    if (nodo) for (const h of rel.hijos[String(nodo._id)] || []) if (MAPA[h.codigo]?.permiteMultiples) set.add(h);
    // Los que se agregaron "debajo de este puesto" aunque el puesto no esté activado
    if (!t.permiteMultiples) for (const h of CTX.incidente.organigrama || []) if (h.padreNodo === "pos:" + t.codigo && MAPA[h.codigo]) set.add(h);
    const misHijos = [...set];
    misHijos.sort((a, b) => (MAPA[a.codigo].nivel - MAPA[b.codigo].nivel) || (MAPA[a.codigo].orden - MAPA[b.codigo].orden) || String(a.etiqueta).localeCompare(String(b.etiqueta)));
    for (const h of misHijos) partes.push(ramaIncidente(MAPA[h.codigo], h, rel, editable));
    // Botones para agregar (Divisiones, Grupos, Equipos...)
    const agregables = multiplesQueCuelganDe(t.codigo);
    const botones = editable && agregables.length && (nodo || !t.permiteMultiples)
      ? `<li class="org-agregar">${agregables.map((a) => `<button type="button" class="btn btn-borde btn-chico" data-agregar="${esc(a.codigo)}" data-padre="${nodo ? esc(nodo._id) : "pos:" + esc(t.codigo)}">+ ${esc(a.nombre.replace(/^(Líder|Supervisor|Coordinador|Encargado) (de la |del |de )?/i, ""))}</button>`).join("")}</li>`
      : "";
    return `<li>${tarjetaNodo(t, nodo, rel)}${partes.length || botones ? `<ul>${partes.join("")}${botones}</ul>` : ""}</li>`;
  }

  function pintarIncidente(cont, incidente, editable) {
    CTX = { incidente, editable, cont };
    const nodos = incidente.organigrama || [];
    const rel = relaciones(nodos);
    CTX.rel = rel;
    const r = raiz();
    const hijos = hijosDe(r.codigo);
    const activos = nodos.filter((n) => personaActual(n)).length;
    dibujar(cont, `
      <div class="org-resumen">
        <span><b>${activos}</b> puesto(s) con responsable</span>
        <span class="org-leyenda"><i class="l-activo"></i>Con responsable <i class="l-sinpersona"></i>Activado sin persona <i class="l-inactivo"></i>Sin activar (lo cubre su jefe)</span>
      </div>
      ${editable ? `<p class="ayuda" style="margin:0 0 10px">Toca un puesto para activarlo y elegir responsable. Al asignar a alguien, los formularios que le tocan a ese puesto quedan a su nombre con su propio QR.</p>` : ""}
      <div class="org">
        <div class="org-mando-fila"><ul class="org-arbol raiz sin-linea">${`<li>${tarjetaNodo(r, rel.unico[r.codigo] || null, rel)}</li>`}</ul></div>
        ${hijos.some(esStaff) ? `<div class="org-staff"><div class="org-grupo-titulo">Staff de Comando</div><div class="org-staff-fila">${hijos.filter(esStaff).map((s) => tarjetaNodo(s, rel.unico[s.codigo] || null, rel)).join("")}</div></div>` : ""}
        <div class="org-secciones">${hijos.filter((h) => !esStaff(h)).map((s) => `<div class="org-col"><ul class="org-arbol raiz">${ramaIncidente(s, rel.unico[s.codigo] || null, rel, editable)}</ul></div>`).join("")}</div>
      </div>`);
  }

  // ------------------------------------------------------------------ detalle de un puesto (modal)
  function listaFunciones(p) {
    const grupos = { "Función": [], "Autoridad": [], "Limitación": [] };
    for (const f of p.funciones || []) (grupos[f.tipo] || (grupos[f.tipo] = [])).push(f.texto);
    const titulos = { "Función": "Funciones", "Autoridad": "Autoridad", "Limitación": "Limitaciones" };
    return Object.entries(grupos).filter(([, l]) => l.length).map(([k, l]) => `
      <div class="org-fun org-fun-${k === "Función" ? "f" : k === "Autoridad" ? "a" : "l"}"><h4>${titulos[k] || esc(k)}</h4><ul>${l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("");
  }
  function listaFormularios(p) {
    if (!(p.formularios || []).length) return "";
    return `<div class="org-forms"><h4>Formularios SCI</h4>${p.formularios.map((f) => `<span class="etiqueta ${f.rol === "Llena" ? "e-terminado" : f.rol === "Aprueba" ? "e-en_proceso" : "e-pendiente"}">${esc(f.formulario)} · ${esc(f.rol)}</span>`).join(" ")}</div>`;
  }

  function abrirDetalleRef(codigo) {
    const p = MAPA[codigo];
    if (!p) return;
    const jefe = MAPA[p.padre];
    const hijos = hijosDe(codigo);
    mostrarModal(`${esc(p.nombre)}`, `${esc(p.sigla || p.codigo)} · ${esc(p.seccion)} · ${esc(p.tipo)}`, `
      ${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ""}
      <div class="resumen-inc" style="grid-template-columns:repeat(2,1fr)">
        <div class="dato"><small>Reporta a</small><b>${jefe ? esc(jefe.nombre) : "— (máxima autoridad del incidente)"}</b></div>
        <div class="dato"><small>Puestos a su cargo</small><b>${hijos.length ? hijos.map((h) => esc(h.nombre) + (h.permiteMultiples ? " (varios)" : "")).join("<br>") : "Ninguno"}</b></div>
      </div>
      ${p.siempreActiva ? `<p class="cinta-lectura">Este puesto existe en TODOS los incidentes.</p>` : ""}
      ${p.permiteMultiples ? `<p class="ayuda">Puede haber varios en un mismo incidente (cada uno con su nombre, ej. "División A").</p>` : ""}
      ${listaFunciones(p)}${listaFormularios(p)}`);
  }

  function filaPersona(p = {}, i = 0) {
    // datetime-local espera hora local:
    const local = (d) => { if (!d) return ""; const x = new Date(d); const z = (n) => String(n).padStart(2, "0"); return `${x.getFullYear()}-${z(x.getMonth() + 1)}-${z(x.getDate())}T${z(x.getHours())}:${z(x.getMinutes())}`; };
    return `<div class="org-persona-fila" data-fila="${i}">
      <label class="campo"><span>Nombre</span><input type="text" class="pNombre" list="dlPersonal" value="${esc(p.nombre || "")}" autocomplete="off" placeholder="Escribe para buscar en tu lista"></label>
      <label class="campo"><span>Teléfono</span><input type="tel" class="pTel" value="${esc(p.telefono || "")}"></label>
      <label class="campo"><span>Rol</span><select class="pRol"><option ${p.rol !== "Relevo" ? "selected" : ""}>Titular</option><option ${p.rol === "Relevo" ? "selected" : ""}>Relevo</option></select></label>
      <label class="campo"><span>Turno desde</span><input type="datetime-local" class="pIni" value="${local(p.turnoInicio)}"></label>
      <label class="campo"><span>Turno hasta</span><input type="datetime-local" class="pFin" value="${local(p.turnoFin)}"></label>
      <input type="hidden" class="pId" value="${esc(p.personalId || "")}">
      <button type="button" class="btn btn-peligro btn-chico org-quitar-persona" title="Quitar">Quitar</button>
    </div>`;
  }

  function abrirDetalleNodo({ nodoId, codigo, padreNodo }) {
    const inc = CTX.incidente, rel = CTX.rel;
    const nodo = nodoId ? (inc.organigrama || []).find((n) => String(n._id) === String(nodoId)) : null;
    const p = MAPA[nodo ? nodo.codigo : codigo];
    if (!p) return;
    const persona = nodo ? personaActual(nodo) : null;
    const jefeNodo = nodo ? rel.padre[String(nodo._id)] : (p.padre ? (padreNodo && !padreNodo.startsWith("pos:") ? rel.porId[padreNodo] : rel.unico[p.padre]) : null);
    const jefePersona = jefeNodo ? personaActual(jefeNodo) : null;
    const directos = nodo ? (rel.hijos[String(nodo._id)] || []) : [];
    const formularios = nodo ? (inc.asignaciones || []).filter((a) => a.nodoOrganigrama === String(nodo._id)) : [];
    const editable = CTX.editable;
    const nuevoMultiple = !nodo && p.permiteMultiples;
    const titulo = p.nombre + (nodo && nodo.etiqueta ? ` — ${nodo.etiqueta}` : "");

    const info = `
      <div class="resumen-inc" style="grid-template-columns:repeat(3,1fr)">
        <div class="dato"><small>Responsable ahora</small><b>${persona ? esc(persona.nombre) : "—"}</b>${persona && persona.telefono ? `<br><small>${esc(persona.telefono)}</small>` : ""}</div>
        <div class="dato"><small>Reporta a (responsable directo)</small><b>${jefeNodo ? esc(MAPA[jefeNodo.codigo]?.nombre || jefeNodo.codigo) + (jefeNodo.etiqueta ? " — " + esc(jefeNodo.etiqueta) : "") : p.padre ? "Su jefe no está activado" : "—"}</b>${jefePersona ? `<br><small>${esc(jefePersona.nombre)}</small>` : ""}</div>
        <div class="dato"><small>Personas a su cargo</small><b>${nodo ? rel.aCargo(nodo) : 0}</b></div>
      </div>
      ${directos.length ? `<div class="org-directos"><h4>A su cargo directo</h4><ul>${directos.map((d) => { const pp = personaActual(d); return `<li><b>${esc(MAPA[d.codigo]?.nombre || d.codigo)}${d.etiqueta ? " — " + esc(d.etiqueta) : ""}</b>: ${pp ? esc(pp.nombre) : "<i>sin responsable</i>"}${rel.aCargo(d) ? ` · ${rel.aCargo(d)} a su cargo` : ""}</li>`; }).join("")}</ul></div>` : ""}
      ${formularios.length ? `<div class="org-forms"><h4>Formularios a su nombre en este incidente</h4>${formularios.map((a) => `<span class="etiqueta e-${a.estado}">${esc(a.formulario)}${a.etiqueta ? " · " + esc(a.etiqueta) : ""} · ${a.estado === "terminado" ? "terminado" : (a.avance || 0) + "%"}</span>`).join(" ")}</div>` : ""}`;

    const form = !editable ? "" : `
      <form id="orgForm" class="org-form">
        <h4>${nodo ? "Responsables de este puesto" : nuevoMultiple ? `Agregar ${esc(p.nombre)}` : "Activar este puesto"}</h4>
        ${p.permiteMultiples ? `<label class="campo"><span>Nombre / etiqueta ${nuevoMultiple ? "*" : ""}</span><input type="text" id="orgEtiqueta" value="${esc(nodo?.etiqueta || "")}" placeholder="Ej. División A, Grupo de Rescate, Ambulancia CR-1203" ${nuevoMultiple ? "required" : ""}></label>` : ""}
        <div id="orgPersonas">${(nodo?.personas?.length ? nodo.personas : [{}]).map(filaPersona).join("")}</div>
        <button type="button" class="btn btn-borde btn-chico" id="orgOtraPersona">+ Agregar otro turno / relevo</button>
        <label class="campo" style="margin-top:12px"><span>Notas</span><textarea id="orgNotas" style="min-height:60px">${esc(nodo?.notas || "")}</textarea></label>
        <label class="org-check"><input type="checkbox" id="orgBitacora" ${(p.formularios || []).some((f) => f.formulario === "SCI-214") ? "checked" : ""}> Crear su bitácora SCI-214 (con su propio QR)</label>
        <p class="error" id="orgError"></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">
          ${nodo ? `<button type="button" class="btn btn-peligro" id="orgQuitar">Quitar del organigrama</button>` : ""}
          <span style="margin-right:auto"></span>
          <button class="btn btn-rojo" id="orgGuardar">${nodo ? "Guardar" : "Activar y asignar"}</button>
        </div>
        <datalist id="dlPersonal"></datalist>
      </form>`;

    mostrarModal(esc(titulo), `${esc(p.sigla || p.codigo)} · ${esc(p.seccion)} · ${esc(p.tipo)}`, `
      ${info}${form}
      <details class="org-detalles" ${editable ? "" : "open"}><summary>Funciones, limitaciones y formularios del puesto</summary>
        ${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ""}${listaFunciones(p)}${listaFormularios(p)}
      </details>`);

    if (!editable) return;
    const caja = $("orgPersonas");
    let sugeridos = [];
    const buscarPersonal = async (q) => {
      try {
        sugeridos = await SCI.api(`/api/admin/personal?posicion=${encodeURIComponent(p.codigo)}&delegacion=${encodeURIComponent(inc.delegacion || "")}&q=${encodeURIComponent(q || "")}`);
        $("dlPersonal").innerHTML = sugeridos.map((x) => `<option value="${esc(x.nombre)}">${x.capacitado ? "Capacitado para este puesto · " : ""}${esc(x.puesto || "")} ${esc(x.delegacion || "")}</option>`).join("");
      } catch {}
    };
    buscarPersonal("");
    let tBus;
    caja.addEventListener("input", (e) => {
      if (!e.target.classList.contains("pNombre")) return;
      clearTimeout(tBus);
      tBus = setTimeout(() => buscarPersonal(e.target.value), 250);
      const elegido = sugeridos.find((x) => x.nombre === e.target.value);
      const fila = e.target.closest(".org-persona-fila");
      if (elegido) { fila.querySelector(".pId").value = elegido.clave; if (!fila.querySelector(".pTel").value) fila.querySelector(".pTel").value = elegido.telefono || ""; }
      else fila.querySelector(".pId").value = "";
    });
    caja.addEventListener("click", (e) => { if (e.target.classList.contains("org-quitar-persona")) e.target.closest(".org-persona-fila").remove(); });
    $("orgOtraPersona").addEventListener("click", () => caja.insertAdjacentHTML("beforeend", filaPersona({ rol: "Relevo" }, caja.children.length)));
    $("orgForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const personas = [...caja.querySelectorAll(".org-persona-fila")].map((f) => ({
        nombre: f.querySelector(".pNombre").value.trim(), telefono: f.querySelector(".pTel").value.trim(), rol: f.querySelector(".pRol").value,
        turnoInicio: f.querySelector(".pIni").value ? new Date(f.querySelector(".pIni").value).toISOString() : "",
        turnoFin: f.querySelector(".pFin").value ? new Date(f.querySelector(".pFin").value).toISOString() : "",
        personalId: f.querySelector(".pId").value,
      })).filter((x) => x.nombre);
      const body = { personas, notas: $("orgNotas").value, crearBitacora: $("orgBitacora").checked };
      if ($("orgEtiqueta")) body.etiqueta = $("orgEtiqueta").value.trim();
      const btn = $("orgGuardar");
      btn.disabled = true;
      try {
        const base = `/api/admin/incidentes/${inc.id}/organigrama`;
        const r = nodo
          ? await SCI.api(`${base}/${nodo._id}`, { method: "PUT", body })
          : await SCI.api(base, { method: "POST", body: { ...body, codigo: p.codigo, padreNodo: padreNodo || "" } });
        cerrarModal();
        SCI.aviso(r.formularios && r.formularios.length ? `Guardado. Formularios a su nombre: ${r.formularios.join(", ")}` : "Guardado.", 4500);
        CTX.alCambiar && CTX.alCambiar();
      } catch (ex) { $("orgError").textContent = ex.message; btn.disabled = false; }
    });
    $("orgQuitar")?.addEventListener("click", async () => {
      const dependientes = nodo ? rel.aCargo(nodo) : 0;
      if (!confirm(`¿Quitar ${titulo} del organigrama?${dependientes ? `\nTambién se quitarán los puestos que dependen de él.` : ""}\nLos formularios que ya llenaron NO se borran.`)) return;
      try {
        await SCI.api(`/api/admin/incidentes/${inc.id}/organigrama/${nodo._id}`, { method: "DELETE" });
        cerrarModal(); SCI.aviso("Quitado del organigrama."); CTX.alCambiar && CTX.alCambiar();
      } catch (ex) { $("orgError").textContent = ex.message; }
    });
  }

  // ------------------------------------------------------------------ panel lateral derecho
  let CONT_PANEL = null;
  function mostrarModal(titulo, sub, html) {
    const cont = CONT_PANEL || (CTX && CTX.cont);
    const panel = cont && cont.querySelector(".org-panel");
    if (!panel) return;
    panel.innerHTML = `
      <div class="org-panel-cab">
        <div><div class="ayuda">${sub}</div><h3>${titulo}</h3></div>
        <button type="button" class="org-panel-cerrar" aria-label="Cerrar">×</button>
      </div>
      <div class="org-panel-cuerpo">${html}</div>`;
    panel.classList.remove("oculto");
    panel.closest(".org-vista").classList.add("con-panel");
    panel.querySelector(".org-panel-cerrar").addEventListener("click", cerrarModal);
    panel.querySelector(".org-panel-cuerpo").scrollTop = 0;
    marcarSeleccion();
  }
  function cerrarModal() {
    document.querySelectorAll(".org-panel").forEach((p) => { p.classList.add("oculto"); p.innerHTML = ""; p.closest(".org-vista")?.classList.remove("con-panel"); });
    SELECCION = null;
    marcarSeleccion();
  }
  const modalAbierto = () => !!document.querySelector(".org-panel:not(.oculto)");

  // Clics en las tarjetas (para las dos vistas)
  document.addEventListener("click", (e) => {
    const tarjeta = e.target.closest("[data-ref],[data-nodo],[data-activar],[data-agregar]");
    if (!tarjeta || !tarjeta.closest(".org-lienzo")) return;
    const cont = tarjeta.closest(".org-vista").parentElement;
    CONT_PANEL = cont;
    for (const attr of ["data-ref", "data-nodo", "data-activar"]) {
      if (tarjeta.hasAttribute(attr)) SELECCION = { cont, attr, valor: tarjeta.getAttribute(attr) };
    }
    if (tarjeta.hasAttribute("data-agregar")) SELECCION = null;
    if (tarjeta.dataset.ref) { abrirDetalleRef(tarjeta.dataset.ref); return; }
    if (!CTX || !CTX.cont.contains(tarjeta)) return;
    if (tarjeta.dataset.nodo) abrirDetalleNodo({ nodoId: tarjeta.dataset.nodo });
    else if (tarjeta.dataset.activar) abrirDetalleNodo({ codigo: tarjeta.dataset.activar });
    else if (tarjeta.dataset.agregar) abrirDetalleNodo({ codigo: tarjeta.dataset.agregar, padreNodo: tarjeta.dataset.padre });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modalAbierto()) { e.stopImmediatePropagation(); cerrarModal(); } }, true);

  return {
    cargar, pintarReferencia, pintarIncidente, modalAbierto, cerrarPanel: cerrarModal,
    alCambiar(fn) { if (CTX) CTX.alCambiar = fn; },
  };
})();
