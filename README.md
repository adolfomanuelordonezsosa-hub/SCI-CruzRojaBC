# Sistema de Comando de Incidentes (SCI) — Cruz Roja Mexicana, Baja California

Plataforma web para llenar el **formato SCI (NOM-010 / Socorros)** entre muchas personas al mismo tiempo, en varios incidentes a la vez y en todas las delegaciones del estado.

## Cómo funciona
1. Un **administrador o subadministrador** inicia sesión y presiona **Crear reporte**.
2. Llena los datos generales y elige qué formularios se usarán (SCI-201, 202, 204, 205, 206, 207, 211, 214, 221) y quién es responsable de cada uno.
3. El sistema genera **un QR / enlace por sección**. Se manda por WhatsApp o se muestra en pantalla para escanear.
4. Cada responsable abre su QR en el celular (**sin usuario ni contraseña**) y llena **solo su parte**. Se guarda solo cada pocos segundos; si se va la señal, queda guardado en el teléfono y se sube al volver.
5. Los paramédicos registran víctimas en su **app de triage** → llegan por la API y aparecen solas en el **SCI-207**.
6. La administración ve en **Reportes activos** el avance de cada sección en tiempo real, cierra el reporte y descarga el **Word completo**. Todo queda en el **Histórico**.

## Roles
| | Administrador | Subadministrador |
|---|---|---|
| Ve reportes | Todo el estado | Solo su delegación |
| Crear reporte, asignar responsables, QR, cerrar, descargar Word | Sí | Sí |
| Reabrir reportes, quitar secciones, borrar reportes | Sí | No |
| Usuarios e integraciones | Sí | No |

## Estructura
```
config/formularios.js   ← AQUÍ se definen los formularios SCI (agregar campos = editar este archivo)
models/                 ← Usuario, Sesion, Incidente, Catalogo
routes/auth.js          ← inicio de sesión
routes/admin.js         ← panel (reportes, secciones, QR, Word, usuarios)
routes/llenar.js        ← rutas públicas del QR (solo abren SU sección)
routes/apiExterna.js    ← API para app de triage y SQL Server (con llave)
utils/wordSci.js        ← genera el Word oficial
public/                 ← pantallas (login, panel, llenar)
public/img/fondos/      ← pon aquí fotos para el fondo del inicio de sesión (JPG/PNG)
integracion/sqlserver/  ← script SQL + sincronizador (ver su LEEME.md)
API_TRIAGE.md           ← documentación para la app de triage
```

## Capacidad (100+ personas a la vez)
- Cada sección se guarda **por separado** (solo se actualiza su parte del documento), así que 100 personas llenando a la vez no se pisan.
- Si dos celulares abren **el mismo** QR, el sistema detecta el choque y recarga la versión más reciente en lugar de borrar lo del otro.
- Node.js + MongoDB Atlas aguantan sin problema ese volumen; los guardados son pequeños (texto) y las fotos se reducen en el celular antes de subirse.
- Sesiones guardadas en la base: si Railway reinicia el servidor, nadie pierde su sesión.

## Publicar en Railway (igual que el PVC, pero proyecto NUEVO)
1. **GitHub:** crea un repositorio nuevo (ej. `SCI-CruzRojaBC`) y sube esta carpeta:
   ```
   git init
   git add .
   git commit -m "Sistema de Comando de Incidentes - base"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/SCI-CruzRojaBC.git
   git push -u origin main
   ```
2. **Railway:** *New Project → Deploy from GitHub repo* → elige el repositorio.
3. **Variables** (pestaña Variables del servicio) — luego clic en **Deploy** para aplicarlas:
   | Variable | Valor |
   |---|---|
   | `MONGODB_URI` | tu cadena de Atlas pero con la base **`/sciCruzRojaBC?`** (base nueva, separada del PVC) |
   | `APP_URL` | la dirección que te da Railway (paso 5) |
   | `ADMIN_USUARIO` / `ADMIN_PASSWORD` / `ADMIN_NOMBRE` | primer administrador |
   | `API_KEYS` | llaves largas separadas por coma: una para la app de triage, otra para SQL Server |
   | `TZ` | `America/Tijuana` |
4. **Volume** (para que fotos y croquis NO se borren al actualizar): clic derecho en el servicio → *Attach Volume* → ruta **`/app/uploads`**.
5. **Settings → Networking → Generate Domain** (puerto 8080). Copia la dirección a `APP_URL` y vuelve a dar Deploy.
6. Pestaña de consola del servicio: `npm run seed` → crea el administrador.
7. Entra a la dirección, inicia sesión y cambia la contraseña desde **Usuarios**.

## Correr en tu computadora (pruebas)
```
npm install
copy .env.example .env      (y edítalo)
npm run seed
npm start                   → http://localhost:3000
```

## Agregar o cambiar campos de un formulario
Edita `config/formularios.js`. Cada campo tiene `id`, `etiqueta` y `tipo` (`texto`, `area`, `numero`, `fechahora`, `seleccion`, `casillas`, `tabla`, `imagen`, `firma`). La pantalla del celular, la barra de avance y el Word se ajustan solos. **No cambies el `id` de un campo que ya tiene datos** (se dejarían de ver); mejor agrega uno nuevo.
