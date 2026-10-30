// =====================================================================
//  ORGANIGRAMA SCI INTEGRADO — conforme a la NOM-010-SSPC-2019
// ---------------------------------------------------------------------
//  Funciones del Comandante, Staff de Comando, Jefes de Sección y
//  Encargados: textuales del numeral 6 de la NOM-010-SSPC-2019.
//  Descripciones: definiciones del numeral 3. Las Unidades de cada
//  sección siguen el Manual de Campo SCI (la NOM las define en el 3.64).
//  "nivelNom" = nombre oficial del responsable según su nivel.
// =====================================================================
module.exports = [
 {
  "codigo": "CI",
  "padre": null,
  "nombre": "Comandante del Incidente",
  "sigla": "CI",
  "nivelNom": "Comandante",
  "tipo": "Mando",
  "seccion": "Mando",
  "nivel": 1,
  "orden": 1,
  "siempreActiva": true,
  "permiteMultiples": false,
  "descripcion": "Responsable de todas las actividades dentro del SCI, incluida la elaboración del plan de acción del incidente para respuesta inicial. El CI tiene la autoridad y la responsabilidad máxima en la implementación y conducción del SCI.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Asumir el mando y la autoridad conforme a los procedimientos establecidos por el administrador del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Establecer el PC"
   },
   {
    "tipo": "Función",
    "texto": "Salvaguardar la integridad física y la vida de las personas que colaboran en el SCI"
   },
   {
    "tipo": "Función",
    "texto": "Evaluar la situación del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Determinar los objetivos, prioridades y estrategias para la atención del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Establecer la estructura organizacional y evaluar su operación y efectividad"
   },
   {
    "tipo": "Función",
    "texto": "Administrar los recursos destinados para la atención del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Elaborar e implementar el PAI, el cual debe elaborarse en la etapa inicial del incidente, conforme a lo señalado en el formulario SCI-202"
   },
   {
    "tipo": "Función",
    "texto": "Coordinar las actividades del Staff de Comando y las secciones"
   },
   {
    "tipo": "Función",
    "texto": "Aprobar las solicitudes de recursos adicionales o su desmovilización"
   },
   {
    "tipo": "Función",
    "texto": "Autorizar la entrega de información a los medios de comunicación"
   },
   {
    "tipo": "Función",
    "texto": "Asegurar que los reportes post-incidente se encuentren debidamente requisitados"
   },
   {
    "tipo": "Función",
    "texto": "Concluir el informe final del incidente que contemple los formularios conforme al Anexo 2"
   },
   {
    "tipo": "Autoridad",
    "texto": "Tiene la autoridad y la responsabilidad máxima en la implementación y conducción del SCI"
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
    "formulario": "SCI-221",
    "rol": "Aprueba"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "OSEG",
  "padre": "CI",
  "nombre": "Oficial de Seguridad",
  "sigla": "OFS",
  "nivelNom": "Oficial",
  "tipo": "Staff de Comando",
  "seccion": "Mando",
  "nivel": 2,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "El Oficial de Seguridad es parte del Staff de Comando y apoya al CI en temas de gestión de la seguridad asociada al personal y los recursos de la estructura del incidente así como a los riesgos asociados al incidente, evento, operativo, emergencia o desastre y la zona de operación.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Evaluar situaciones peligrosas e inseguras asociadas con el incidente"
   },
   {
    "tipo": "Función",
    "texto": "Actuar bajo los protocolos locales teniendo en cuenta el marco legal que aplica"
   },
   {
    "tipo": "Función",
    "texto": "Desarrollar medidas de seguridad para el personal"
   },
   {
    "tipo": "Función",
    "texto": "Identificar, detener o prevenir acciones inseguras"
   },
   {
    "tipo": "Función",
    "texto": "Definir los mensajes de seguridad para el PAI"
   },
   {
    "tipo": "Función",
    "texto": "Aprobar el Plan Médico conforme al formato SCI-206"
   },
   {
    "tipo": "Función",
    "texto": "Apoyar al CI, en la Reunión de Objetivos, Estrategias y Tácticas en lo que corresponde a aspectos de seguridad"
   },
   {
    "tipo": "Función",
    "texto": "Apoyar al JSO, en la Reunión Táctica en lo que corresponde a aspectos de seguridad"
   },
   {
    "tipo": "Función",
    "texto": "Asistir a la Reunión de Planificación"
   },
   {
    "tipo": "Función",
    "texto": "Investigar los accidentes que ocurran en las áreas del incidente"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-206",
    "rol": "Aprueba"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "OIP",
  "padre": "CI",
  "nombre": "Oficial de Información Pública",
  "sigla": "OFIP",
  "nivelNom": "Oficial",
  "tipo": "Staff de Comando",
  "seccion": "Mando",
  "nivel": 2,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Miembro del Staff de Comando, responsable del flujo de información entre el incidente, evento, operativo, emergencia o desastre con el exterior del mismo.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Coordinar todas las actividades de información pública"
   },
   {
    "tipo": "Función",
    "texto": "Actuar bajo los protocolos locales y teniendo en cuenta el marco legal que aplica"
   },
   {
    "tipo": "Función",
    "texto": "Establecer un lugar para proporcionar la información, siempre que sea posible"
   },
   {
    "tipo": "Función",
    "texto": "Preparar los comunicados de prensa y presentarlos al CI para su revisión y aprobación"
   },
   {
    "tipo": "Función",
    "texto": "Coordinar y preparar el escenario para las conferencias de prensa del CI"
   },
   {
    "tipo": "Función",
    "texto": "Prepara los reportes de situación para las autoridades, según solicitud del CI"
   },
   {
    "tipo": "Función",
    "texto": "Coordinar con la Sección Logística la disposición del espacio de trabajo, personal, materiales, equipos y suministros necesarios"
   },
   {
    "tipo": "Función",
    "texto": "Preparar un resumen inicial de información después de iniciar su actividad en el incidente"
   },
   {
    "tipo": "Función",
    "texto": "Mantener la información consolidada y coherente para entregar a los actores externos al incidente y comunidad en general"
   },
   {
    "tipo": "Función",
    "texto": "Participar en las reuniones y actualizar los comunicados"
   },
   {
    "tipo": "Función",
    "texto": "Responder a las solicitudes especiales de información"
   },
   {
    "tipo": "Función",
    "texto": "Llevar y/o consolidar el registro fotográfico, si es solicitado por el CI"
   }
  ],
  "formularios": [],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "OENL",
  "padre": "CI",
  "nombre": "Oficial de Enlace",
  "sigla": "OFE",
  "nivelNom": "Oficial",
  "tipo": "Staff de Comando",
  "seccion": "Mando",
  "nivel": 2,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Miembro del Staff de Comando, responsable de articular la información de necesidades de gestión del incidente, evento, operativo, emergencia o desastre con actores externos y al interior de la estructura del SCI.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Mantener el directorio actualizado de los actores clave por institución"
   },
   {
    "tipo": "Función",
    "texto": "Actuar bajo los protocolos locales y teniendo en cuenta el marco legal que aplica"
   },
   {
    "tipo": "Función",
    "texto": "Contactar y vincular a los representantes de las instituciones que puedan aportar recursos para la atención de la situación"
   },
   {
    "tipo": "Función",
    "texto": "Proporcionar un punto de contacto para los representantes de las instituciones de ayuda y cooperación"
   },
   {
    "tipo": "Función",
    "texto": "Desarrollar acciones para resolver requerimientos de gestión del incidente, evento u operativo, que no se puedan solucionar dentro de la estructura del SCI"
   },
   {
    "tipo": "Función",
    "texto": "Monitorear las operaciones para identificar problemas actuales o potenciales entre las diversas organizaciones que se puedan solucionar"
   }
  ],
  "formularios": [],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "JSO",
  "padre": "CI",
  "nombre": "Jefe de la Sección de Operaciones",
  "sigla": "JSO",
  "nivelNom": "Jefe de Sección",
  "tipo": "Sección",
  "seccion": "Operaciones",
  "nivel": 2,
  "orden": 10,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Su responsabilidad recae en el manejo de todas las operaciones directamente aplicables a la misión principal. Activa y supervisa los recursos de la organización en concordancia con el PAI y dirige su ejecución. También dirige la preparación de los planes operativos, las solicitudes y entrega de los recursos, hace rápidos cambios al PAI según sea necesaria e informa de los mismos al CI.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Obtener un reporte del incidente por parte del CI"
   },
   {
    "tipo": "Función",
    "texto": "Actuar bajo los protocolos locales y teniendo en cuenta el marco legal que aplica"
   },
   {
    "tipo": "Función",
    "texto": "Establecer las tácticas, técnicas y supervisar las operaciones"
   },
   {
    "tipo": "Función",
    "texto": "Coordinar, preparar y encabezar la reunión táctica"
   },
   {
    "tipo": "Función",
    "texto": "Desarrollar la estructura organizacional de su sección"
   },
   {
    "tipo": "Función",
    "texto": "Ejecutar el Plan de Seguridad"
   },
   {
    "tipo": "Función",
    "texto": "En coordinación con el CI, preparar y completar el formulario SCI-201, Resumen del Incidente"
   },
   {
    "tipo": "Función",
    "texto": "Implementar la parte operacional del PAI"
   },
   {
    "tipo": "Función",
    "texto": "Conformar las fuerzas de tarea y los equipos de intervención para ser asignados"
   },
   {
    "tipo": "Función",
    "texto": "Determinar las necesidades y solicitar recursos adicionales"
   },
   {
    "tipo": "Función",
    "texto": "Completar el formulario SCI-204, Asignaciones Tácticas"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-204",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-207",
    "rol": "Supervisa"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-201",
    "rol": "Participa"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "JSP",
  "padre": "CI",
  "nombre": "Jefe de la Sección de Planificación",
  "sigla": "JSP",
  "nivelNom": "Jefe de Sección",
  "tipo": "Sección",
  "seccion": "Planificación",
  "nivel": 2,
  "orden": 20,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Dirige el proceso de recolección, análisis, consolidación y socialización de la información a través de planes de acción, así como del control de los recursos involucrados en el incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Dirigir la recopilación y documentación de todos los datos operativos generados"
   },
   {
    "tipo": "Función",
    "texto": "Actuar bajo los protocolos locales y teniendo en cuenta el marco legal que aplica"
   },
   {
    "tipo": "Función",
    "texto": "Supervisar la preparación del Plan de Acción del Incidente mediante el llenado del formulario SCI-202"
   },
   {
    "tipo": "Función",
    "texto": "Asegurar que los formularios SCI-205 y SCI-206 sean elaborados y soporten el PAI"
   },
   {
    "tipo": "Función",
    "texto": "Proporcionar información relevante al CI y al JSO en el proceso de preparación del PAI"
   },
   {
    "tipo": "Función",
    "texto": "Llevar a cabo y facilitar las reuniones de planificación"
   },
   {
    "tipo": "Función",
    "texto": "Desarrollar la estructura organizacional de su sección"
   },
   {
    "tipo": "Función",
    "texto": "Recopilar y presentar el análisis de situación del incidente cuando se requiera"
   },
   {
    "tipo": "Función",
    "texto": "Evaluar constantemente la evolución de la situación"
   },
   {
    "tipo": "Función",
    "texto": "Llevar el control de todos los recursos y determinar la necesidad de recursos especializados"
   },
   {
    "tipo": "Función",
    "texto": "Coordinar con el JSO la organización de los recursos del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Informar sobre los cambios significativos en el estado de incidente"
   },
   {
    "tipo": "Función",
    "texto": "Recomendar al CI la reasignación de personal de acuerdo con las necesidades operativas y las posiciones definidas para los periodos operacionales"
   },
   {
    "tipo": "Función",
    "texto": "Establece las necesidades de reuniones y de información para todas las áreas de la estructura organizacional con la intención de compilar y socializar la información"
   },
   {
    "tipo": "Función",
    "texto": "Establece el mecanismo para la obtención de información meteorológica con una fuente oficial para la planificación de acciones"
   },
   {
    "tipo": "Función",
    "texto": "Preparar el formulario SCI-221 Verificación de Desmovilización"
   },
   {
    "tipo": "Función",
    "texto": "Supervisar que los formularios a su cargo sean llenados y completados"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-202",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-211",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-221",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   },
   {
    "formulario": "SCI-205",
    "rol": "Supervisa"
   },
   {
    "formulario": "SCI-206",
    "rol": "Supervisa"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "JSL",
  "padre": "CI",
  "nombre": "Jefe de la Sección de Logística",
  "sigla": "JSL",
  "nivelNom": "Jefe de Sección",
  "tipo": "Sección",
  "seccion": "Logística",
  "nivel": 2,
  "orden": 30,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Tiene habilidades en administración de recursos, su aporte a las diferentes posiciones de la estructura organizacional son fundamentales para que existan flujos de información adecuados y se mantenga al personal concentrado en sus tareas pues las necesidades básicas tanto de la operación como de los individuos durante la respuesta estarían cubiertas.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Coordinar la provisión de todos los servicios de transporte, comunicaciones, suministros, equipo, mantenimiento y abastecimiento de combustible, para el desarrollo o soporte de la situación"
   },
   {
    "tipo": "Función",
    "texto": "Garantizar la provisión de alimentos y servicios médicos para el personal que trabaja en el SCI"
   },
   {
    "tipo": "Función",
    "texto": "Supervisar que se cumplan las normas de higiene y nutrición para todo el personal"
   },
   {
    "tipo": "Función",
    "texto": "Dimensionar necesidades de recursos y requerimientos de soporte para toda la operación del SCI hasta la desmovilización"
   },
   {
    "tipo": "Función",
    "texto": "Desarrollar la estructura organizacional de su sección"
   },
   {
    "tipo": "Función",
    "texto": "Solicitar recursos adicionales según sea necesario"
   },
   {
    "tipo": "Función",
    "texto": "Supervisar el desarrollo de la atención en comunicaciones, unidades médicas y planes de tráfico, según sea necesario"
   },
   {
    "tipo": "Función",
    "texto": "Revisar y hacer observaciones al Plan de Comunicaciones formulario SCI-205 y al Plan Médico formulario SCI-206"
   },
   {
    "tipo": "Función",
    "texto": "Revisar el Plan de Desmovilización y ver requerimientos"
   },
   {
    "tipo": "Función",
    "texto": "Supervisar la desmovilización de la Sección de Logística y recursos asociados, así como asegurar que todos los recursos de su sección están inventariados y relevados de uso antes de partir"
   },
   {
    "tipo": "Función",
    "texto": "Supervisar que todos los formularios e informes a cargo del personal de su sección sean debidamente llenados y entregados a la Unidad de Documentación antes de desmovilizarse"
   },
   {
    "tipo": "Función",
    "texto": "Participar en el cierre de la operación"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-205",
    "rol": "Revisa"
   },
   {
    "formulario": "SCI-206",
    "rol": "Revisa"
   },
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "JSAF",
  "padre": "CI",
  "nombre": "Jefe de la Sección de Administración y Finanzas",
  "sigla": "JSAF",
  "nivelNom": "Jefe de Sección",
  "tipo": "Sección",
  "seccion": "Administración y Finanzas",
  "nivel": 2,
  "orden": 40,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Es responsable de los aspectos administrativos, financieros, así como de documentar y comprobar todos los costos generados durante un incidente, evento, operativo, emergencia o desastre.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Obtener información breve del CI"
   },
   {
    "tipo": "Función",
    "texto": "Participar en las reuniones de planificación para obtener información y requerimientos"
   },
   {
    "tipo": "Función",
    "texto": "Coordinar la gestión de recursos"
   },
   {
    "tipo": "Función",
    "texto": "Desarrollar la estructura organizacional de su sección"
   },
   {
    "tipo": "Función",
    "texto": "Desarrollar un plan para la administración de las finanzas durante la operación, que incluya el registro de los gastos generados"
   },
   {
    "tipo": "Función",
    "texto": "Informar al personal el plan de trabajo, las asignaciones y monitorear el desempeño del cumplimiento de los objetivos"
   },
   {
    "tipo": "Función",
    "texto": "Informar al CI cuando la sección este en completa operatividad"
   },
   {
    "tipo": "Función",
    "texto": "Llevar el control y monitoreo de los servicios contratados"
   },
   {
    "tipo": "Función",
    "texto": "Reunirse y mantener contacto con los representantes de las instituciones de apoyo en lo que respecta a asuntos financieros"
   },
   {
    "tipo": "Función",
    "texto": "Asegurar que toda la documentación de gastos del incidente estén debidamente completados"
   },
   {
    "tipo": "Función",
    "texto": "Participar en toda la planificación de desmovilización"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-214",
    "rol": "Llena"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "ESP-OP",
  "padre": "JSO",
  "nombre": "Encargado del Área de Espera",
  "sigla": "EAE",
  "nivelNom": "Encargado",
  "tipo": "Instalación",
  "seccion": "Operaciones",
  "nivel": 3,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Su responsabilidad recae en el manejo de los recursos que se encuentran en el área en espera de una asignación o desmovilización y tendrá que llevar todos los registros de estas actividades para informar al CI o al JSO.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Obtener un reporte del incidente del JSO"
   },
   {
    "tipo": "Función",
    "texto": "Actuar bajo los protocolos locales teniendo en cuenta el marco legal que aplica"
   },
   {
    "tipo": "Función",
    "texto": "Establecer y definir un diagrama del área de espera"
   },
   {
    "tipo": "Función",
    "texto": "Definir el sitio para el registrador"
   },
   {
    "tipo": "Función",
    "texto": "Marcar áreas para la identificación y control de tráfico"
   },
   {
    "tipo": "Función",
    "texto": "Solicitar los servicios de mantenimiento"
   },
   {
    "tipo": "Función",
    "texto": "Determinar las necesidades y requerimientos de alimentación, equipo, sanidad y seguridad e informarlo al JSO"
   },
   {
    "tipo": "Función",
    "texto": "Responder a los requerimientos de asignación de recursos"
   },
   {
    "tipo": "Función",
    "texto": "Preparar y completar el formulario SCI-211"
   },
   {
    "tipo": "Función",
    "texto": "Mantener informado al JSO sobre los recursos disponibles en el área de espera"
   },
   {
    "tipo": "Función",
    "texto": "Preparar y entregar recibos por el equipo de comunicaciones y otras provisiones que distribuya y reciba el área de espera"
   },
   {
    "tipo": "Función",
    "texto": "Informar acerca de los cambios en el estado de los recursos"
   },
   {
    "tipo": "Función",
    "texto": "Mantener el área de espera en condiciones de orden"
   },
   {
    "tipo": "Función",
    "texto": "Desmovilizar el área de espera de acuerdo al plan de desmovilización del incidente y asegurar que todo el personal ha sido desmovilizado y que todos sus recursos están inventariados y relevados de uso antes de partir"
   },
   {
    "tipo": "Función",
    "texto": "Mantener el registro de actividades en el formato SCI-214"
   },
   {
    "tipo": "Función",
    "texto": "Informar a la Unidad de Desmovilización su salida del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Requisitar los formularios que le corresponden"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-211",
    "rol": "Participa"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "ACV",
  "padre": "JSO",
  "nombre": "Encargado del Área de Concentración de Víctimas",
  "sigla": "EACV",
  "nivelNom": "Encargado",
  "tipo": "Instalación",
  "seccion": "Operaciones",
  "nivel": 3,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Su responsabilidad recae en el manejo de las víctimas desde su registro, clasificación, atención y traslado, y tendrá que llevar todos los registros de estas actividades para informar al CI o al JSO.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Obtener un reporte del incidente del JSO"
   },
   {
    "tipo": "Función",
    "texto": "Actuar bajo los protocolos locales y teniendo en cuenta el marco legal que aplica"
   },
   {
    "tipo": "Función",
    "texto": "Establecer una estructura organizativa del ACV, si la requiere"
   },
   {
    "tipo": "Función",
    "texto": "Llevar un registro de las personas atendidas y/o trasladadas a los centros hospitalarios, preparar y completar el formulario SCI-207"
   },
   {
    "tipo": "Función",
    "texto": "Clasificar a las víctimas, así como coordinar el traslado de pacientes con los centros hospitalarios"
   },
   {
    "tipo": "Función",
    "texto": "Determinar las necesidades de pacientes y recursos requeridos e informar al JSO o al CI"
   },
   {
    "tipo": "Función",
    "texto": "Coordinar con el OFE o con las autoridades pertinentes para tal fin, en el caso de establecerse una morgue"
   },
   {
    "tipo": "Función",
    "texto": "Mantener el ACV en forma ordenada y definir las rutas de ingreso y egreso de vehículos"
   },
   {
    "tipo": "Función",
    "texto": "Mantener el registro de actividades mediante el llenado del formulario SCI- 214"
   },
   {
    "tipo": "Función",
    "texto": "Asegurar que todo el personal sea desmovilizado cuando lo indique el plan de desmovilización y que todos sus recursos estén inventariados y relevados de uso antes de partir"
   },
   {
    "tipo": "Función",
    "texto": "Informar a la unidad de desmovilización su salida del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Requisitar los formularios que le corresponden"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-207",
    "rol": "Llena"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "RAMA",
  "padre": "JSO",
  "nombre": "Coordinador de Rama",
  "sigla": "CR",
  "nivelNom": "Coordinador",
  "tipo": "Rama",
  "seccion": "Operaciones",
  "nivel": 3,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Nivel de la estructura con responsabilidad funcional o geográfica asignada por el CI, bajo la dependencia de un Jefe de Sección, se establece cuando el número de Divisiones o Grupos exceden el alcance de control o se prevé que lo exceda, en cuyo caso el responsable será un Coordinador. Se establecen ramas funcionales y ramas geográficas, cuando se establecen se ubican inmediatamente subordinadas al Jefe de Sección. Las ramas pueden tener divisiones o grupos, o incluir ambas. Si se requiere trabajar con equipo aéreo, la rama aérea se debe establecer desde el inicio.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Coordinar las divisiones y grupos a su cargo cuando exceden el alcance de control del Jefe de Sección"
   },
   {
    "tipo": "Función",
    "texto": "Reportar al Jefe de la Sección de Operaciones"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-204",
    "rol": "Participa"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "DIV",
  "padre": "RAMA",
  "nombre": "Supervisor de División",
  "sigla": "SD",
  "nivelNom": "Supervisor",
  "tipo": "División",
  "seccion": "Operaciones",
  "nivel": 4,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Nivel de la estructura que tiene la responsabilidad de funciones dentro de un área geográfica definida. Es un nivel organizativo que se encuentra entre recursos simples, fuerzas de tarea, equipos de intervención y el nivel de rama. El responsable es el Supervisor de División.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Ejecutar las asignaciones tácticas dentro de su área geográfica"
   },
   {
    "tipo": "Función",
    "texto": "Supervisar las fuerzas de tarea, equipos de intervención y recursos simples a su cargo"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-204",
    "rol": "Participa"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "GRP",
  "padre": "RAMA",
  "nombre": "Supervisor de Grupo",
  "sigla": "SG",
  "nivelNom": "Supervisor",
  "tipo": "Grupo",
  "seccion": "Operaciones",
  "nivel": 4,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Nivel de la estructura que tiene la responsabilidad de una asignación funcional específica. En un incidente, evento, operativo, emergencia o desastre, la Sección de Operaciones puede llegar a ser tan grande, que requiere utilizar el principio de organización modular para no perder el alcance del control donde los recursos requieren ser organizados para desempeñar tareas funcionales. Al responsable se le denomina Supervisor.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Ejecutar la asignación funcional específica que se le asigne"
   },
   {
    "tipo": "Función",
    "texto": "Supervisar los recursos organizados para su tarea"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-204",
    "rol": "Participa"
   }
  ],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "FT",
  "padre": "DIV",
  "nombre": "Líder de Fuerza de Tarea",
  "sigla": "LFT",
  "nivelNom": "Líder",
  "tipo": "Recurso",
  "seccion": "Operaciones",
  "nivel": 5,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Cualquier combinación y número de recursos simples (dentro del alcance de control), de diferente clase y/o tipo que se constituyen para una necesidad operativa particular.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Dirigir la fuerza de tarea en la asignación táctica recibida"
   },
   {
    "tipo": "Función",
    "texto": "Mantener comunicación con su Supervisor"
   }
  ],
  "formularios": [],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "EI",
  "padre": "DIV",
  "nombre": "Líder de Equipo de Intervención",
  "sigla": "LEI",
  "nivelNom": "Líder",
  "tipo": "Recurso",
  "seccion": "Operaciones",
  "nivel": 5,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Conjunto de recursos simples de una misma clase (función) y tipo (capacidad) dentro del alcance de control, con un solo Líder, comunicaciones y operando en un mismo lugar.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Dirigir el equipo de intervención en la asignación táctica recibida"
   },
   {
    "tipo": "Función",
    "texto": "Mantener comunicación con su Supervisor"
   }
  ],
  "formularios": [],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "RS",
  "padre": "DIV",
  "nombre": "Líder de Recurso Simple",
  "sigla": "LRS",
  "nivelNom": "Líder",
  "tipo": "Recurso",
  "seccion": "Operaciones",
  "nivel": 5,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Es el personal y su complemento de equipo que pueden ser asignados para una acción táctica en incidentes. El responsable es un Líder.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Ejecutar la acción táctica asignada"
   },
   {
    "tipo": "Función",
    "texto": "Informar el estado del recurso: asignado, disponible o no disponible"
   }
  ],
  "formularios": [],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "U-REC",
  "padre": "JSP",
  "nombre": "Unidad de Recursos",
  "sigla": "LUR",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Llevar el registro y control de todos los recursos del incidente (SCI-211)"
   },
   {
    "tipo": "Función",
    "texto": "Mantener actualizado el estado de los recursos"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-211",
    "rol": "Llena"
   }
  ],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-SIT",
  "padre": "JSP",
  "nombre": "Unidad de Situación",
  "sigla": "LUS",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Recopilar y analizar la información de la situación del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Mantener mapas y reportes de situación"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-DOC",
  "padre": "JSP",
  "nombre": "Unidad de Documentación",
  "sigla": "LUD",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Recibir, revisar y archivar los formularios e informes del incidente"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-DES",
  "padre": "JSP",
  "nombre": "Unidad de Desmovilización",
  "sigla": "LUDM",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 4,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Elaborar el plan de desmovilización"
   },
   {
    "tipo": "Función",
    "texto": "Registrar la salida de los recursos del incidente (SCI-221)"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-221",
    "rol": "Participa"
   }
  ],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "ESP-TEC",
  "padre": "JSP",
  "nombre": "Especialistas Técnicos",
  "sigla": "ET",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Planificación",
  "nivel": 3,
  "orden": 5,
  "siempreActiva": false,
  "permiteMultiples": true,
  "descripcion": "Personal con conocimiento especializado que asesora a la Sección de Planificación según las necesidades del incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Asesorar en su especialidad para la elaboración del PAI"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "EB",
  "padre": "JSL",
  "nombre": "Encargado de la Base",
  "sigla": "EB",
  "nivelNom": "Encargado",
  "tipo": "Instalación",
  "seccion": "Logística",
  "nivel": 3,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "La Base es el lugar donde se coordinan y administran las funciones logísticas primarias (hidratación, alimentación, suministro de materiales y equipos, servicios sanitarios, área de descanso). Sólo hay una Base por incidente.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Coordinar y administrar las funciones logísticas primarias del incidente"
   },
   {
    "tipo": "Función",
    "texto": "Reportar al Jefe de la Sección de Logística (si no está activada, directamente al Mando)"
   }
  ],
  "formularios": [],
  "fuente": "NOM-010-SSPC-2019"
 },
 {
  "codigo": "R-SERV",
  "padre": "JSL",
  "nombre": "Rama de Servicios",
  "sigla": "CRS",
  "nivelNom": "Coordinador",
  "tipo": "Rama",
  "seccion": "Logística",
  "nivel": 3,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la estructura con responsabilidad funcional o geográfica asignada por el CI, bajo la dependencia de un Jefe de Sección, se establece cuando el número de Divisiones o Grupos exceden el alcance de control o se prevé que lo exceda, en cuyo caso el responsable será un Coordinador. Se establecen ramas funcionales y ramas geográficas, cuando se establecen se ubican inmediatamente subordinadas al Jefe de Sección. Las ramas pueden tener divisiones o grupos, o incluir ambas. Si se requiere trabajar con equipo aéreo, la rama aérea se debe establecer desde el inicio.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Coordinar las unidades de comunicaciones, médica y alimentación"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-COM",
  "padre": "R-SERV",
  "nombre": "Unidad de Comunicaciones",
  "sigla": "LUCO",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Elaborar el Plan de Comunicaciones (SCI-205)"
   },
   {
    "tipo": "Función",
    "texto": "Distribuir y mantener los equipos de comunicación"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-205",
    "rol": "Llena"
   }
  ],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-MED",
  "padre": "R-SERV",
  "nombre": "Unidad Médica",
  "sigla": "LUM",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Elaborar el Plan Médico (SCI-206)"
   },
   {
    "tipo": "Función",
    "texto": "Brindar atención médica al personal que trabaja en el SCI"
   }
  ],
  "formularios": [
   {
    "formulario": "SCI-206",
    "rol": "Llena"
   }
  ],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-ALI",
  "padre": "R-SERV",
  "nombre": "Unidad de Alimentación",
  "sigla": "LUA",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Proveer alimentación e hidratación al personal del incidente"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "R-APOY",
  "padre": "JSL",
  "nombre": "Rama de Apoyo",
  "sigla": "CRA",
  "nivelNom": "Coordinador",
  "tipo": "Rama",
  "seccion": "Logística",
  "nivel": 3,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la estructura con responsabilidad funcional o geográfica asignada por el CI, bajo la dependencia de un Jefe de Sección, se establece cuando el número de Divisiones o Grupos exceden el alcance de control o se prevé que lo exceda, en cuyo caso el responsable será un Coordinador. Se establecen ramas funcionales y ramas geográficas, cuando se establecen se ubican inmediatamente subordinadas al Jefe de Sección. Las ramas pueden tener divisiones o grupos, o incluir ambas. Si se requiere trabajar con equipo aéreo, la rama aérea se debe establecer desde el inicio.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Coordinar las unidades de suministros, instalaciones y apoyo terrestre"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-SUM",
  "padre": "R-APOY",
  "nombre": "Unidad de Suministros",
  "sigla": "LUSU",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Solicitar, recibir, almacenar y distribuir suministros y equipo"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-INS",
  "padre": "R-APOY",
  "nombre": "Unidad de Instalaciones",
  "sigla": "LUI",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Instalar y mantener las instalaciones del incidente"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-TER",
  "padre": "R-APOY",
  "nombre": "Unidad de Apoyo Terrestre",
  "sigla": "LUAT",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Logística",
  "nivel": 4,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Proveer transporte, combustible y mantenimiento de vehículos"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-TIE",
  "padre": "JSAF",
  "nombre": "Unidad de Tiempo",
  "sigla": "LUT",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Administración y Finanzas",
  "nivel": 3,
  "orden": 1,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Registrar las horas trabajadas del personal y equipo"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-PRO",
  "padre": "JSAF",
  "nombre": "Unidad de Proveeduría",
  "sigla": "LUP",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Administración y Finanzas",
  "nivel": 3,
  "orden": 2,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Gestionar compras, contratos y arrendamientos"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-CR",
  "padre": "JSAF",
  "nombre": "Unidad de Compensaciones y Reclamos",
  "sigla": "LUCR",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Administración y Finanzas",
  "nivel": 3,
  "orden": 3,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Atender lesiones del personal y reclamos por daños"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 },
 {
  "codigo": "U-COS",
  "padre": "JSAF",
  "nombre": "Unidad de Costos",
  "sigla": "LUC",
  "nivelNom": "Líder",
  "tipo": "Unidad",
  "seccion": "Administración y Finanzas",
  "nivel": 3,
  "orden": 4,
  "siempreActiva": false,
  "permiteMultiples": false,
  "descripcion": "Nivel de la organización con responsabilidad funcional sobre las actividades de planificación, logística o administración y finanzas; a los responsables se les denomina Líderes.",
  "funciones": [
   {
    "tipo": "Función",
    "texto": "Registrar y analizar los costos del incidente"
   }
  ],
  "formularios": [],
  "fuente": "Manual de Campo SCI"
 }
];
