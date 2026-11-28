@echo off
rem ==========================================================================
rem  STICKERAUDIO PROMO - Render del video (Apple x Kinetic 3D Studio)
rem  Doble clic y listo: sincroniza la ultima version si hay conexion, prepara
rem  el entorno y renderiza el video a 60 fps con tu tarjeta grafica (NVENC).
rem ==========================================================================
setlocal EnableExtensions
title StickerAudio Promo - Render
for /F %%e in ('echo prompt $E^| cmd') do set "ESC=%%e"
set "C1=%ESC%[96m" & set "OK=%ESC%[92m" & set "ERR=%ESC%[91m" & set "DIM=%ESC%[90m" & set "B=%ESC%[1;97m" & set "R=%ESC%[0m"
set "BASE=%~dp0"
if "%BASE:~-1%"=="\" set "BASE=%BASE:~0,-1%"
set "LOG=%BASE%\registro.txt"
set "BRANCH=main"
set "ZIP=https://github.com/Mrtyking/StickerAudio-Video/archive/refs/heads/%BRANCH%.zip"
echo ==== %date% %time% ==== > "%LOG%"

cls
echo.
echo   %B%STICKERAUDIO%R%  %DIM%^|%R%  Stickers con Sonido, Reimaginados.
echo   %DIM%------------------------------------------------------------%R%
echo.
echo   %C1%[1/4]%R% Proyecto
echo         Verificando la ultima version...
if exist "%BASE%\descarga" rmdir /s /q "%BASE%\descarga"
if exist "%BASE%\descarga.zip" del /q "%BASE%\descarga.zip"
curl.exe -sSL --fail -o "%BASE%\descarga.zip" "%ZIP%" >>"%LOG%" 2>&1 || goto offline
mkdir "%BASE%\descarga"
tar -xf "%BASE%\descarga.zip" -C "%BASE%\descarga" >>"%LOG%" 2>&1 || goto offline
set "SRC="
for /d %%D in ("%BASE%\descarga\*") do set "SRC=%%D"
if not exist "%SRC%\proyecto\hacer_video.cmd" goto offline
robocopy "%SRC%\proyecto" "%BASE%\proyecto" /MIR /XD node_modules stems /NFL /NDL /NJH /NJS /NP >>"%LOG%" 2>&1
if errorlevel 8 goto offline
if exist "%SRC%\HACER_VIDEO_STICKERAUDIO.bat" copy /y "%SRC%\HACER_VIDEO_STICKERAUDIO.bat" "%BASE%\lanzador_nuevo.bat" >nul 2>nul
rmdir /s /q "%BASE%\descarga" & del /q "%BASE%\descarga.zip"
set /p VER=<"%BASE%\proyecto\VERSION.txt"
echo         %OK%OK%R%  Al dia %DIM%- %VER%%R%
goto run

:offline
if exist "%BASE%\proyecto\hacer_video.cmd" (
  set /p VER=<"%BASE%\proyecto\VERSION.txt"
  echo         %OK%OK%R%  Version local lista %DIM%- %VER%%R%
  goto run
)
echo         %ERR%No se encontro el proyecto.%R% Revisa tu conexion y vuelve a abrirlo.
echo         %DIM%Detalles: %LOG%%R%
echo.
pause >nul
exit /b 1

:run
call "%BASE%\proyecto\hacer_video.cmd" "%BASE%"
(
  if exist "%BASE%\lanzador_nuevo.bat" (
    fc /b "%BASE%\lanzador_nuevo.bat" "%~f0" >nul 2>nul
    if errorlevel 1 copy /y "%BASE%\lanzador_nuevo.bat" "%~f0" >nul 2>nul
    del /q "%BASE%\lanzador_nuevo.bat" >nul 2>nul
  )
  exit /b
)
