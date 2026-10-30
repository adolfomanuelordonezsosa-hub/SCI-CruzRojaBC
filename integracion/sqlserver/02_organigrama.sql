/* =====================================================================
   ORGANIGRAMA DEL SISTEMA DE COMANDO DE INCIDENTES (SCI)
   ---------------------------------------------------------------------
   Corre este script DESPUÉS de 01_crear_base.sql, en SQL Server
   Management Studio:  Archivo > Abrir > este archivo > Ejecutar (F5).
   Requiere SQL Server 2017 o más nuevo.

   Qué crea:
     SCI_Posiciones           -> cada puesto del organigrama y de quién depende
     SCI_Funciones            -> funciones, limitaciones y autoridad de cada puesto
     SCI_PosicionFormularios  -> qué formularios SCI llena / aprueba cada puesto
     Personal_Competencias    -> qué personas están capacitadas para qué puesto
     vw_sci_organigrama       -> vista que el sincronizador manda al sistema web
     vw_sci_personal          -> (se actualiza) personal con sus puestos posibles

   Se puede correr varias veces: si ya existen, NO borra tus cambios
   (solo agrega lo que falte).
   ===================================================================== */
USE SCI_CruzRojaBC;
GO

/* ------------------------------------------------------------ 1. TABLAS */
IF OBJECT_ID('dbo.SCI_Posiciones') IS NULL
CREATE TABLE dbo.SCI_Posiciones (
  Codigo            NVARCHAR(20)  NOT NULL PRIMARY KEY,      -- ej. 'CI', 'JSO', 'U-MED'
  PadreCodigo       NVARCHAR(20)  NULL REFERENCES dbo.SCI_Posiciones(Codigo), -- a quién le reporta
  Nombre            NVARCHAR(120) NOT NULL,                  -- ej. 'Jefe de la Sección de Operaciones'
  Sigla             NVARCHAR(20)  NULL,                      -- ej. 'JSO'
  Tipo              NVARCHAR(30)  NOT NULL,                  -- Mando / Staff de Comando / Sección / Rama / Unidad / Área / Táctico / Especialista
  Seccion           NVARCHAR(40)  NOT NULL,                  -- Mando / Operaciones / Planificación / Logística / Administración y Finanzas
  Nivel             TINYINT       NOT NULL,                  -- 1 = Comandante, 2 = staff y jefes de sección, 3 = ramas, 4 = unidades...
  Orden             SMALLINT      NOT NULL DEFAULT 0,        -- orden en que se dibuja de izquierda a derecha
  SiempreActiva     BIT           NOT NULL DEFAULT 0,        -- 1 = existe en todo incidente (solo el Comandante)
  PermiteMultiples  BIT           NOT NULL DEFAULT 0,        -- 1 = puede haber varias (ej. Divisiones, Grupos)
  Descripcion       NVARCHAR(500) NULL,
  Activa            BIT           NOT NULL DEFAULT 1,
  Actualizado       DATETIME2     NOT NULL DEFAULT SYSDATETIME()
);

IF OBJECT_ID('dbo.SCI_Funciones') IS NULL
CREATE TABLE dbo.SCI_Funciones (
  FuncionId       INT IDENTITY PRIMARY KEY,
  PosicionCodigo  NVARCHAR(20)  NOT NULL REFERENCES dbo.SCI_Posiciones(Codigo),
  Tipo            NVARCHAR(20)  NOT NULL,      -- 'Función' / 'Limitación' / 'Autoridad'
  Texto           NVARCHAR(500) NOT NULL,
  Orden           SMALLINT      NOT NULL DEFAULT 0,
  Activa          BIT           NOT NULL DEFAULT 1,
  CONSTRAINT UQ_SCI_Funcion UNIQUE (PosicionCodigo, Texto)
);

IF OBJECT_ID('dbo.SCI_PosicionFormularios') IS NULL
CREATE TABLE dbo.SCI_PosicionFormularios (
  PosicionCodigo  NVARCHAR(20) NOT NULL REFERENCES dbo.SCI_Posiciones(Codigo),
  Formulario      NVARCHAR(20) NOT NULL,       -- 'SCI-201'...
  Rol             NVARCHAR(20) NOT NULL,       -- 'Llena' / 'Aprueba' / 'Participa'
  PRIMARY KEY (PosicionCodigo, Formulario, Rol)
);

