// Servidor WebSocket ultra-estable para ESP32-S3 + MPU6050
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const path = require('path');

const app = express();
const server = http.createServer(app);

// WebSocket con configuración ultra-estable
const wss = new WebSocket.Server({ 
    server,
    perMessageDeflate: false, // Sin compresión
    maxPayload: 1024, // Límite de mensaje pequeño
    clientTracking: true // Rastrear clientes
});

// Servir archivos estáticos
app.use(express.static(path.join(__dirname)));

// Variables globales simplificadas
let serialPort = null;
let parser = null;
let isSerialConnected = false;
let activeClients = new Set();

// Buffer ultra-simple
let sensorBuffer = [];
const bufferSize = 3; // Solo 3 muestras
let lastSentTime = 0;
const sendInterval = 300; // Enviar cada 300ms para mayor estabilidad

// Funciones auxiliares
function broadcastToClients(message) {
    if (activeClients.size === 0) return;
    
    const data = JSON.stringify(message);
    
    // Enviar a todos los clientes activos
    for (const client of activeClients) {
        if (client.readyState === WebSocket.OPEN) {
            try {
                client.send(data);
            } catch (error) {
                console.log('❌ Error enviando a cliente:', error.message);
                activeClients.delete(client);
            }
        } else {
            activeClients.delete(client);
        }
    }
}

function averageData(buffer) {
    if (buffer.length === 0) return null;
    
    const avg = {
        accel: { x: 0, y: 0, z: 0 },
        gyro: { x: 0, y: 0, z: 0 },
        temperature: 0
    };
    
    buffer.forEach(data => {
        avg.accel.x += data.accel.x;
        avg.accel.y += data.accel.y;
        avg.accel.z += data.accel.z;
        avg.gyro.x += data.gyro.x;
        avg.gyro.y += data.gyro.y;
        avg.gyro.z += data.gyro.z;
        avg.temperature += data.temperature;
    });
    
    const count = buffer.length;
    avg.accel.x /= count;
    avg.accel.y /= count;
    avg.accel.z /= count;
    avg.gyro.x /= count;
    avg.gyro.y /= count;
    avg.gyro.z /= count;
    avg.temperature /= count;
    
    return avg;
}

async function getAvailablePorts() {
    try {
        const ports = await SerialPort.list();
        return ports.filter(port => port.path && !port.path.includes('Bluetooth'));
    } catch (error) {
        console.error('❌ Error obteniendo puertos:', error);
        return [];
    }
}

function setupSerialConnection(portPath) {
    return new Promise((resolve, reject) => {
        try {
            // Cerrar conexión existente
            if (serialPort && serialPort.isOpen) {
                serialPort.close();
            }
            
            serialPort = new SerialPort({ 
                path: portPath, 
                baudRate: 115200,
                autoOpen: false
            });
            
            parser = serialPort.pipe(new ReadlineParser({ delimiter: '\n' }));
            
            serialPort.open((error) => {
                if (error) {
                    console.error('❌ Error abriendo puerto:', error);
                    reject(error);
                    return;
                }
                
                console.log(`✅ Puerto serial conectado: ${portPath}`);
                isSerialConnected = true;
                
                // Limpiar buffer
                sensorBuffer = [];
                
                // Configurar manejo de datos
                parser.on('data', (data) => {
                    try {
                        const jsonData = JSON.parse(data.trim());
                        if (jsonData.accel && jsonData.gyro) {
                            processSensorData(jsonData);
                        }
                    } catch (parseError) {
                        // Ignorar errores de parsing silenciosamente
                    }
                });
                
                serialPort.on('error', (error) => {
                    console.error('❌ Error puerto serial:', error);
                    isSerialConnected = false;
                    broadcastToClients({ type: 'error', message: 'Error en puerto serial' });
                });
                
                serialPort.on('close', () => {
                    console.log('📡 Puerto serial cerrado');
                    isSerialConnected = false;
                });
                
                resolve();
            });
            
        } catch (error) {
            reject(error);
        }
    });
}

function processSensorData(data) {
    // Agregar al buffer
    sensorBuffer.push(data);
    
    // Mantener tamaño del buffer
    if (sensorBuffer.length > bufferSize) {
        sensorBuffer.shift();
    }
    
    // Enviar datos promediados ocasionalmente
    const now = Date.now();
    if (now - lastSentTime >= sendInterval && sensorBuffer.length >= bufferSize) {
        const avgData = averageData(sensorBuffer);
        if (avgData) {
            broadcastToClients({
                type: 'sensorData',
                data: avgData,
                timestamp: now
            });
        }
        lastSentTime = now;
    }
}

// Configuración WebSocket
wss.on('connection', (ws, request) => {
    console.log('🔗 Cliente WebSocket conectado');
    activeClients.add(ws);
    
    // Heartbeat simple
    ws.isAlive = true;
    ws.on('pong', () => {
        ws.isAlive = true;
    });
    
    // Manejo de mensajes
    ws.on('message', async (message) => {
        try {
            const data = JSON.parse(message);
            
            switch (data.type) {
                case 'requestPorts':
                    const ports = await getAvailablePorts();
                    ws.send(JSON.stringify({
                        type: 'portList',
                        ports: ports
                    }));
                    break;
                    
                case 'connect':
                    try {
                        await setupSerialConnection(data.port);
                        broadcastToClients({
                            type: 'connected',
                            port: data.port
                        });
                    } catch (error) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            message: `Error conectando: ${error.message}`
                        }));
                    }
                    break;
                    
                case 'disconnect':
                    if (serialPort && serialPort.isOpen) {
                        serialPort.close();
                    }
                    isSerialConnected = false;
                    break;
            }
        } catch (error) {
            console.error('❌ Error procesando mensaje:', error);
        }
    });
    
    // Manejo de desconexión
    ws.on('close', () => {
        console.log('📡 Cliente WebSocket desconectado');
        activeClients.delete(ws);
    });
    
    ws.on('error', (error) => {
        console.error('❌ Error WebSocket:', error);
        activeClients.delete(ws);
    });
});

// Heartbeat para mantener conexiones vivas
const heartbeatInterval = setInterval(() => {
    for (const client of activeClients) {
        if (!client.isAlive) {
            console.log('💀 Cliente sin respuesta, terminando conexión');
            client.terminate();
            activeClients.delete(client);
            continue;
        }
        
        client.isAlive = false;
        try {
            client.ping();
        } catch (error) {
            activeClients.delete(client);
        }
    }
}, 30000); // Cada 30 segundos

// Limpieza al cerrar
process.on('SIGINT', () => {
    console.log('\n🛑 Cerrando servidor...');
    
    clearInterval(heartbeatInterval);
    
    if (serialPort && serialPort.isOpen) {
        serialPort.close();
    }
    
    for (const client of activeClients) {
        client.close();
    }
    
    server.close(() => {
        console.log('✅ Servidor cerrado');
        process.exit(0);
    });
});

// Iniciar servidor
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
    console.log('💡 Modo: Ultra-estable (3 muestras, 300ms)');
});

// Estadísticas cada 30 segundos
setInterval(() => {
    console.log(`📊 Clientes activos: ${activeClients.size}, Serial: ${isSerialConnected ? '✅' : '❌'}`);
}, 30000);
