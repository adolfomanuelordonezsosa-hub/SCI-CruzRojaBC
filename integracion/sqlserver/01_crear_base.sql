/* =====================================================================
   SISTEMA DE COMANDO DE INCIDENTES — Base de datos en SQL Server
   ---------------------------------------------------------------------
   Corre este script UNA vez en SQL Server Management Studio (SSMS):
   Archivo > Abrir > este archivo > Ejecutar (F5).

   Parte A: CATÁLOGOS  -> los llenas tú (o tu aplicación) y se mandan al
            sistema web para que salgan como sugerencias al llenar.
   Parte B: RESPALDO   -> el sistema web devuelve aquí una copia de todos
            los reportes (por si algo pasa con el servidor en internet).
   ===================================================================== */

IF DB_ID('SCI_CruzRojaBC') IS NULL CREATE DATABASE SCI_CruzRojaBC;
GO
USE SCI_CruzRojaBC;
GO

/* ------------------------------------------------------------ A. CATÁLOGOS */
IF OBJECT_ID('dbo.Delegaciones') IS NULL
CREATE TABLE dbo.Delegaciones (
  DelegacionId INT IDENTITY PRIMARY KEY,
  Nombre       NVARCHAR(80) NOT NULL UNIQUE,
  Activa       BIT NOT NULL DEFAULT 1
);