-- Qué personas pueden ocupar qué puesto (capacitación / experiencia).
-- Sirve para que, al armar el organigrama de un incidente, el sistema
-- sugiera primero a quienes están capacitados para ese puesto.
IF OBJECT_ID('dbo.Personal_Competencias') IS NULL
CREATE TABLE dbo.Personal_Competencias (
  PersonalId      INT          NOT NULL REFERENCES dbo.Personal(PersonalId),
  PosicionCodigo  NVARCHAR(20) NOT NULL REFERENCES dbo.SCI_Posiciones(Codigo),
  Nivel           NVARCHAR(20) NULL,           -- 'Titular' / 'Suplente' / 'En formación'
  Vigencia        DATE         NULL,           -- hasta cuándo es válida la capacitación
  PRIMARY KEY (PersonalId, PosicionCodigo)
);
GO

/* ------------------------------------------------------------ 2. PUESTOS
   (de arriba hacia abajo: primero el padre, luego sus hijos) */
DECLARE @P TABLE (Codigo NVARCHAR(20), Padre NVARCHAR(20), Nombre NVARCHAR(120), Sigla NVARCHAR(20), Tipo NVARCHAR(30),
                  Seccion NVARCHAR(40), Nivel TINYINT, Orden SMALLINT, Siempre BIT, Multiples BIT, Descripcion NVARCHAR(500));
INSERT @P VALUES
-- Nivel 1: Mando
 (N'CI',     NULL,   N'Comandante del Incidente',                    N'CI',   N'Mando', N'Mando', 1, 1, 1, 0, N'Responsable general del incidente. Es el único puesto que siempre existe; asume todas las funciones que no haya delegado.'),
-- Nivel 2: Staff de Comando
 (N'OSEG',   N'CI',  N'Oficial de Seguridad',                        N'OSEG', N'Staff de Comando', N'Mando', 2, 1, 0, 0, N'Vigila las operaciones y asesora al CI en todo lo relacionado con la seguridad del personal.'),
 (N'OIP',    N'CI',  N'Oficial de Información Pública',              N'OIP',  N'Staff de Comando', N'Mando', 2, 2, 0, 0, N'Único vocero hacia medios, público y otras instituciones.'),
 (N'OENL',   N'CI',  N'Oficial de Enlace',                           N'OENL', N'Staff de Comando', N'Mando', 2, 3, 0, 0, N'Punto de contacto del CI con representantes de otras instituciones, ONG y sector privado.'),
-- Nivel 2: Staff General (Secciones)
 (N'JSO',    N'CI',  N'Jefe de la Sección de Operaciones',           N'JSO',  N'Sección', N'Operaciones', 2, 10, 0, 0, N'Dirige todas las acciones tácticas para cumplir los objetivos del incidente. Es la primera sección que se activa.'),
 (N'JSP',    N'CI',  N'Jefe de la Sección de Planificación',         N'JSP',  N'Sección', N'Planificación', 2, 20, 0, 0, N'Recolecta y analiza información, lleva el control de recursos y la documentación, y prepara el PAI.'),
 (N'JSL',    N'CI',  N'Jefe de la Sección de Logística',             N'JSL',  N'Sección', N'Logística', 2, 30, 0, 0, N'Consigue y mantiene personal, equipo, suministros, instalaciones, comunicaciones, alimentación y transporte.'),
 (N'JSAF',   N'CI',  N'Jefe de la Sección de Administración y Finanzas', N'JSAF', N'Sección', N'Administración y Finanzas', 2, 40, 0, 0, N'Controla costos, tiempos, compras, contratos y reclamos del incidente.'),
