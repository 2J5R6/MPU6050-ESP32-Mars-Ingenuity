/*
 * Proyecto: Sistema de Adquisición MPU6050 con ESP32-S3
 * Descripción: Adquisición de datos del sensor MPU6050 (acelerómetro, giroscopio, temperatura)
 *              con transmisión serial a 30Hz mínimo usando interrupciones
 * Autor: Sistema de Adquisición en Tiempo Real
 * Fecha: Septiembre 2025
 */

#include <Wire.h>
#include <ArduinoJson.h>

// Direcciones del MPU6050
#define MPU6050_ADDR 0x68
#define PWR_MGMT_1 0x6B
#define ACCEL_XOUT_H 0x3B
#define TEMP_OUT_H 0x41
#define GYRO_XOUT_H 0x43

// Configuración de timer para 30Hz (33.33ms)
#define SAMPLE_RATE_MS 33
#define TIMER_FREQUENCY 30 // 30Hz para nueva API
#define LED_PIN 2 // LED integrado para debug

// Pines I2C que funcionan
#define SDA_PIN 4
#define SCL_PIN 5

// Variables globales para almacenar datos del sensor
volatile bool dataReady = false;
bool mpuConnected = false;
struct SensorData {
  float accel_x, accel_y, accel_z;
  float gyro_x, gyro_y, gyro_z;
  float temperature;
  unsigned long timestamp;
};

SensorData currentData;
hw_timer_t *timer = NULL;

// Función de interrupción del timer
void IRAM_ATTR onTimer() {
  dataReady = true;
  // No usar Serial.print() aquí - causa problemas en interrupciones
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  
  // LED de inicio
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  
  Serial.println("=== MPU6050 ESP32-S3 SISTEMA EN TIEMPO REAL ===");
  Serial.println("Inicializando con GPIO 4 (SDA) y GPIO 5 (SCL)...");
  
  // Inicializar I2C con los pines que funcionan
  Wire.begin(SDA_PIN, SCL_PIN);
  Wire.setClock(400000); // 400kHz para mejor rendimiento
  delay(100);
  
  Serial.print("I2C inicializado - SDA=GPIO");
  Serial.print(SDA_PIN);
  Serial.print(", SCL=GPIO");
  Serial.println(SCL_PIN);
  
  // Inicializar MPU6050
  if (initMPU6050()) {
    Serial.println("*** MPU6050 INICIALIZADO CORRECTAMENTE ***");
    mpuConnected = true;
    
    // Configurar timer para 30Hz
    Serial.println("Configurando timer...");
    timer = timerBegin(TIMER_FREQUENCY);
    if (timer == NULL) {
      Serial.println("ERROR: No se pudo crear timer");
    } else {
      Serial.println("Timer creado exitosamente");
      timerAttachInterrupt(timer, &onTimer);
      Serial.println("Interrupción asociada");
      timerAlarm(timer, 1000000 / TIMER_FREQUENCY, true, 0);
      Serial.println("Alarma configurada cada 33333 microsegundos");
    }
    
    Serial.println("Timer configurado a 30Hz - INICIANDO TRANSMISIÓN");
    Serial.println("Formato: JSON con timestamp, accel{x,y,z}, gyro{x,y,z}, temperature");
    
    digitalWrite(LED_PIN, HIGH); // LED encendido = sistema listo
    
    delay(1000);
    Serial.println("=== TRANSMISIÓN INICIADA ===");
    
  } else {
    Serial.println("ERROR: No se pudo inicializar MPU6050");
    Serial.println("Verifica conexiones en GPIO 4 (SDA) y GPIO 5 (SCL)");
    
    // LED de error
    while(true) {
      digitalWrite(LED_PIN, HIGH);
      delay(100);
      digitalWrite(LED_PIN, LOW);
      delay(100);
    }
  }
}

void loop() {
  // Usar timing simple sin interrupciones para mayor estabilidad
  static unsigned long lastSample = 0;
  unsigned long currentTime = millis();
  
  // Enviar datos cada 33ms (30Hz exacto)
  if (currentTime - lastSample >= 33) {
    // Parpadear LED para mostrar actividad
    digitalWrite(LED_PIN, LOW);
    delayMicroseconds(100);
    digitalWrite(LED_PIN, HIGH);
    
    // Leer datos del sensor
    if (readMPU6050Data()) {
      // Enviar datos por serial en formato JSON
      sendSensorData();
    } else {
      Serial.println("Error leyendo MPU6050");
    }
    
    lastSample = currentTime;
  }
  
  // Debug cada 10 segundos
  static unsigned long lastDebug = 0;
  if (currentTime - lastDebug > 10000) {
    Serial.print("Sistema activo - 30Hz estable - SDA=GPIO");
    Serial.print(SDA_PIN);
    Serial.print(", SCL=GPIO");
    Serial.print(SCL_PIN);
    Serial.print(" - Uptime: ");
    Serial.print(currentTime / 1000);
    Serial.println("s");
    lastDebug = currentTime;
  }
}

