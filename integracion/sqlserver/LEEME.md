# Conectar SQL Server con el Sistema de Comando de Incidentes

El sistema web vive en internet (Railway + MongoDB Atlas) y tu SQL Server vive en tu computadora.
**No hace falta abrir puertos ni poner SQL Server en internet**: un programita (`sincronizar.js`) corre en tu computadora, lee SQL Server y habla con el sistema usando una llave secreta.

```
 SQL Server (tu PC)  ──catálogos──▶  Sistema SCI web  ──▶ sugerencias al llenar (hospitales, unidades, personal, canales)
 SQL Server (tu PC)  ◀──respaldo───  Sistema SCI web      copia de todos los reportes, secciones y víctimas
```

## 1. Crear la base (una sola vez)
1. Abre **SQL Server Management Studio**.
2. *Archivo → Abrir → Archivo* → `01_crear_base.sql` → **Ejecutar (F5)**.
3. Se crea la base `SCI_CruzRojaBC` con:
   - Catálogos: `Delegaciones`, `Hospitales`, `Unidades`, `Personal`, `CanalesRadio`
   - Vistas `vw_sci_*` (lo que se manda al sistema)
   - Respaldo: `Respaldo_Incidentes`, `Respaldo_Secciones`, `Respaldo_Victimas`

## 1-B. Organigrama SCI
Ejecuta también `02_organigrama.sql` (después del 01). Crea los 33 puestos del SCI, sus funciones, limitaciones y qué formulario le toca a cada uno.
- Para cambiar una función: edita `dbo.SCI_Funciones` (o ponle `Activa = 0`).
- Para decir quién está capacitado para qué puesto: `dbo.Personal_Competencias`.
- En el sistema, esas personas salen primero (con ⭐) al asignar responsables.

## 2. Meter la información
Cuando te pasen los datos (Excel normalmente):
- **Rápido:** clic derecho en la base → *Tareas → Importar datos…* → origen Excel → destino la tabla (`dbo.Hospitales`, etc.).
- **A mano:** `INSERT dbo.Unidades (Economico, Tipo, Delegacion) VALUES (N'CR-1203', N'Ambulancia TUM-B', N'Tijuana');`
- Si tu aplicación ya tiene sus propias tablas con otros nombres, **no las cambies**: solo edita las vistas `vw_sci_*` para que regresen las columnas `clave`, `texto`, `delegacion`.
- Para "borrar" algo del sistema basta con poner `Activo = 0`: en la siguiente sincronización desaparece de las sugerencias.

## 3. Crear un usuario de SQL solo para sincronizar
```sql
CREATE LOGIN sci_sync WITH PASSWORD = 'UnaContraseñaFuerte#2026';
USE SCI_CruzRojaBC;
CREATE USER sci_sync FOR LOGIN sci_sync;
ALTER ROLE db_datareader ADD MEMBER sci_sync;
ALTER ROLE db_datawriter ADD MEMBER sci_sync;
```
(En SQL Server debe estar activada la *autenticación de SQL Server y Windows* y el protocolo TCP/IP en *SQL Server Configuration Manager*.)

## 4. Configurar el sincronizador
1. Necesitas **Node.js 18 o más nuevo** en esa computadora.
2. Copia `config.ejemplo.json` como **`config.json`** y llena:
   - `urlSistema`: la dirección de Railway.
   - `llaveApi`: una de las llaves que pusiste en la variable `API_KEYS` de Railway.
   - `sqlserver`: servidor, instancia (`SQLEXPRESS` si es Express), usuario y contraseña del paso 3.
3. En esta carpeta abre una terminal y corre:
   ```
   npm install
   npm run sincronizar
   ```
   Debe decir `↑ hospitales: …`, `↓ respaldo: …` y `✅ Listo`.
4. En el panel web → **Integraciones** verás los catálogos con su número de registros.

> `config.json` tiene contraseñas: **no lo subas a GitHub** (ya está en `.gitignore`).

## 5. Que se haga solo cada 10 minutos
1. Abre **Programador de tareas** de Windows → *Crear tarea básica*.
2. Desencadenador: *Diariamente* → luego en Propiedades → Desencadenadores → Editar → *Repetir cada 10 minutos, durante: Indefinidamente*.
3. Acción: *Iniciar un programa* → `sincronizar.bat` de esta carpeta.
4. Marca *Ejecutar tanto si el usuario inició sesión como si no*.

El historial queda en `sincronizacion.log`.

## ¿Qué pasa si mi computadora está apagada?
El sistema web **sigue funcionando normal** (no depende de tu PC). Solo no se actualizan los catálogos ni el respaldo; cuando la prendas, la siguiente sincronización baja todo lo que faltó.