-- Operaciones
 (N'ESP-OP', N'JSO', N'Área de Espera (AE)',                         N'AE',   N'Área',   N'Operaciones', 3, 1, 0, 0, N'Lugar donde los recursos esperan su asignación táctica.'),
 (N'RAMA',   N'JSO', N'Coordinador de Rama',                         N'CR',   N'Rama',   N'Operaciones', 3, 2, 0, 1, N'Se usa cuando hay demasiadas divisiones o grupos para que el JSO los supervise directamente.'),
 (N'DIV',    N'RAMA',N'Supervisor de División',                      N'SD',   N'Táctico', N'Operaciones', 4, 1, 0, 1, N'Responsable de un área geográfica del incidente (ej. División A, División Norte). Si no hay Ramas, reporta directo al JSO.'),
 (N'GRP',    N'RAMA',N'Supervisor de Grupo',                         N'SG',   N'Táctico', N'Operaciones', 4, 2, 0, 1, N'Responsable de una función (ej. Grupo de Rescate, Grupo de Triage, Grupo de Extinción). Si no hay Ramas, reporta directo al JSO.'),
 (N'FT',     N'DIV', N'Líder de Fuerza de Tarea',                    N'LFT',  N'Táctico', N'Operaciones', 5, 1, 0, 1, N'Combinación de recursos de distinto tipo con un líder y comunicación común.'),
 (N'EI',     N'DIV', N'Líder de Equipo de Intervención',             N'LEI',  N'Táctico', N'Operaciones', 5, 2, 0, 1, N'Recursos del mismo tipo y clase con un líder y comunicación común.'),
 (N'RS',     N'DIV', N'Líder de Recurso Simple',                     N'LRS',  N'Táctico', N'Operaciones', 5, 3, 0, 1, N'Un solo recurso (ej. una ambulancia con su tripulación).'),
 (N'ACV',    N'JSO', N'Encargado del Área de Concentración de Víctimas', N'ACV', N'Área', N'Operaciones', 3, 3, 0, 1, N'Recibe, clasifica (triage), estabiliza y registra a las víctimas antes de su traslado.'),
-- Planificación
 (N'U-REC',  N'JSP', N'Líder de la Unidad de Recursos',              N'LUR',  N'Unidad', N'Planificación', 3, 1, 0, 0, N'Registra y controla el estado de todos los recursos del incidente.'),
 (N'U-SIT',  N'JSP', N'Líder de la Unidad de Situación',             N'LUS',  N'Unidad', N'Planificación', 3, 2, 0, 0, N'Recolecta, analiza y muestra la información de la situación (mapas, reportes).'),
 (N'U-DOC',  N'JSP', N'Líder de la Unidad de Documentación',         N'LUD',  N'Unidad', N'Planificación', 3, 3, 0, 0, N'Mantiene y archiva todos los documentos y formularios del incidente.'),
 (N'U-DES',  N'JSP', N'Líder de la Unidad de Desmovilización',       N'LUDM', N'Unidad', N'Planificación', 3, 4, 0, 0, N'Prepara el plan para retirar los recursos de forma ordenada y segura.'),
 (N'ESP-TEC',N'JSP', N'Especialistas Técnicos',                      N'ET',   N'Especialista', N'Planificación', 3, 5, 0, 1, N'Expertos (médicos, estructurales, materiales peligrosos, meteorología, legales) que asesoran según se necesite.'),
-- Logística
 (N'R-SERV', N'JSL', N'Coordinador de la Rama de Servicios',         N'CRS',  N'Rama',   N'Logística', 3, 1, 0, 0, N'Agrupa comunicaciones, servicio médico al personal y alimentación.'),
 (N'U-COM',  N'R-SERV', N'Líder de la Unidad de Comunicaciones',     N'LUCO', N'Unidad', N'Logística', 4, 1, 0, 0, N'Elabora el plan de comunicaciones y distribuye y mantiene los equipos de radio.'),
 (N'U-MED',  N'R-SERV', N'Líder de la Unidad Médica',                N'LUM',  N'Unidad', N'Logística', 4, 2, 0, 0, N'Atención médica al PERSONAL que responde al incidente y plan médico.'),
 (N'U-ALI',  N'R-SERV', N'Líder de la Unidad de Alimentación',       N'LUA',  N'Unidad', N'Logística', 4, 3, 0, 0, N'Alimentación e hidratación del personal del incidente.'),
 (N'R-APOY', N'JSL', N'Coordinador de la Rama de Apoyo',             N'CRA',  N'Rama',   N'Logística', 3, 2, 0, 0, N'Agrupa suministros, instalaciones y apoyo terrestre.'),
 (N'U-SUM',  N'R-APOY', N'Líder de la Unidad de Suministros',        N'LUSU', N'Unidad', N'Logística', 4, 1, 0, 0, N'Pide, recibe, almacena y entrega personal, equipo e insumos.'),
 (N'U-INS',  N'R-APOY', N'Líder de la Unidad de Instalaciones',      N'LUI',  N'Unidad', N'Logística', 4, 2, 0, 0, N'Instala y mantiene PC, base, campamentos y áreas del incidente.'),
 (N'U-TER',  N'R-APOY', N'Líder de la Unidad de Apoyo Terrestre',    N'LUAT', N'Unidad', N'Logística', 4, 3, 0, 0, N'Transporte, combustible y mantenimiento de vehículos.'),
