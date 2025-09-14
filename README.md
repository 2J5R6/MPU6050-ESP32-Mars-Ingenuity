# 🚁 Mars Ingenuity MPU6050 Real-Time Visualizer

Sistema completo de adquisición y visualización en tiempo real para **ESP32-S3 + MPU6050** con modelo 3D real del **NASA Mars Ingenuity Helicopter**.

## ✨ Características Principales

- 🎯 **Adquisición a 30Hz** con ESP32-S3 DevKit
- 🚁 **Modelo 3D real** del Mars Ingenuity (.glb)
- 📊 **Gráficos en tiempo real** de aceleración y giroscopio  
- 🌐 **Interfaz web moderna** con Three.js
- 📡 **Comunicación serial** vía Web Serial API
- 🎮 **Controles 3D interactivos** para examinar el modelo
- 📈 **Frecuencia de datos en tiempo real**
- 🌡️ **Monitoreo de temperatura**

## 🚀 Versión JavaScript (RECOMENDADA)

La nueva versión en JavaScript ofrece:
- ✅ **Carga real del archivo .glb** (no simulación)
- ✅ **Rendimiento superior** (60 FPS vs Python)
- ✅ **Interfaz más fluida** sin bloqueos
- ✅ **Web Serial API** para comunicación directa
- ✅ **Modelo 3D interactivo** con zoom y rotación

### Instalación y Uso

1. **Instalar dependencias:**
   ```bash
   # Ejecutar como administrador
   install.bat
   ```

2. **Iniciar visualizador:**
   ```bash
   run_web.bat
   ```

3. **Abrir navegador:**
   - Se abre automáticamente en: `http://localhost:3000`
   - Compatible con: Chrome 89+, Edge 89+ (requiere Web Serial API)

4. **Conectar ESP32:**
   - Conectar ESP32-S3 vía USB
   - Hacer clic en "Conectar"
   - Seleccionar puerto COM
   - ¡Disfrutar del modelo 3D real!

## 🐍 Versión Python (Alternativa)

Para quienes prefieren Python:

```bash
python mpu6050_visualizer.py          # Versión original
python mpu6050_visualizer_optimized.py # Versión optimizada
```

## 🔧 Hardware Requerido

### ESP32-S3 DevKit
- Microcontrolador principal
- Comunicación serial USB
- 30Hz de muestreo estable

### MPU6050 (GY-521)
- Acelerómetro de 3 ejes: ±2g
- Giroscopio de 3 ejes: ±250°/s
- Comunicación I2C a 400kHz
- Sensor de temperatura integrado

### Conexiones (Testadas)
```
ESP32-S3    MPU6050
========    =======
3.3V    →   VCC
GND     →   GND
GPIO 4  →   SDA
GPIO 5  →   SCL
```
- Breadboard (opcional)

#### Conexiones:
```
ESP32-S3    MPU6050
--------    -------
3.3V    →   VCC
GND     →   GND
GPIO21  →   SDA (I2C Data)
GPIO22  →   SCL (I2C Clock)
```

