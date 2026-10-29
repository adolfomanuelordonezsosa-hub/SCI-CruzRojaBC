// =====================================================================
//  SINCRONIZADOR  SQL Server  <->  Sistema de Comando de Incidentes
// ---------------------------------------------------------------------
//  Corre en TU computadora (la que tiene SQL Server). No hace falta abrir
//  puertos ni exponer SQL Server a internet: este programa SALE a
//  internet y habla con el sistema por la API protegida con llave.
//
//   1) SUBE catálogos (hospitales, unidades, personal, canales) para que
//      salgan como sugerencias al llenar los formularios.
//   2) BAJA una copia de todos los reportes (respaldo) a las tablas
//      Respaldo_* de SQL Server.
//
//  Uso:   npm install      (una sola vez)
//         npm run sincronizar
//  Programarlo cada 10 min: ver LEEME.md (Programador de tareas de Windows)
// =====================================================================
const fs = require("fs");
const path = require("path");
const sql = require("mssql");

const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, "config.json"), "utf8"));
const BASE = CONFIG.urlSistema.replace(/\/+$/, "") + "/api/v1";

async function api(ruta, opciones = {}) {
  const r = await fetch(BASE + ruta, {
    ...opciones,
    headers: { "Content-Type": "application/json", "x-api-key": CONFIG.llaveApi, ...(opciones.headers || {}) },
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${r.status} ${d.error || r.statusText} (${ruta})`);
  return d;
}

async function subirCatalogos(pool) {
  for (const [tipo, consulta] of Object.entries(CONFIG.catalogos || {})) {
    const { recordset } = await pool.request().query(consulta);
    const registros = recordset.map((fila) => {
      const limpio = {};
      for (const [k, v] of Object.entries(fila)) limpio[k] = v instanceof Date ? v.toISOString() : v;
      return limpio;
    });
    const r = await api(`/catalogos/${tipo}`, { method: "PUT", body: JSON.stringify({ registros }) });
    console.log(`  ↑ ${tipo}: ${r.guardados} enviados, ${r.borrados} quitados del sistema`);
  }
}

async function bajarRespaldo(pool) {
  const { recordset } = await pool.request().query("SELECT UltimaFecha FROM dbo.Sincronizacion WHERE Clave = 'respaldo'");
  let desde = recordset[0]?.UltimaFecha || "1970-01-01T00:00:00.000Z";
  let total = 0;
  for (;;) {
    const lote = await api(`/respaldo/incidentes?desde=${encodeURIComponent(desde)}&limite=200`);
    if (!lote.length) break;
    for (const inc of lote) {
      const tx = new sql.Transaction(pool);
      await tx.begin();
      try {
        const q = () => new sql.Request(tx);
        await q()
          .input("folio", inc.folio).input("nombre", inc.nombre).input("tipo", inc.tipo).input("delegacion", inc.delegacion)
          .input("lugar", inc.lugar).input("prioridad", inc.prioridad).input("estado", inc.estado)
          .input("inicio", inc.inicio ? new Date(inc.inicio) : null).input("cierre", inc.cierre ? new Date(inc.cierre) : null)
          .input("creadoPor", inc.creadoPor).input("act", new Date(inc.actualizado))
          .query(`MERGE dbo.Respaldo_Incidentes AS t USING (SELECT @folio AS Folio) AS s ON t.Folio = s.Folio
                  WHEN MATCHED THEN UPDATE SET Nombre=@nombre, Tipo=@tipo, Delegacion=@delegacion, Lugar=@lugar, Prioridad=@prioridad,
                       Estado=@estado, Inicio=@inicio, Cierre=@cierre, CreadoPor=@creadoPor, ActualizadoWeb=@act, RespaldadoEn=SYSDATETIME()
                  WHEN NOT MATCHED THEN INSERT (Folio, Nombre, Tipo, Delegacion, Lugar, Prioridad, Estado, Inicio, Cierre, CreadoPor, ActualizadoWeb)
                       VALUES (@folio, @nombre, @tipo, @delegacion, @lugar, @prioridad, @estado, @inicio, @cierre, @creadoPor, @act);`);
        // Secciones y víctimas: se reemplazan completas para ese folio
        await q().input("folio", inc.folio).query("DELETE dbo.Respaldo_Secciones WHERE Folio=@folio; DELETE dbo.Respaldo_Victimas WHERE Folio=@folio;");
        for (const s of inc.secciones) {
          await q().input("id", s.id).input("folio", inc.folio).input("form", s.formulario).input("etq", s.etiqueta).input("resp", s.responsable)
            .input("estado", s.estado).input("avance", s.avance || 0).input("act", s.actualizado ? new Date(s.actualizado) : null)
            .input("json", sql.NVarChar(sql.MAX), s.datosJson)
            .query("INSERT dbo.Respaldo_Secciones (SeccionId, Folio, Formulario, Etiqueta, Responsable, Estado, Avance, Actualizado, DatosJson) VALUES (@id,@folio,@form,@etq,@resp,@estado,@avance,@act,@json)");
        }
        for (const v of inc.victimas) {
          await q().input("id", v.id).input("folio", inc.folio).input("ext", v.idExterno).input("nombre", v.nombre).input("sexo", v.sexo)
            .input("edad", v.edad).input("triage", v.triage).input("lugar", v.lugarTraslado).input("por", v.trasladadoPor)
            .input("fh", v.fechaHora ? new Date(v.fechaHora) : null)
            .query("INSERT dbo.Respaldo_Victimas (VictimaId, Folio, IdExterno, Nombre, Sexo, Edad, Triage, LugarTraslado, TrasladadoPor, FechaHora) VALUES (@id,@folio,@ext,@nombre,@sexo,@edad,@triage,@lugar,@por,@fh)");
        }
        await tx.commit();
      } catch (e) { await tx.rollback(); throw e; }
      desde = inc.actualizado;
      total++;
    }
    await pool.request().input("f", desde).query(`MERGE dbo.Sincronizacion AS t USING (SELECT 'respaldo' AS Clave) s ON t.Clave = s.Clave
      WHEN MATCHED THEN UPDATE SET UltimaFecha=@f WHEN NOT MATCHED THEN INSERT (Clave, UltimaFecha) VALUES ('respaldo', @f);`);
    if (lote.length < 200) break;
  }
  console.log(`  ↓ respaldo: ${total} reporte(s) nuevos o actualizados guardados en SQL Server`);
}

(async () => {
  console.log(`[${new Date().toLocaleString("es-MX")}] Sincronizando con ${CONFIG.urlSistema}`);
  const pool = await sql.connect(CONFIG.sqlserver);
  try {
    await subirCatalogos(pool);
    if (CONFIG.respaldo !== false) await bajarRespaldo(pool);
    console.log("✅ Listo");
  } finally {
    await pool.close();
  }
})().catch((e) => { console.error("❌", e.message); process.exit(1); });
