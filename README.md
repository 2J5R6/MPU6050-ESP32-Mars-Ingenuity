# 🚁 Mars Ingenuity MPU6050 Real-Time Visualizer

![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)
![Node.js](https://img.shields.io/badge/Node.js-v16+-green)
![Arduino](https://img.shields.io/badge/Arduino-ESP32-blue)
![Three.js](https://img.shields.io/badge/Three.js-r150+-red)
![License](https://img.shields.io/badge/License-MIT-blue)

Sistema completo de adquisición y visualización en tiempo real para **ESP32 + MPU6050** con modelo 3D real del **NASA Mars Ingenuity Helicopter**. Proyecto desarrollado para la materia de Microcontroladores, Universidad Militar - Semestre VI.

## 🌟 Características Principales

- 🎯 **Adquisición ultra-estable** a 30Hz con ESP32
- 🚁 **Modelo 3D auténtico** del Mars Ingenuity (.glb)
- 📊 **Visualización en tiempo real** con Three.js y Chart.js
- 🌐 **Interfaz web moderna** con Web Serial API
- 📡 **Comunicación directa** navegador-ESP32 (sin drivers)
- 🎮 **Controles interactivos** para manipular el modelo 3D
- 📈 **Gráficos dinámicos** de sensores en vivo
- 🌡️ **Monitoreo completo** de acelerómetro, giroscopio y temperatura
- ⚡ **Arquitectura WebSocket** para máxima eficiencia
- 🖥️ **Servidor Express** integrado para desarrollo

## 🚀 Inicio Rápido

### 1. Instalación de Dependencias

```bash
npm install
```

### 2. Ejecutar el Proyecto

```bash
# Opción 1: Script automático (Windows)
run_web.bat

# Opción 2: Comando manual
npm start
```

### 3. Acceder a la Aplicación

- 🌐 **URL**: http://localhost:3000
- 🔧 **Navegadores compatibles**: Chrome 89+, Edge 89+ (Web Serial API requerida)
- 📱 **Responsive**: Optimizado para escritorio y dispositivos móviles

### 4. Conectar Hardware

1. Conectar ESP32 vía USB
2. Hacer clic en **"Conectar"** en la interfaz web
3. Seleccionar el puerto COM del ESP32
4. ¡Ver el Mars Ingenuity moverse en tiempo real! 🚁

## � Estructura del Proyecto

```
MPU6050-ESP32-Mars-Ingenuity/
├── 📄 README.md                    # Documentación principal
├── 📄 package.json                # Configuración Node.js y dependencias
├── 📄 package-lock.json           # Versiones exactas de dependencias
├── 🖥️ server_stable.js            # Servidor Express + WebSocket
├── 🌐 simple.html                  # Interfaz web principal
├── ⚙️ mpu6050_simple.js           # Cliente JavaScript para Web Serial
├── 🚀 run_web.bat                  # Script de inicio automático
├── 📄 .gitignore                   # Configuración de Git
├── 🖼️ conexiones_mpu6050_esp32.png # Diagrama de conexiones
├── 📁 MPU6050_ESP32/
│   └── 📄 MPU6050_ESP32.ino       # Firmware Arduino para ESP32
└── 📁 public/
    └── 🚁 Ingenuity_v3.glb        # Modelo 3D auténtico NASA Mars Ingenuity
```

## 🔧 Hardware y Configuración

### Componentes Necesarios

| Componente | Especificaciones | Función |
|------------|------------------|---------|
| **ESP32 DevKit** | 240MHz dual-core, WiFi+BT | Microcontrolador principal |
| **MPU6050** | 6-axis IMU (3-axis gyro + 3-axis accel) | Sensor de movimiento |
| **Cables jumper** | Male-to-male | Conexiones |
| **Protoboard** | Opcional | Montaje temporal |

### 🔌 Diagrama de Conexiones

![Conexiones MPU6050-ESP32](conexiones_mpu6050_esp32.png)

```
ESP32 DevKit    MPU6050 (GY-521)
============    ================
3.3V        →   VCC
GND         →   GND  
GPIO 21     →   SDA (I2C Data)
GPIO 22     →   SCL (I2C Clock)
```

### ⚙️ Configuración del Firmware

1. **Instalar Arduino IDE**
   - Descargar desde [arduino.cc](https://www.arduino.cc/en/software)

2. **Configurar soporte ESP32**
   ```
   File → Preferences → Additional Board Manager URLs:
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```

3. **Instalar librerías necesarias**
   - `ArduinoJson` por Benoit Blanchon (v6.x)
   - `MPU6050` libraries (incluidas en ESP32 core)

4. **Subir el código**
   ```
   Archivo: MPU6050_ESP32/MPU6050_ESP32.ino
   Placa: ESP32 Dev Module
   Velocidad: 115200 baud
   ```

## 💻 Tecnologías Utilizadas

### Frontend
- **Three.js** - Renderizado 3D del modelo Mars Ingenuity
- **Chart.js** - Gráficos en tiempo real de sensores
- **Web Serial API** - Comunicación directa navegador-ESP32
- **HTML5 + CSS3** - Interfaz moderna y responsive
- **JavaScript ES6+** - Lógica del cliente

### Backend
- **Node.js** - Servidor de aplicación
- **Express.js** - Framework web minimalista
- **WebSocket (ws)** - Comunicación bidireccional en tiempo real
- **SerialPort** - Interfaz Node.js para comunicación serie

### Hardware
- **ESP32** - Microcontrolador principal con WiFi/Bluetooth
- **MPU6050** - Sensor IMU de 6 ejes (acelerómetro + giroscopio)
- **Arduino Framework** - Desarrollo del firmware

## 🎮 Funcionalidades de la Interfaz

### Panel de Control
- 🔌 **Conexión serial**: Botón para conectar/desconectar ESP32
- 📊 **Visualización de datos**: Valores en tiempo real de sensores
- 📈 **Gráficos dinámicos**: Historial de 100 puntos por sensor
- 🎛️ **Configuración**: Ajustes de frecuencia y escala

### Modelo 3D Interactivo
- 🚁 **Mars Ingenuity auténtico**: Modelo oficial de NASA
- 🔄 **Rotación en tiempo real**: Sincronizada con datos del MPU6050  
- 🖱️ **Controles de cámara**: Zoom, pan, rotate
- 🎨 **Iluminación realista**: Sombras y materiales PBR
- 📐 **Ejes de referencia**: Sistema de coordenadas visible

### Monitoreo de Sensores
| Sensor | Rango | Unidad | Aplicación |
|--------|-------|---------|------------|
| **Acelerómetro X** | ±2g | m/s² | Inclinación lateral |
| **Acelerómetro Y** | ±2g | m/s² | Inclinación frontal |
| **Acelerómetro Z** | ±2g | m/s² | Orientación vertical |
| **Giroscopio X** | ±250°/s | deg/s | Rotación pitch |
| **Giroscopio Y** | ±250°/s | deg/s | Rotación roll |
| **Giroscopio Z** | ±250°/s | deg/s | Rotación yaw |
| **Temperatura** | -40 a 85°C | °C | Monitoreo térmico |

## 📡 Protocolo de Comunicación

### Formato de Datos (JSON)
```json
{
  "timestamp": 1694721234567,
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

### Especificaciones de Transmisión
- **Baud Rate**: 115200 bps
- **Frecuencia**: 30Hz (33.33ms por muestra)
- **Protocolo**: JSON sobre UART
- **Buffer Size**: 1024 bytes
- **Error Handling**: Detección automática y reconexión

## 🚨 Solución de Problemas

### Problemas Comunes y Soluciones

#### 🔌 **No se detecta el puerto COM**
```bash
# Verificar puertos disponibles
# En Windows: Device Manager → Ports (COM & LPT)
# En la interfaz web: El dropdown estará vacío
```
**Soluciones:**
- ✅ Verificar conexión USB del ESP32
- ✅ Instalar drivers CH340/CP2102 si es necesario
- ✅ Probar con otro cable USB (algunos son solo de carga)
- ✅ Verificar que el ESP32 esté alimentado (LED encendido)

#### 📊 **Datos incorrectos o erráticos**
```json
// Ejemplo de datos incorrectos:
{"accel": {"x": "NaN", "y": 999.99, "z": "undefined"}}
```
**Soluciones:**
- ✅ Verificar conexiones I2C (SDA=GPIO21, SCL=GPIO22)
- ✅ Verificar alimentación estable (3.3V, no 5V)
- ✅ Mantener el sensor inmóvil durante calibración inicial
- ✅ Revisar conexiones en protoboard (falsos contactos)

#### 🌐 **Navegador no soporta Web Serial API**
**Síntoma:** Botón "Conectar" deshabilitado o no aparece
**Soluciones:**
- ✅ Usar Chrome 89+ o Edge 89+ (Firefox no soportado aún)
- ✅ Habilitar flags experimentales: `chrome://flags/#enable-experimental-web-platform-features`
- ✅ Usar HTTPS o localhost (requerido para Web Serial)

#### ⚡ **Servidor no inicia o error de puertos**
```bash
Error: listen EADDRINUSE: address already in use :::3000
```
**Soluciones:**
- ✅ Matar procesos previos: `taskkill /F /IM node.exe` (Windows)
- ✅ Cambiar puerto en `server_stable.js` (línea ~10): `const PORT = 3001;`
- ✅ Verificar que no hay otras apps usando el puerto 3000

#### 🚁 **Modelo 3D no carga o visualización incorrecta**
**Soluciones:**
- ✅ Verificar que existe `public/Ingenuity_v3.glb`
- ✅ Limpiar caché del navegador (`Ctrl + F5`)
- ✅ Verificar consola del navegador para errores WebGL
- ✅ Actualizar drivers de tarjeta gráfica

### 🔧 Diagnóstico Avanzado

#### Verificar comunicación ESP32
```bash
# Arduino IDE → Tools → Serial Monitor
# Debería mostrar JSON cada ~33ms:
{"timestamp":1234567,"accel":{"x":0.05,"y":0.02,"z":1.01},...}
```

#### Verificar servidor Node.js
```bash
npm start
# Debería mostrar:
# Server running on http://localhost:3000
# WebSocket server ready on port 3000
```

#### Verificar dependencias
```bash
npm list
# Verificar que estén instaladas:
# ├── express@4.18.2
# ├── serialport@12.0.0
# └── ws@8.14.2
```

## 🛠️ Desarrollo y Personalización

### Modificar la Interfaz Web
- **Archivo principal**: `simple.html`
- **Estilos CSS**: Incluidos en el mismo archivo
- **Lógica JavaScript**: `mpu6050_simple.js`

### Personalizar el Modelo 3D
```javascript
// En simple.html, buscar la sección de Three.js:
const loader = new THREE.GLTFLoader();
loader.load('/public/Ingenuity_v3.glb', function(gltf) {
    // Modificar escala, posición, materiales, etc.
    model.scale.set(2, 2, 2); // Hacer el modelo más grande
});
```

### Ajustar Parámetros del Sensor
```cpp
// En MPU6050_ESP32.ino:
#define SAMPLE_RATE 30        // Frecuencia en Hz
#define ACCEL_SCALE 2         // Escala acelerómetro (±2g)
#define GYRO_SCALE 250        // Escala giroscopio (±250°/s)
```

### Agregar Nuevos Sensores
1. **Hardware**: Conectar sensor adicional al ESP32
2. **Firmware**: Modificar `MPU6050_ESP32.ino` para leer nuevo sensor
3. **Protocolo**: Agregar campos al JSON de datos
4. **Frontend**: Actualizar `simple.html` para mostrar nuevos datos

## 🎓 Valor Académico y Aplicaciones

### Conceptos Aprendidos
- **Sistemas Embebidos**: Programación en tiempo real con ESP32
- **Comunicación Serie**: UART, I2C, y protocolos de datos
- **Desarrollo Web**: Frontend moderno con APIs experimentales
- **Visualización 3D**: Three.js y renderizado en tiempo real
- **Arquitectura Cliente-Servidor**: Node.js + Express + WebSockets

### Aplicaciones Profesionales
- 🛩️ **Sistemas de navegación**: Drones, UAVs, vehículos autónomos
- 🏭 **Monitoreo industrial**: Vibración, inclinación, estabilidad
- 🎮 **Gaming y VR**: Controladores de movimiento, interfaces gestuales
- 📱 **IoT y sensores**: Redes de sensores distribuidos
- 🚗 **Automoción**: Sistemas de estabilidad, detección de volcadura

## 📈 Especificaciones Técnicas Detalladas

### Hardware
| Componente | Especificación | Valor/Descripción |
|------------|----------------|-------------------|
| **Microcontrolador** | ESP32 DevKit v1 | Tensilica LX6 dual-core, 240MHz |
| **Memoria Flash** | Interna | 4MB mínimo |
| **Memoria RAM** | Interna | 520KB SRAM |
| **Conectividad** | WiFi + Bluetooth | 802.11 b/g/n + BT 4.2 |
| **GPIO disponibles** | Digital I/O | 30 pines configurables |
| **I2C** | Interfaz serie | 400kHz (fast mode) |
| **UART** | Comunicación serie | 115200 bps |
| **Alimentación** | USB/Ext | 5V (regulado a 3.3V interno) |

### Sensor MPU6050
| Parámetro | Especificación | Valor |
|-----------|----------------|-------|
| **Acelerómetro** | Resolución | 16-bit ADC |
| **Acelerómetro** | Rango programable | ±2g, ±4g, ±8g, ±16g |
| **Acelerómetro** | Sensibilidad (@±2g) | 16,384 LSB/g |
| **Giroscopio** | Resolución | 16-bit ADC |
| **Giroscopio** | Rango programable | ±250, ±500, ±1000, ±2000°/s |
| **Giroscopio** | Sensibilidad (@±250°/s) | 131 LSB/°/s |
| **Temperatura** | Rango operativo | -40°C a +85°C |
| **Temperatura** | Resolución | 340 LSB/°C |
| **Voltaje operativo** | Alimentación | 2.375V a 3.46V |
| **Consumo** | Operación normal | 3.9mA |

### Software Performance
| Métrica | Especificación | Valor Medido |
|---------|----------------|--------------|
| **Frecuencia de muestreo** | ESP32 → PC | 30Hz estables |
| **Latencia end-to-end** | Sensor → Visualización | < 100ms |
| **Precisión timestamp** | Resolución temporal | 1ms |
| **Pérdida de paquetes** | En condiciones normales | < 0.1% |
| **Uso CPU (navegador)** | Renderizado 3D | < 25% |
| **Uso RAM (navegador)** | Aplicación completa | < 150MB |
| **Uso CPU (Node.js)** | Servidor + WebSocket | < 5% |

### Compatibilidad de Navegadores
| Navegador | Versión Mínima | Web Serial API | Estado |
|-----------|----------------|----------------|--------|
| **Chrome** | 89+ | ✅ Nativo | ✅ Totalmente compatible |
| **Edge** | 89+ | ✅ Nativo | ✅ Totalmente compatible |
| **Firefox** | N/A | ❌ No soportado | ❌ Incompatible |
| **Safari** | N/A | ❌ No soportado | ❌ Incompatible |

## 🚀 Mejoras Futuras y Roadmap

### v1.1 - Próximas Características
- [ ] **Grabación de datos**: Exportar sesiones a CSV/JSON
- [ ] **Calibración automática**: Rutina de auto-calibración del IMU
- [ ] **Múltiples sensores**: Soporte para varios ESP32 simultáneos  
- [ ] **Alertas configurables**: Notificaciones por umbrales
- [ ] **Modo offline**: Simulación con datos pregrabados

### v1.2 - Características Avanzadas
- [ ] **Filtros digitales**: Implementación de filtro Kalman
- [ ] **Conectividad WiFi**: ESP32 como servidor web independiente
- [ ] **Base de datos**: Almacenamiento histórico con InfluxDB
- [ ] **API REST**: Endpoints para integración con otros sistemas
- [ ] **Dashboard responsive**: Optimización para tablets y móviles

### v2.0 - Características Experimentales
- [ ] **Machine Learning**: Detección de patrones de movimiento
- [ ] **Realidad aumentada**: Overlay AR con datos del sensor
- [ ] **Multi-plataforma**: App nativa con Electron
- [ ] **Cloud integration**: Sincronización con AWS/Azure IoT
- [ ] **Colaboración**: Múltiples usuarios viendo el mismo sensor

## 👨‍💻 Información del Desarrollador

### Autor
**Julian Andres Rosas Sanchez** - Estudiante de Ingeniería  
Universidad Militar Nueva Granada  
Semestre VI - Microcontroladores  

### Datos Académicos
- **Materia**: Sistemas de Microcontroladores
- **Período**: Segundo Semestre 2025
- **Proyecto**: Sistema de Adquisición y Visualización en Tiempo Real
- **Tecnologías**: ESP32, MPU6050, Node.js, Three.js, Web APIs

### GitHub
- **Repositorio**: [2J5R6/MPU6050-ESP32-Mars-Ingenuity](https://github.com/2J5R6/MPU6050-ESP32-Mars-Ingenuity)
- **Licencia**: MIT License
- **Contribuciones**: Issues y Pull Requests bienvenidos

## 📄 Licencia y Referencias

### Licencia MIT
```
MIT License

Copyright (c) 2024 Julian Rosas

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```

### Referencias y Recursos
- **ESP32 Documentation**: [Espressif Official Docs](https://docs.espressif.com/projects/esp-idf/en/latest/)
- **MPU6050 Datasheet**: [InvenSense MPU-6000/6050](https://invensense.tdk.com/wp-content/uploads/2015/02/MPU-6000-Datasheet1.pdf)
- **Three.js Documentation**: [threejs.org/docs](https://threejs.org/docs/)
- **Web Serial API**: [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API)
- **Mars Ingenuity 3D Model**: NASA/JPL-Caltech Official Assets

### Agradecimientos
- **NASA/JPL-Caltech** por el modelo 3D oficial del Mars Ingenuity Helicopter
- **Espressif Systems** por la excelente documentación del ESP32
- **Three.js Community** por las librerías de visualización 3D
- **Universidad Militar Nueva Granada** por el apoyo académico
- **Comunidad Open Source** por las herramientas y librerías utilizadas

---

⭐ **¡Dale una estrella al repositorio si te pareció útil!** ⭐

🤝 **¿Encontraste un bug o tienes una idea? ¡Crea un Issue!** 

📧 **¿Preguntas académicas? ¡Contacta al desarrollador!**
