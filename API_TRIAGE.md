# API para la app de triage (y otros sistemas)

Base: `https://TU-DOMINIO/api/v1`
Todas las peticiones llevan la cabecera **`x-api-key: <llave>`** (las llaves se definen en la variable `API_KEYS` de Railway, separadas por coma — da una distinta a cada sistema para poder revocarla sin afectar a los demás).

## 1. Ver incidentes activos
`GET /api/v1/incidentes?delegacion=Tijuana`
```json
[{ "folio": "TIJ-20261029-001", "nombre": "Choque múltiple Blvd. 2000", "tipo": "Accidente vial múltiple",
   "delegacion": "Tijuana", "lugar": "Blvd. 2000 km 12", "inicio": "2026-10-29T07:10:00.000Z", "estado": "activo" }]
```
La app de triage muestra esta lista para que el paramédico elija a qué incidente pertenece la víctima (o se escanea el folio).

## 2. Mandar víctimas → llenan el SCI-207 solas
`POST /api/v1/incidentes/{folio}/victimas`
```json
{
  "victimas": [
    { "idExterno": "TRG-000123", "nombre": "Juan Pérez", "sexo": "M", "edad": 34, "triage": "Rojo",
      "lugarTraslado": "Hospital General de Tijuana", "trasladadoPor": "CR-1203",
      "fechaHora": "2026-10-29T07:25:00-07:00", "notas": "TCE, Glasgow 10" }
  ]
}
```
- `triage`: `Rojo`, `Amarillo`, `Verde`, `Negro` (también acepta `red/yellow/green/black`).
- **`idExterno`** = el id de la víctima en la app de triage. Si mandas otra vez el mismo `idExterno` se **actualiza** (cambió de color, ya se trasladó…) en lugar de duplicarse.
- Se puede mandar una sola víctima (el objeto directo) o hasta 500 en `victimas`.
- Respuesta: `{ "ok": true, "nuevas": 1, "actualizadas": 0, "total": 7 }`
- Errores: `404` folio no existe · `423` incidente cerrado · `401` llave mala.

Aparecen al momento en el panel (pestaña *Víctimas*), en el formulario SCI-207 del responsable (se refresca solo) y en el Word final.

## 3. Consultar víctimas registradas
`GET /api/v1/incidentes/{folio}/victimas`

## Ejemplo rápido (curl)
```bash
curl -X POST https://TU-DOMINIO/api/v1/incidentes/TIJ-20261029-001/victimas \
  -H "Content-Type: application/json" -H "x-api-key: llave-app-triage" \
  -d '{"idExterno":"TRG-1","nombre":"Desconocido","sexo":"M","edad":"~40","triage":"Amarillo"}'
```

## Ejemplo desde C# (.NET)
```csharp
var http = new HttpClient();
http.DefaultRequestHeaders.Add("x-api-key", "llave-app-triage");
var cuerpo = new { victimas = new[] { new { idExterno = "TRG-1", nombre = "Juan Pérez", sexo = "M", edad = "34", triage = "Rojo" } } };
var r = await http.PostAsJsonAsync($"https://TU-DOMINIO/api/v1/incidentes/{folio}/victimas", cuerpo);
r.EnsureSuccessStatusCode();
```

## Otras rutas (las usa el sincronizador de SQL Server)
| Método | Ruta | Uso |
|---|---|---|
| PUT | `/api/v1/catalogos/{tipo}` | `{ "registros": [ { "clave": "1", "texto": "Hospital General", "delegacion": "Tijuana", ... } ] }` reemplaza el catálogo |
| GET | `/api/v1/respaldo/incidentes?desde=ISO` | reportes cambiados desde esa fecha (para respaldo) |
| GET | `/api/v1/formularios` | lista de formularios SCI |