-- Administración y Finanzas
 (N'U-TIE',  N'JSAF', N'Líder de la Unidad de Tiempo',               N'LUT',  N'Unidad', N'Administración y Finanzas', 3, 1, 0, 0, N'Registra las horas trabajadas del personal y equipo.'),
 (N'U-PRO',  N'JSAF', N'Líder de la Unidad de Proveeduría',          N'LUP',  N'Unidad', N'Administración y Finanzas', 3, 2, 0, 0, N'Compras, contratos y arrendamientos.'),
 (N'U-CR',   N'JSAF', N'Líder de la Unidad de Compensaciones y Reclamos', N'LUCR', N'Unidad', N'Administración y Finanzas', 3, 3, 0, 0, N'Lesiones del personal y reclamos por daños.'),
 (N'U-COS',  N'JSAF', N'Líder de la Unidad de Costos',               N'LUC',  N'Unidad', N'Administración y Finanzas', 3, 4, 0, 0, N'Calcula y analiza los costos del incidente.');

-- Se insertan nivel por nivel para que cada padre exista antes que sus hijos
DECLARE @nivel TINYINT = 1;
WHILE @nivel <= 5
BEGIN
  INSERT dbo.SCI_Posiciones (Codigo, PadreCodigo, Nombre, Sigla, Tipo, Seccion, Nivel, Orden, SiempreActiva, PermiteMultiples, Descripcion)
  SELECT p.Codigo, p.Padre, p.Nombre, p.Sigla, p.Tipo, p.Seccion, p.Nivel, p.Orden, p.Siempre, p.Multiples, p.Descripcion
  FROM @P p
  WHERE p.Nivel = @nivel AND NOT EXISTS (SELECT 1 FROM dbo.SCI_Posiciones x WHERE x.Codigo = p.Codigo);
  SET @nivel += 1;
END
GO

/* ------------------------------------------------------------ 3. FUNCIONES, LIMITACIONES Y AUTORIDAD
   Puedes agregar, cambiar o desactivar (Activa = 0) las que quieras. */
DECLARE @F TABLE (Pos NVARCHAR(20), Tipo NVARCHAR(20), Texto NVARCHAR(500), Orden SMALLINT);
INSERT @F VALUES
-- Comandante
 (N'CI', N'Función',   N'Establecer los objetivos, estrategias y prioridades del incidente', 1),
 (N'CI', N'Función',   N'Garantizar la seguridad general del incidente', 2),
 (N'CI', N'Función',   N'Proporcionar información a las partes interesadas internas y externas', 3),
 (N'CI', N'Función',   N'Establecer y mantener enlace con otras instituciones', 4),
 (N'CI', N'Función',   N'Activar las secciones necesarias y asignar a sus jefes', 5),
 (N'CI', N'Función',   N'Aprobar el Plan de Acción del Incidente (PAI) y las solicitudes de recursos', 6),
 (N'CI', N'Autoridad', N'Puede establecer objetivos, asignar tareas y solicitar recursos', 7),
 (N'CI', N'Limitación',N'Realiza todas las funciones de las secciones que no se hayan activado', 8),
 (N'CI', N'Limitación',N'Si designa Subcomandante, este debe estar plenamente calificado para asumir el mando', 9),
 (N'CI', N'Limitación',N'Toda transferencia de mando debe hacerse con informe (briefing) y quedar registrada', 10),