IF OBJECT_ID('dbo.Hospitales') IS NULL
CREATE TABLE dbo.Hospitales (
  HospitalId   INT IDENTITY PRIMARY KEY,
  Nombre       NVARCHAR(200) NOT NULL,
  Delegacion   NVARCHAR(80)  NULL,
  Direccion    NVARCHAR(300) NULL,
  Telefono     NVARCHAR(40)  NULL,
  Nivel        NVARCHAR(40)  NULL,      -- 1er, 2do, 3er nivel
  Servicios    NVARCHAR(400) NULL,      -- Urgencias, Trauma, Quemados...
  Activo       BIT NOT NULL DEFAULT 1,
  Actualizado  DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

IF OBJECT_ID('dbo.Unidades') IS NULL
CREATE TABLE dbo.Unidades (
  UnidadId     INT IDENTITY PRIMARY KEY,
  Economico    NVARCHAR(40)  NOT NULL,  -- número / matrícula de la unidad (ej. CR-1203)
  Tipo         NVARCHAR(80)  NULL,      -- Ambulancia TUM-B, TUM-A, Rescate, etc.
  Delegacion   NVARCHAR(80)  NULL,
  Base         NVARCHAR(120) NULL,
  Estado       NVARCHAR(40)  NULL,      -- Disponible / En servicio / Taller
  Activo       BIT NOT NULL DEFAULT 1,
  Actualizado  DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

IF OBJECT_ID('dbo.Personal') IS NULL
CREATE TABLE dbo.Personal (
  PersonalId   INT IDENTITY PRIMARY KEY,
  Nombre       NVARCHAR(200) NOT NULL,
  Puesto       NVARCHAR(120) NULL,      -- TUM, Paramédico, Coordinador...
  Delegacion   NVARCHAR(80)  NULL,
  Telefono     NVARCHAR(40)  NULL,
  Activo       BIT NOT NULL DEFAULT 1,
  Actualizado  DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

IF OBJECT_ID('dbo.CanalesRadio') IS NULL
CREATE TABLE dbo.CanalesRadio (
  CanalId      INT IDENTITY PRIMARY KEY,
  Nombre       NVARCHAR(80)  NOT NULL,  -- ej. "Canal 3 — Operaciones"
  Frecuencia   NVARCHAR(40)  NULL,
  Delegacion   NVARCHAR(80)  NULL,
  Uso          NVARCHAR(200) NULL,
  Activo       BIT NOT NULL DEFAULT 1
);
GO

/* Vistas que lee el sincronizador. Cada una DEBE tener las columnas
   clave, texto y delegacion; el resto viaja como información extra.
   Si tus tablas reales se llaman distinto, solo cambia estas vistas. */
CREATE OR ALTER VIEW dbo.vw_sci_hospitales AS
  SELECT CAST(HospitalId AS NVARCHAR(40)) AS clave, Nombre AS texto, ISNULL(Delegacion,'') AS delegacion,
         Direccion AS direccion, Telefono AS telefono, Nivel AS nivel, Servicios AS servicios
  FROM dbo.Hospitales WHERE Activo = 1;
GO
CREATE OR ALTER VIEW dbo.vw_sci_unidades AS
  SELECT CAST(UnidadId AS NVARCHAR(40)) AS clave, Economico + ISNULL(' — ' + Tipo,'') AS texto, ISNULL(Delegacion,'') AS delegacion,
         Tipo AS tipo, Base AS base, Estado AS estado
  FROM dbo.Unidades WHERE Activo = 1;
GO
CREATE OR ALTER VIEW dbo.vw_sci_personal AS
  SELECT CAST(PersonalId AS NVARCHAR(40)) AS clave, Nombre AS texto, ISNULL(Delegacion,'') AS delegacion,
         Puesto AS puesto, Telefono AS telefono
  FROM dbo.Personal WHERE Activo = 1;
GO
CREATE OR ALTER VIEW dbo.vw_sci_canales AS
  SELECT CAST(CanalId AS NVARCHAR(40)) AS clave, Nombre + ISNULL(' (' + Frecuencia + ')','') AS texto, ISNULL(Delegacion,'') AS delegacion,
         Uso AS uso
  FROM dbo.CanalesRadio WHERE Activo = 1;
GO

/* ------------------------------------------------------------ B. RESPALDO */
IF OBJECT_ID('dbo.Respaldo_Incidentes') IS NULL
CREATE TABLE dbo.Respaldo_Incidentes (
  Folio        NVARCHAR(40)  NOT NULL PRIMARY KEY,
  Nombre       NVARCHAR(200) NOT NULL,
  Tipo         NVARCHAR(100) NULL,
  Delegacion   NVARCHAR(80)  NULL,
  Lugar        NVARCHAR(300) NULL,
  Prioridad    NVARCHAR(20)  NULL,
  Estado       NVARCHAR(20)  NULL,
  Inicio       DATETIME2 NULL,
  Cierre       DATETIME2 NULL,
  CreadoPor    NVARCHAR(150) NULL,
  ActualizadoWeb DATETIME2 NULL,
  RespaldadoEn DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

IF OBJECT_ID('dbo.Respaldo_Secciones') IS NULL
CREATE TABLE dbo.Respaldo_Secciones (
  SeccionId    NVARCHAR(40)  NOT NULL PRIMARY KEY,
  Folio        NVARCHAR(40)  NOT NULL,
  Formulario   NVARCHAR(20)  NOT NULL,
  Etiqueta     NVARCHAR(120) NULL,
  Responsable  NVARCHAR(150) NULL,
  Estado       NVARCHAR(20)  NULL,
  Avance       INT NULL,
  Actualizado  DATETIME2 NULL,
  DatosJson    NVARCHAR(MAX) NULL      -- todo lo llenado; se consulta con JSON_VALUE()
);

IF OBJECT_ID('dbo.Respaldo_Victimas') IS NULL
CREATE TABLE dbo.Respaldo_Victimas (
  VictimaId    NVARCHAR(40)  NOT NULL PRIMARY KEY,
  Folio        NVARCHAR(40)  NOT NULL,
  IdExterno    NVARCHAR(80)  NULL,
  Nombre       NVARCHAR(150) NULL,
  Sexo         NVARCHAR(20)  NULL,
  Edad         NVARCHAR(20)  NULL,
  Triage       NVARCHAR(20)  NULL,
  LugarTraslado NVARCHAR(200) NULL,
  TrasladadoPor NVARCHAR(200) NULL,
  FechaHora    DATETIME2 NULL
);

IF OBJECT_ID('dbo.Sincronizacion') IS NULL
CREATE TABLE dbo.Sincronizacion (
  Clave        NVARCHAR(40) PRIMARY KEY,
  UltimaFecha  NVARCHAR(40) NULL
);
GO

/* ------------------------------------------------------------ Datos de ejemplo
   (bórralos o cámbialos por los reales) */
IF NOT EXISTS (SELECT 1 FROM dbo.Delegaciones)
INSERT dbo.Delegaciones (Nombre) VALUES
 (N'Tijuana'),(N'Mexicali'),(N'Ensenada'),(N'Tecate'),(N'Playas de Rosarito'),(N'San Quintín'),(N'San Felipe');

IF NOT EXISTS (SELECT 1 FROM dbo.Hospitales)
INSERT dbo.Hospitales (Nombre, Delegacion, Servicios) VALUES
 (N'Hospital General de Tijuana', N'Tijuana', N'Urgencias, Trauma'),
 (N'Hospital General de Mexicali', N'Mexicali', N'Urgencias'),
 (N'Hospital General de Ensenada', N'Ensenada', N'Urgencias');
GO

/* Ejemplo de consulta al respaldo: víctimas en rojo por incidente
SELECT i.Folio, i.Nombre, COUNT(*) AS Rojos
FROM dbo.Respaldo_Victimas v JOIN dbo.Respaldo_Incidentes i ON i.Folio = v.Folio
WHERE v.Triage = N'Rojo' GROUP BY i.Folio, i.Nombre;

   Leer un campo de un formulario guardado:
SELECT Folio, JSON_VALUE(DatosJson, '$.naturaleza') AS Naturaleza
FROM dbo.Respaldo_Secciones WHERE Formulario = 'SCI-201';
*/