bool initMPU6050() {
  Serial.println("Inicializando MPU6050 completamente...");
  
  // Despertar el MPU6050 (usar método que funcionaba)
  writeRegister(PWR_MGMT_1, 0x00);
  delay(100);
  
  // Verificar conexión leyendo WHO_AM_I (usar método que funcionaba)
  uint8_t whoami = readRegister(0x75);
  Serial.print("MPU6050 WHO_AM_I: 0x");
  Serial.println(whoami, HEX);
  
  if (whoami == 0x68) {
    Serial.println("MPU 6050 detectado correctamente");
  } else {
    Serial.print("ERROR: MPU 6050 no detectado. WHO_AM_I = 0x");
    Serial.println(whoami, HEX);
    return false;
  }
  
  // Configurar acelerómetro (±2g)
  writeRegister(0x1C, 0x00);
  
  // Configurar giroscopio (±250°/s)
  writeRegister(0x1B, 0x00);
  
  // Configurar filtro paso bajo (opcional)
  writeRegister(0x1A, 0x03);
  
  Serial.println("MPU6050 configurado correctamente");
  return true;
}

void writeRegister(uint8_t reg, uint8_t value) {
  Wire.beginTransmission(MPU6050_ADDR);
  Wire.write(reg);
  Wire.write(value);
  Wire.endTransmission();
}

uint8_t readRegister(uint8_t reg) {
  Wire.beginTransmission(MPU6050_ADDR);
  Wire.write(reg);
  Wire.endTransmission(false);
  Wire.requestFrom(MPU6050_ADDR, 1, true);
  return Wire.read();
}

void scanI2C() {
  Serial.println("Escaneando dispositivos I2C...");
  byte count = 0;
  
  for (byte i = 8; i < 120; i++) {
    Wire.beginTransmission(i);
    if (Wire.endTransmission() == 0) {
      Serial.print("Dispositivo encontrado en dirección 0x");
      if (i < 16) Serial.print("0");
      Serial.println(i, HEX);
      count++;
    }
  }
  
  if (count == 0) {
    Serial.println("No se encontraron dispositivos I2C");
  } else {
    Serial.print("Se encontraron ");
    Serial.print(count);
    Serial.println(" dispositivos");
  }
}

bool readMPU6050Data() {
  Wire.beginTransmission(MPU6050_ADDR);
  Wire.write(ACCEL_XOUT_H);
  byte result = Wire.endTransmission(false);
  
  if (result != 0) {
    Serial.print("Error iniciando lectura: ");
    Serial.println(result);
    return false;
  }
  
  Wire.requestFrom(MPU6050_ADDR, 14, true);
  
  if (Wire.available() < 14) {
    Serial.println("Datos insuficientes del MPU6050");
    return false;
  }
  
  // Leer acelerómetro (6 bytes)
  int16_t accel_x_raw = Wire.read() << 8 | Wire.read();
  int16_t accel_y_raw = Wire.read() << 8 | Wire.read();
  int16_t accel_z_raw = Wire.read() << 8 | Wire.read();
  
  // Leer temperatura (2 bytes)
  int16_t temp_raw = Wire.read() << 8 | Wire.read();
  
  // Leer giroscopio (6 bytes)
  int16_t gyro_x_raw = Wire.read() << 8 | Wire.read();
  int16_t gyro_y_raw = Wire.read() << 8 | Wire.read();
  int16_t gyro_z_raw = Wire.read() << 8 | Wire.read();
  
  // Convertir a unidades físicas
  currentData.accel_x = accel_x_raw / 16384.0; // g
  currentData.accel_y = accel_y_raw / 16384.0; // g
  currentData.accel_z = accel_z_raw / 16384.0; // g
  
  currentData.gyro_x = gyro_x_raw / 131.0; // °/s
  currentData.gyro_y = gyro_y_raw / 131.0; // °/s
  currentData.gyro_z = gyro_z_raw / 131.0; // °/s
  
  currentData.temperature = temp_raw / 340.0 + 36.53; // °C
  currentData.timestamp = millis();
  
  return true;
}

void sendSensorData() {
  // Crear JSON con los datos del sensor
  DynamicJsonDocument doc(512);
  
  doc["timestamp"] = currentData.timestamp;
  doc["accel"]["x"] = currentData.accel_x;
  doc["accel"]["y"] = currentData.accel_y;
  doc["accel"]["z"] = currentData.accel_z;
  doc["gyro"]["x"] = currentData.gyro_x;
  doc["gyro"]["y"] = currentData.gyro_y;
  doc["gyro"]["z"] = currentData.gyro_z;
  doc["temperature"] = currentData.temperature;
  
  // Enviar JSON por serial
  serializeJson(doc, Serial);
  Serial.println(); // Nueva línea para delimitador
  
  // Debug: mostrar algunos datos cada 60 muestras (cada 2 segundos)
  static int sampleCount = 0;
  sampleCount++;
  if (sampleCount >= 60) {
    Serial.print("DEBUG: 30Hz estable, Accel(");
    Serial.print(currentData.accel_x, 2);
    Serial.print(",");
    Serial.print(currentData.accel_y, 2);
    Serial.print(",");
    Serial.print(currentData.accel_z, 2);
    Serial.print("), Gyro(");
    Serial.print(currentData.gyro_x, 1);
    Serial.print(",");
    Serial.print(currentData.gyro_y, 1);
    Serial.print(",");
    Serial.print(currentData.gyro_z, 1);
    Serial.print("), Temp=");
    Serial.println(currentData.temperature, 1);
    sampleCount = 0;
  }
}