-- Staff de Comando
 (N'OSEG', N'Función',   N'Vigilar las operaciones e identificar condiciones peligrosas', 1),
 (N'OSEG', N'Función',   N'Asesorar al CI en todo lo relacionado con la seguridad y salud del personal', 2),
 (N'OSEG', N'Función',   N'Preparar el mensaje general de seguridad', 3),
 (N'OSEG', N'Autoridad', N'Puede detener o evitar de inmediato acciones inseguras', 4),
 (N'OIP',  N'Función',   N'Ser el único vocero ante medios y público', 1),
 (N'OIP',  N'Función',   N'Preparar comunicados aprobados por el CI', 2),
 (N'OIP',  N'Limitación',N'No difunde información sin autorización del CI', 3),
 (N'OENL', N'Función',   N'Ser el punto de contacto con representantes de instituciones, ONG y sector privado', 1),
 (N'OENL', N'Función',   N'Mantener la lista de instituciones participantes y sus contactos', 2),
-- Secciones
 (N'JSO', N'Función',   N'Implementar estrategias y desarrollar tácticas para cumplir los objetivos', 1),
 (N'JSO', N'Función',   N'Dirigir todas las actividades tácticas en nombre del CI', 2),
 (N'JSO', N'Función',   N'Apoyar la elaboración del PAI para que refleje las operaciones actuales', 3),
 (N'JSO', N'Función',   N'Organizar, asignar y supervisar los recursos tácticos', 4),
 (N'JSO', N'Limitación',N'Solo existe si el CI la activa; si no, el CI hace estas funciones', 5),
 (N'JSP', N'Función',   N'Preparar y documentar el Plan de Acción del Incidente (PAI)', 1),
 (N'JSP', N'Función',   N'Gestionar la información y mantener la situación actualizada', 2),
 (N'JSP', N'Función',   N'Dar seguimiento a los recursos asignados al incidente', 3),
 (N'JSP', N'Función',   N'Mantener la documentación del incidente', 4),
 (N'JSP', N'Función',   N'Elaborar el plan de desmovilización', 5),
 (N'JSP', N'Limitación',N'Solo existe si el CI la activa; si no, el CI hace estas funciones', 6),
 (N'JSL', N'Función',   N'Pedir, obtener, mantener y controlar personal, equipo y suministros', 1),
 (N'JSL', N'Función',   N'Proporcionar planificación y recursos de comunicación', 2),
 (N'JSL', N'Función',   N'Establecer servicios de alimentación para los socorristas', 3),
 (N'JSL', N'Función',   N'Establecer y mantener las instalaciones del incidente', 4),
 (N'JSL', N'Función',   N'Proporcionar apoyo de transporte', 5),
 (N'JSL', N'Función',   N'Proporcionar servicios médicos al personal que participa en el incidente', 6),
 (N'JSL', N'Limitación',N'Solo existe si el CI la activa; si no, el CI hace estas funciones', 7),
 (N'JSAF', N'Función',   N'Negociar y dar seguimiento a contratos', 1),
 (N'JSAF', N'Función',   N'Llevar el control del tiempo del personal y equipo', 2),
 (N'JSAF', N'Función',   N'Analizar los costos del incidente', 3),
 (N'JSAF', N'Función',   N'Atender indemnizaciones por lesiones o daños a la propiedad', 4),
 (N'JSAF', N'Función',   N'Preparar la documentación para reembolsos', 5),
 (N'JSAF', N'Limitación',N'Solo existe si el CI la activa; si no, el CI hace estas funciones', 6),
-- Operaciones (niveles tácticos)
 (N'RAMA', N'Función',   N'Supervisar las divisiones y grupos a su cargo', 1),
 (N'DIV',  N'Función',   N'Ejecutar las tácticas asignadas dentro de su área geográfica', 1),
 (N'GRP',  N'Función',   N'Ejecutar una función específica en cualquier parte del incidente', 1),
 (N'ACV',  N'Función',   N'Recibir y clasificar (triage) a las víctimas', 1),
 (N'ACV',  N'Función',   N'Registrar a las víctimas en el SCI-207', 2),
 (N'ACV',  N'Función',   N'Coordinar el traslado a hospitales', 3),