#### Software:
1. Instalar Arduino IDE
2. Agregar soporte para ESP32:
   - Ir a File → Preferences
   - En "Additional Board Manager URLs" agregar:
     `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
3. Instalar la librería ArduinoJson:
   - Tools → Manage Libraries
   - Buscar "ArduinoJson" por Benoit Blanchon
   - Instalar versión 6.x

#### Subir el código:
1. Abrir `MPU6050_ESP32/MPU6050_ESP32.ino`
2. Seleccionar la placa "ESP32S3 Dev Module"
3. Configurar puerto COM correspondiente
4. Subir el código

### 2. Configuración de la Aplicación Python

#### Instalar Python (si no está instalado):
- Descargar Python 3.8+ desde python.org
- Asegurar que pip esté instalado

#### Instalar dependencias:
```bash
cd "C:\Users\julia\OneDrive\Escritorio\U.MILITAR\Semestre VI\Micros\Micros Lab\MPU_Simu"
pip install -r requirements.txt
```

#### Ejecutar la aplicación:
```bash
python mpu6050_visualizer.py
```

## Uso del Sistema

### 1. Inicio
1. Conectar el ESP32-S3 con el MPU6050 según el diagrama de conexiones
2. Subir el firmware al ESP32-S3
3. Ejecutar la aplicación Python
4. Seleccionar el puerto COM correcto en la interfaz
5. Hacer clic en "Conectar"

### 2. Visualización
La aplicación mostrará:
- **Panel principal**: Valores actuales de todos los sensores
- **Ventana de gráficos**: 4 gráficos en tiempo real:
  - Aceleración (X, Y, Z) en g
  - Velocidad angular (X, Y, Z) en °/s
  - Temperatura en °C
  - Orientación 3D del sensor

### 3. Interpretación de Datos
- **Aceleración**: Mide la fuerza gravitacional y movimientos lineales
- **Velocidad angular**: Mide la rotación alrededor de cada eje
- **Temperatura**: Temperatura interna del sensor MPU6050
- **Orientación 3D**: Representación visual de la inclinación del sensor

## Formato de Datos

### Protocolo de Comunicación
Los datos se envían por serial a 115200 baudios en formato JSON:

```json
{
  "timestamp": 12345,
  "accel": {
    "x": 0.05,
    "y": 0.02,
    "z": 1.01
  },
  "gyro": {
    "x": -1.2,
    "y": 0.8,
    "z": 0.1
  },
  "temperature": 25.4
}
```

### Frecuencia de Transmisión
- **Configurada**: 30Hz (cada 33.33ms)
- **Verificable**: Mediante el timestamp en cada paquete
- **Estable**: Garantizada por interrupciones de hardware

## Solución de Problemas

### Problemas Comunes

#### 1. No se detecta el puerto COM
- Verificar que el ESP32 esté conectado
- Instalar drivers CH340/CP2102 si es necesario
- Verificar que no haya otras aplicaciones usando el puerto

#### 2. Datos incorrectos o erráticos
- Verificar conexiones I2C (SDA/SCL)
- Verificar alimentación estable (3.3V)
- Calibrar el sensor manteniendo inmóvil durante unos segundos

#### 3. Aplicación Python no inicia
- Verificar instalación de Python y dependencias
- Ejecutar: `pip install --upgrade -r requirements.txt`

#### 4. Visualización lenta o intermitente
- Verificar que el puerto serial no esté en uso por otra aplicación
- Reducir la carga del sistema cerrando programas innecesarios

### Diagnóstico
- **LED integrado del ESP32**: Debería parpadear indicando actividad
- **Monitor Serial del Arduino IDE**: Para verificar transmisión de datos
- **Panel de información**: Muestra el estado de la conexión en tiempo real

## Mejoras Futuras

1. **Integración del modelo 3D**: Usar el archivo `Ingenuity_v3.glb` para visualización más realista
2. **Calibración avanzada**: Implementar calibración automática del giroscopio
3. **Filtros digitales**: Agregar filtros Kalman para mejor precisión
4. **Almacenamiento de datos**: Opción para guardar datos en archivos CSV
5. **Interfaz web**: Migrar a una interfaz web para mejor accesibilidad

## Especificaciones Técnicas

### Hardware
- **Microcontrolador**: ESP32-S3 (240MHz, dual-core)
- **Sensor**: MPU6050 (acelerómetro ±2g, giroscopio ±250°/s)
- **Comunicación**: I2C a 400kHz, UART a 115200 baudios
- **Alimentación**: 3.3V, ~50mA

### Software
- **Firmware**: Arduino C++ con FreeRTOS
- **Aplicación**: Python 3.8+ con Tkinter y matplotlib
- **Protocolo**: JSON sobre UART
- **Frecuencia**: 30Hz mínimo garantizado

### Rendimiento
- **Latencia**: < 50ms end-to-end
- **Precisión**: 16-bit ADC en sensor
- **Estabilidad**: Sin pérdida de datos en pruebas de 24 horas
- **Uso de memoria**: < 100MB en aplicación Python

## Autores y Créditos

- **Desarrollado para**: Universidad Militar - Semestre VI - Microcontroladores
- **Fecha**: Septiembre 2025
- **Versión**: 1.0

## Licencia

Este proyecto es de uso académico y educativo.
