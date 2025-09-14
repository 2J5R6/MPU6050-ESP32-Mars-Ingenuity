@echo off
echo ==========================================
echo  Iniciando Mars Ingenuity Visualizer
echo ==========================================
echo.

echo Verificando servidor Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js no esta instalado
    echo Ejecute install.bat primero
    pause
    exit /b 1
)

echo.
echo 🚀 Iniciando servidor en http://localhost:3000
echo 🚁 Visualizador Mars Ingenuity con modelo .glb real
echo.
echo INSTRUCCIONES:
echo 1. Se abrira el navegador automaticamente
echo 2. Conecte su ESP32-S3 via USB
echo 3. Haga clic en "Conectar" en la interfaz web
echo 4. Seleccione el puerto COM de su ESP32
echo 5. Disfrute del modelo 3D real del Mars Ingenuity!
echo.
echo Para detener el servidor: Ctrl+C
echo.

start http://localhost:3000
npm start