-- Unidades
 (N'U-REC', N'Función', N'Registrar llegada, estado y asignación de cada recurso (SCI-211)', 1),
 (N'U-SIT', N'Función', N'Recolectar y mostrar información de la situación (mapas, croquis)', 1),
 (N'U-DOC', N'Función', N'Recibir, revisar y archivar todos los formularios del incidente', 1),
 (N'U-DES', N'Función', N'Preparar el plan de desmovilización y verificar el SCI-221', 1),
 (N'U-COM', N'Función', N'Elaborar el plan de comunicaciones (SCI-205) y asignar canales', 1),
 (N'U-MED', N'Función', N'Elaborar el plan médico (SCI-206) para la atención del personal', 1),
 (N'U-MED', N'Limitación', N'Atiende al PERSONAL del incidente; las víctimas las atiende Operaciones (ACV)', 2),
 (N'U-ALI', N'Función', N'Calcular y proveer alimentos y agua para el personal', 1),
 (N'U-SUM', N'Función', N'Pedir, recibir y entregar insumos y equipo', 1),
 (N'U-INS', N'Función', N'Instalar y mantener PC, base y áreas del incidente', 1),
 (N'U-TER', N'Función', N'Dar transporte, combustible y mantenimiento a vehículos', 1),
 (N'U-TIE', N'Función', N'Registrar las horas trabajadas de personal y equipo', 1),
 (N'U-PRO', N'Función', N'Gestionar compras, contratos y arrendamientos', 1),
 (N'U-CR',  N'Función', N'Atender lesiones del personal y reclamos por daños', 1),
 (N'U-COS', N'Función', N'Calcular y analizar los costos del incidente', 1);

-- Reglas que aplican a TODOS los puestos
INSERT @F SELECT Codigo, N'Limitación', N'Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él', 90 FROM dbo.SCI_Posiciones WHERE Codigo <> N'CI';
INSERT @F SELECT Codigo, N'Limitación', N'Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)', 91 FROM dbo.SCI_Posiciones WHERE Nivel <= 4;

INSERT dbo.SCI_Funciones (PosicionCodigo, Tipo, Texto, Orden)
SELECT f.Pos, f.Tipo, f.Texto, f.Orden FROM @F f
WHERE NOT EXISTS (SELECT 1 FROM dbo.SCI_Funciones x WHERE x.PosicionCodigo = f.Pos AND x.Texto = f.Texto);
GO

/* ------------------------------------------------------------ 4. QUÉ FORMULARIO LE TOCA A CADA PUESTO
   (sirve para que el sistema asigne solo cada formulario al responsable) */
DECLARE @R TABLE (Pos NVARCHAR(20), Form NVARCHAR(20), Rol NVARCHAR(20));
INSERT @R VALUES
 (N'CI', N'SCI-201', N'Llena'),   (N'CI', N'SCI-202', N'Aprueba'),
 (N'JSP', N'SCI-202', N'Llena'),  (N'JSP', N'SCI-221', N'Llena'),
 (N'JSO', N'SCI-204', N'Aprueba'),(N'DIV', N'SCI-204', N'Llena'), (N'GRP', N'SCI-204', N'Llena'), (N'RAMA', N'SCI-204', N'Llena'),
 (N'U-COM', N'SCI-205', N'Llena'),
 (N'U-MED', N'SCI-206', N'Llena'),
 (N'ACV', N'SCI-207', N'Llena'),  (N'U-MED', N'SCI-207', N'Participa'),
 (N'U-REC', N'SCI-211', N'Llena'),
 (N'JSO', N'SCI-221', N'Participa'), (N'JSL', N'SCI-221', N'Participa'), (N'JSAF', N'SCI-221', N'Participa');
-- Todos los puestos llevan su propio SCI-214 (bitácora)
INSERT @R SELECT Codigo, N'SCI-214', N'Llena' FROM dbo.SCI_Posiciones;

