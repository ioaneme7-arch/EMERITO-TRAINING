@echo off
setlocal
cd /d "%~dp0"
set "PORT=8765"

REM Primero comprobar que hay un interprete de Python disponible.
py -3 --version >nul 2>nul
if not errorlevel 1 goto launch_py
python --version >nul 2>nul
if not errorlevel 1 goto launch_python

echo No se ha encontrado Python.
echo Se abrira index.html directamente. Algunas funciones PWA pueden no estar disponibles.
start "" "%~dp0index.html"
exit /b 0

:launch_py
start "EMERITO TRAINING - servidor local" /min cmd /k "cd /d ""%~dp0"" && py -3 -m http.server %PORT% --bind 127.0.0.1"
goto wait_server

:launch_python
start "EMERITO TRAINING - servidor local" /min cmd /k "cd /d ""%~dp0"" && python -m http.server %PORT% --bind 127.0.0.1"
goto wait_server

:wait_server
set /a tries=0
:check_server
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:%PORT%/' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>nul
if not errorlevel 1 goto open_browser
set /a tries+=1
if %tries% GEQ 15 goto server_error
timeout /t 1 /nobreak >nul
goto check_server

:open_browser
echo EMERITO TRAINING esta disponible en http://127.0.0.1:%PORT%/
start "" "http://127.0.0.1:%PORT%/"
exit /b 0

:server_error
echo No se ha podido iniciar el servidor local.
echo Comprueba la ventana minimizada "EMERITO TRAINING - servidor local".
echo Tambien puedes abrir index.html directamente desde esta carpeta.
pause
exit /b 1
