@echo off
REM Doble clic para sincronizar a mano, o úsalo en el Programador de tareas.
cd /d "%~dp0"
node sincronizar.js >> sincronizacion.log 2>&1
