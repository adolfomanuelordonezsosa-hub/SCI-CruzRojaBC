// =====================================================================
//  ORGANIGRAMA SCI INTEGRADO (respaldo)
// ---------------------------------------------------------------------
//  Es la misma estructura que crea integracion/sqlserver/02_organigrama.sql.
//  El sistema usa la que llega de SQL Server (catálogo "organigrama"); esta
//  solo se usa mientras todavía no se ha sincronizado nada.
//  Generado a partir de 02_organigrama.sql.
// =====================================================================
module.exports = [
 {
  "codigo": "CI",
  "padre": null,
  "nombre": "Comandante del Incidente",
  "sigla": "CI",
  "tipo": "Mando",
  "seccion": "Mando",
  "nivel": 1,
  "orden": 1,
  "siempreActiva": true,
  "permiteMultiples": false,
  "descripcion": "Responsable general del incidente. Es el único puesto que siempre existe; asume todas las funciones que no haya delegado.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Establecer los objetivos, estrategias y prioridades del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Garantizar la seguridad general del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Proporcionar información a las partes interesadas internas y externas"
   },
   {
    "tipo": "Función",
    "texto": "Establecer y mantener enlace con otras instituciones"
   },
   {
    "tipo": "Función",
    "texto": "Activar las secciones necesarias y asignar a sus jefes"
   },
   {
    "tipo": "Función",
    "texto": "Aprobar el Plan de Acción del Incidente (PAI) y las solicitudes de recursos"
   },
   {
    "tipo": "Autoridad",
    "texto": "Puede establecer objetivos, asignar tareas y solicitar recursos"
   },
   {
    "tipo": "Limitación",
    "texto": "Realiza todas las funciones de las secciones que no se hayan activado"
   },
   {
    "tipo": "Limitación",
    "texto": "Si designa Subcomandante, este debe estar plenamente calificado para asumir el mando"
   },
   {
    "tipo": "Limitación",
    "texto": "Toda transferencia de mando debe hacerse con informe (briefing) y quedar registrada"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-201",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-202",
    "rol": "Aprueba"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "OSEG",
  "padre": "CI",
  "nombre": "Oficial de Seguridad",
  "sigla": "OSEG",
  "tipo": "Staff de Comando",
  "seccion": "Mando",
  "nivel": 2,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Vigila las operaciones y asesora al CI en todo lo relacionado con la seguridad del personal.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Vigilar las operaciones e identificar condiciones peligrosas"
   },
   {
    "tipo": "Función",
    "texto": "Asesorar al CI en todo lo relacionado con la seguridad y salud del personal"
   },
   {
    "tipo": "Función",
    "texto": "Preparar el mensaje general de seguridad"
   },
   {
    "tipo": "Autoridad",
    "texto": "Puede detener o evitar de inmediato acciones inseguras"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "OIP",
  "padre": "CI",
  "nombre": "Oficial de Información Pública",
  "sigla": "OIP",
  "tipo": "Staff de Comando",
  "seccion": "Mando",
  "nivel": 2,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Único vocero hacia medios, público y otras instituciones.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Ser el único vocero ante medios y público"
   },
   {
    "tipo": "Función",
    "texto": "Preparar comunicados aprobados por el CI"
   },
   {
    "tipo": "Limitación",
    "texto": "No difunde información sin autorización del CI"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "OENL",
  "padre": "CI",
  "nombre": "Oficial de Enlace",
  "sigla": "OENL",
  "tipo": "Staff de Comando",
  "seccion": "Mando",
  "nivel": 2,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Punto de contacto del CI con representantes de otras instituciones, ONG y sector privado.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Ser el punto de contacto con representantes de instituciones, ONG y sector privado"
   },
   {
    "tipo": "Función",
    "texto": "Mantener la lista de instituciones participantes y sus contactos"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "JSO",
  "padre": "CI",
  "nombre": "Jefe de la Sección de Operaciones",
  "sigla": "JSO",
  "tipo": "Sección",
  "seccion": "Operaciones",
  "nivel": 2,
  "orden": 10,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Dirige todas las acciones tácticas para cumplir los objetivos del incidente. Es la primera sección que se activa.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Implementar estrategias y desarrollar tácticas para cumplir los objetivos"
   },
   {
    "tipo": "Función",
    "texto": "Dirigir todas las actividades tácticas en nombre del CI"
   },
   {
    "tipo": "Función",
    "texto": "Apoyar la elaboración del PAI para que refleje las operaciones actuales"
   },
   {
    "tipo": "Función",
    "texto": "Organizar, asignar y supervisar los recursos tácticos"
   },
   {
    "tipo": "Limitación",
    "texto": "Solo existe si el CI la activa; si no, el CI hace estas funciones"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-204",
    "rol": "Aprueba"
   },
   {
    "formulario": "SCI-221",
    "rol": "Participa"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "JSP",
  "padre": "CI",
  "nombre": "Jefe de la Sección de Planificación",
  "sigla": "JSP",
  "tipo": "Sección",
  "seccion": "Planificación",
  "nivel": 2,
  "orden": 20,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Recolecta y analiza información, lleva el control de recursos y la documentación, y prepara el PAI.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Preparar y documentar el Plan de Acción del Incidente (PAI)"
   },
   {
    "tipo": "Función",
    "texto": "Gestionar la información y mantener la situación actualizada"
   },
   {
    "tipo": "Función",
    "texto": "Dar seguimiento a los recursos asignados al incidente"
   },
   {
    "tipo": "Función",
    "texto": "Mantener la documentación del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Elaborar el plan de desmovilización"
   },
   {
    "tipo": "Limitación",
    "texto": "Solo existe si el CI la activa; si no, el CI hace estas funciones"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-202",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-221",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "JSL",
  "padre": "CI",
  "nombre": "Jefe de la Sección de Logística",
  "sigla": "JSL",
  "tipo": "Sección",
  "seccion": "Logística",
  "nivel": 2,
  "orden": 30,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Consigue y mantiene personal, equipo, suministros, instalaciones, comunicaciones, alimentación y transporte.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Pedir, obtener, mantener y controlar personal, equipo y suministros"
   },
   {
    "tipo": "Función",
    "texto": "Proporcionar planificación y recursos de comunicación"
   },
   {
    "tipo": "Función",
    "texto": "Establecer servicios de alimentación para los socorristas"
   },
   {
    "tipo": "Función",
    "texto": "Establecer y mantener las instalaciones del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Proporcionar apoyo de transporte"
   },
   {
    "tipo": "Función",
    "texto": "Proporcionar servicios médicos al personal que participa en el incidente"
   },
   {
    "tipo": "Limitación",
    "texto": "Solo existe si el CI la activa; si no, el CI hace estas funciones"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-221",
    "rol": "Participa"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "JSAF",
  "padre": "CI",
  "nombre": "Jefe de la Sección de Administración y Finanzas",
  "sigla": "JSAF",
  "tipo": "Sección",
  "seccion": "Administración y Finanzas",
  "nivel": 2,
  "orden": 40,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Controla costos, tiempos, compras, contratos y reclamos del incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Negociar y dar seguimiento a contratos"
   },
   {
    "tipo": "Función",
    "texto": "Llevar el control del tiempo del personal y equipo"
   },
   {
    "tipo": "Función",
    "texto": "Analizar los costos del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Atender indemnizaciones por lesiones o daños a la propiedad"
   },
   {
    "tipo": "Función",
    "texto": "Preparar la documentación para reembolsos"
   },
   {
    "tipo": "Limitación",
    "texto": "Solo existe si el CI la activa; si no, el CI hace estas funciones"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-221",
    "rol": "Participa"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "ESP-OP",
  "padre": "JSO",
  "nombre": "Área de Espera (AE)",
  "sigla": "AE",
  "tipo": "Área",
  "seccion": "Operaciones",
  "nivel": 3,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Lugar donde los recursos esperan su asignación táctica.",
  "funciones": [
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "RAMA",
  "padre": "JSO",
  "nombre": "Coordinador de Rama",
  "sigla": "CR",
  "tipo": "Rama",
  "seccion": "Operaciones",
  "nivel": 3,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Se usa cuando hay demasiadas divisiones o grupos para que el JSO los supervise directamente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Supervisar las divisiones y grupos a su cargo"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-204",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "DIV",
  "padre": "RAMA",
  "nombre": "Supervisor de División",
  "sigla": "SD",
  "tipo": "Táctico",
  "seccion": "Operaciones",
  "nivel": 4,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Responsable de un área geográfica del incidente (ej. División A, División Norte). Si no hay Ramas, reporta directo al JSO.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Ejecutar las tácticas asignadas dentro de su área geográfica"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-204",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "GRP",
  "padre": "RAMA",
  "nombre": "Supervisor de Grupo",
  "sigla": "SG",
  "tipo": "Táctico",
  "seccion": "Operaciones",
  "nivel": 4,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Responsable de una función (ej. Grupo de Rescate, Grupo de Triage, Grupo de Extinción). Si no hay Ramas, reporta directo al JSO.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Ejecutar una función específica en cualquier parte del incidente"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-204",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "FT",
  "padre": "DIV",
  "nombre": "Líder de Fuerza de Tarea",
  "sigla": "LFT",
  "tipo": "Táctico",
  "seccion": "Operaciones",
  "nivel": 5,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Combinación de recursos de distinto tipo con un líder y comunicación común.",
  "funciones": [
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "EI",
  "padre": "DIV",
  "nombre": "Líder de Equipo de Intervención",
  "sigla": "LEI",
  "tipo": "Táctico",
  "seccion": "Operaciones",
  "nivel": 5,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Recursos del mismo tipo y clase con un líder y comunicación común.",
  "funciones": [
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "RS",
  "padre": "DIV",
  "nombre": "Líder de Recurso Simple",
  "sigla": "LRS",
  "tipo": "Táctico",
  "seccion": "Operaciones",
  "nivel": 5,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Un solo recurso (ej. una ambulancia con su tripulación).",
  "funciones": [
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "ACV",
  "padre": "JSO",
  "nombre": "Encargado del Área de Concentración de Víctimas",
  "sigla": "ACV",
  "tipo": "Área",
  "seccion": "Operaciones",
  "nivel": 3,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Recibe, clasifica (triage), estabiliza y registra a las víctimas antes de su traslado.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Recibir y clasificar (triage) a las víctimas"
   },
   {
    "tipo": "Función",
    "texto": "Registrar a las víctimas en el SCI-207"
   },
   {
    "tipo": "Función",
    "texto": "Coordinar el traslado a hospitales"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-207",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-REC",
  "padre": "JSP",
  "nombre": "Líder de la Unidad de Recursos",
  "sigla": "LUR",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Registra y controla el estado de todos los recursos del incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Registrar llegada, estado y asignación de cada recurso (SCI-211)"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-211",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-SIT",
  "padre": "JSP",
  "nombre": "Líder de la Unidad de Situación",
  "sigla": "LUS",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Recolecta, analiza y muestra la información de la situación (mapas, reportes).",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Recolectar y mostrar información de la situación (mapas, croquis)"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-DOC",
  "padre": "JSP",
  "nombre": "Líder de la Unidad de Documentación",
  "sigla": "LUD",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Mantiene y archiva todos los documentos y formularios del incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Recibir, revisar y archivar todos los formularios del incidente"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-DES",
  "padre": "JSP",
  "nombre": "Líder de la Unidad de Desmovilización",
  "sigla": "LUDM",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 4,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Prepara el plan para retirar los recursos de forma ordenada y segura.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Preparar el plan de desmovilización y verificar el SCI-221"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "ESP-TEC",
  "padre": "JSP",
  "nombre": "Especialistas Técnicos",
  "sigla": "ET",
  "tipo": "Especialista",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 5,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Expertos (médicos, estructurales, materiales peligrosos, meteorología, legales) que asesoran según se necesite.",
  "funciones": [
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "R-SERV",
  "padre": "JSL",
  "nombre": "Coordinador de la Rama de Servicios",
  "sigla": "CRS",
  "tipo": "Rama",
  "seccion": "Logística",
  "nivel": 3,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Agrupa comunicaciones, servicio médico al personal y alimentación.",
  "funciones": [
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-COM",
  "padre": "R-SERV",
  "nombre": "Líder de la Unidad de Comunicaciones",
  "sigla": "LUCO",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Elabora el plan de comunicaciones y distribuye y mantiene los equipos de radio.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Elaborar el plan de comunicaciones (SCI-205) y asignar canales"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-205",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-MED",
  "padre": "R-SERV",
  "nombre": "Líder de la Unidad Médica",
  "sigla": "LUM",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Atención médica al PERSONAL que responde al incidente y plan médico.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Elaborar el plan médico (SCI-206) para la atención del personal"
   },
   {
    "tipo": "Limitación",
    "texto": "Atiende al PERSONAL del incidente; las víctimas las atiende Operaciones (ACV)"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-206",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-207",
    "rol": "Participa"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-ALI",
  "padre": "R-SERV",
  "nombre": "Líder de la Unidad de Alimentación",
  "sigla": "LUA",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Alimentación e hidratación del personal del incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Calcular y proveer alimentos y agua para el personal"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "R-APOY",
  "padre": "JSL",
  "nombre": "Coordinador de la Rama de Apoyo",
  "sigla": "CRA",
  "tipo": "Rama",
  "seccion": "Logística",
  "nivel": 3,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Agrupa suministros, instalaciones y apoyo terrestre.",
  "funciones": [
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-SUM",
  "padre": "R-APOY",
  "nombre": "Líder de la Unidad de Suministros",
  "sigla": "LUSU",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Pide, recibe, almacena y entrega personal, equipo e insumos.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Pedir, recibir y entregar insumos y equipo"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-INS",
  "padre": "R-APOY",
  "nombre": "Líder de la Unidad de Instalaciones",
  "sigla": "LUI",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Instala y mantiene PC, base, campamentos y áreas del incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Instalar y mantener PC, base y áreas del incidente"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-TER",
  "padre": "R-APOY",
  "nombre": "Líder de la Unidad de Apoyo Terrestre",
  "sigla": "LUAT",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Transporte, combustible y mantenimiento de vehículos.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Dar transporte, combustible y mantenimiento a vehículos"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-TIE",
  "padre": "JSAF",
  "nombre": "Líder de la Unidad de Tiempo",
  "sigla": "LUT",
  "tipo": "Unidad",
  "seccion": "Administración y Finanzas",
  "nivel": 3,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Registra las horas trabajadas del personal y equipo.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Registrar las horas trabajadas de personal y equipo"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-PRO",
  "padre": "JSAF",
  "nombre": "Líder de la Unidad de Proveeduría",
  "sigla": "LUP",
  "tipo": "Unidad",
  "seccion": "Administración y Finanzas",
  "nivel": 3,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Compras, contratos y arrendamientos.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Gestionar compras, contratos y arrendamientos"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-CR",
  "padre": "JSAF",
  "nombre": "Líder de la Unidad de Compensaciones y Reclamos",
  "sigla": "LUCR",
  "tipo": "Unidad",
  "seccion": "Administración y Finanzas",
  "nivel": 3,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Lesiones del personal y reclamos por daños.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Atender lesiones del personal y reclamos por daños"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 },
 {
  "codigo": "U-COS",
  "padre": "JSAF",
  "nombre": "Líder de la Unidad de Costos",
  "sigla": "LUC",
  "tipo": "Unidad",
  "seccion": "Administración y Finanzas",
  "nivel": 3,
  "orden": 4,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Calcula y analiza los costos del incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Calcular y analizar los costos del incidente"
   },
   {
    "tipo": "Limitación",
    "texto": "Unidad de mando: reporta a un solo supervisor y recibe órdenes solo de él"
   },
   {
    "tipo": "Limitación",
    "texto": "Alcance de control: supervisar entre 3 y 7 personas o recursos (lo ideal es 5)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ]
 }
];