INSERT dbo.SCI_PosicionFormularios (PosicionCodigo, Formulario, Rol)
SELECT r.Pos, r.Form, r.Rol FROM @R r
WHERE NOT EXISTS (SELECT 1 FROM dbo.SCI_PosicionFormularios x WHERE x.PosicionCodigo = r.Pos AND x.Formulario = r.Form AND x.Rol = r.Rol);
GO

/* ------------------------------------------------------------ 5. VISTAS PARA EL SISTEMA WEB
   El sincronizador manda estas vistas al programa. Columnas obligatorias:
   clave, texto, delegacion. El resto viaja como información extra. */
CREATE OR ALTER VIEW dbo.vw_sci_organigrama AS
SELECT
  p.Codigo                         AS clave,
  p.Nombre                         AS texto,
  N''                              AS delegacion,
  p.PadreCodigo                    AS padre,
  p.Sigla                          AS sigla,
  p.Tipo                           AS tipo,
  p.Seccion                        AS seccion,
  p.Nivel                          AS nivel,
  p.Orden                          AS orden,
  p.SiempreActiva                  AS siempreActiva,
  p.PermiteMultiples               AS permiteMultiples,
  p.Descripcion                    AS descripcion,
  (SELECT f.Tipo AS tipo, f.Texto AS texto
     FROM dbo.SCI_Funciones f
    WHERE f.PosicionCodigo = p.Codigo AND f.Activa = 1
    ORDER BY f.Orden FOR JSON PATH) AS funciones,
  (SELECT pf.Formulario AS formulario, pf.Rol AS rol
     FROM dbo.SCI_PosicionFormularios pf
    WHERE pf.PosicionCodigo = p.Codigo
    FOR JSON PATH)                  AS formularios
FROM dbo.SCI_Posiciones p
WHERE p.Activa = 1;
GO

-- Personal con los puestos para los que está capacitado (se sobreescribe la del script 01)
CREATE OR ALTER VIEW dbo.vw_sci_personal AS
SELECT CAST(pe.PersonalId AS NVARCHAR(40)) AS clave, pe.Nombre AS texto, ISNULL(pe.Delegacion, '') AS delegacion,
       pe.Puesto AS puesto, pe.Telefono AS telefono,
       (SELECT STRING_AGG(c.PosicionCodigo, ',') FROM dbo.Personal_Competencias c
         WHERE c.PersonalId = pe.PersonalId AND (c.Vigencia IS NULL OR c.Vigencia >= CAST(GETDATE() AS DATE))) AS posiciones
FROM dbo.Personal pe
WHERE pe.Activo = 1;
GO

/* ------------------------------------------------------------ 6. CONSULTAS ÚTILES
-- Ver el organigrama como árbol (con sangría):
WITH Arbol AS (
  SELECT Codigo, PadreCodigo, Nombre, Nivel, CAST(RIGHT('000' + CAST(Orden AS VARCHAR), 3) AS VARCHAR(200)) AS Ruta
  FROM dbo.SCI_Posiciones WHERE PadreCodigo IS NULL
  UNION ALL
  SELECT h.Codigo, h.PadreCodigo, h.Nombre, h.Nivel, CAST(a.Ruta + '.' + RIGHT('000' + CAST(h.Orden AS VARCHAR), 3) AS VARCHAR(200))
  FROM dbo.SCI_Posiciones h JOIN Arbol a ON h.PadreCodigo = a.Codigo
)
SELECT REPLICATE('    ', Nivel - 1) + Nombre AS Organigrama, Codigo FROM Arbol ORDER BY Ruta;

-- Funciones y limitaciones de un puesto:
SELECT Tipo, Texto FROM dbo.SCI_Funciones WHERE PosicionCodigo = 'JSO' AND Activa = 1 ORDER BY Orden;

-- Decir que una persona está capacitada para un puesto:
INSERT dbo.Personal_Competencias (PersonalId, PosicionCodigo, Nivel) VALUES (1, 'CI', 'Titular');

-- Agregar una función nueva:
INSERT dbo.SCI_Funciones (PosicionCodigo, Tipo, Texto, Orden) VALUES ('OSEG', 'Función', 'Revisar el uso de EPP en zona caliente', 5);
*/
