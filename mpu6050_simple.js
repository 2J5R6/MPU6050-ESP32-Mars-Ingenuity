// MPU6050 ESP32 Real-Time Visualizer - Versión Ultra-Simplificada
// Mínima carga de procesamiento para evitar crashes

class SimpleMPU6050Visualizer {
    constructor() {
        this.ws = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.isConnected = false;
        
        // Datos simples
        this.currentData = {
            accel: { x: 0, y: 0, z: 0 },
            gyro: { x: 0, y: 0, z: 0 },
            temperature: 0,
            orientation: { roll: 0, pitch: 0, yaw: 0 }
        };
        
        // Variables 3D básicas
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.cube = null;
        this.controls = null;
        this.loader = null;
        this.isGLBModel = false;
        this.glbModel = null;
        
        // Chart simple
        this.accelChart = null;
        this.gyroChart = null;
        this.chartData = {
            labels: [],
            accel: { x: [], y: [], z: [] },
            gyro: { x: [], y: [], z: [] }
        };
        this.maxChartPoints = 20; // Aumentado a 20 puntos para mejor visualización
        
        this.init();
    }
    
    async init() {
        console.log('🚀 Iniciando visualizador simplificado...');
        this.setupEventListeners();
        await this.initSimpleThreeJS();
        this.initSimpleCharts();
        this.startSimpleRenderLoop();
        this.connectWebSocket();
        
        // Actualizar UI muy lentamente
        setInterval(() => this.updateUI(), 500); // Solo cada 0.5 segundos
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Prevenir reconexiones automáticas agresivas
        window.addEventListener('beforeunload', () => {
            if (this.ws) {
                this.ws.close();
            }
        });
    }
    
    connectWebSocket() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.log('❌ Máximo de intentos de reconexión alcanzado');
            this.showError('Demasiados intentos de conexión. Recargue la página.');
            return;
        }
        
        console.log(`🔗 Conectando WebSocket (intento ${this.reconnectAttempts + 1})...`);
        
        try {
            this.ws = new WebSocket(`ws://localhost:3000`);
            
            this.ws.onopen = () => {
                console.log('✅ WebSocket conectado');
                this.reconnectAttempts = 0;
                this.requestPorts();
            };
            
            this.ws.onmessage = (event) => {
                try {
                    const message = JSON.parse(event.data);
                    this.handleMessage(message);
                } catch (error) {
                    // Ignorar errores de parsing
                }
            };
            
            this.ws.onerror = (error) => {
                console.error('❌ Error WebSocket:', error);
            };
            
            this.ws.onclose = () => {
                console.log('📡 WebSocket cerrado');
                this.isConnected = false;
                this.updateConnectionUI(false);
                
                // Reconectar solo si no fue intencional
                if (this.reconnectAttempts < this.maxReconnectAttempts) {
                    this.reconnectAttempts++;
                    setTimeout(() => {
                        this.connectWebSocket();
                    }, 2000); // Esperar 2 segundos antes de reconectar
                }
            };
        } catch (error) {
            console.error('❌ Error creando WebSocket:', error);
            this.showError('Error de conexión WebSocket');
        }
    }
    
    handleMessage(message) {
        switch (message.type) {
            case 'portList':
                this.updatePortList(message.ports);
                break;
                
            case 'connected':
                this.isConnected = true;
                this.updateConnectionUI(true);
                this.showSuccess('ESP32 conectado');
                break;
                
            case 'sensorData':
                this.processSimpleData(message.data);
                break;
                
            case 'error':
                this.showError(message.message);
                break;
        }
    }
    
    processSimpleData(data) {
        // Datos ya filtrados, solo actualizar
        this.currentData.accel = data.accel;
        this.currentData.gyro = data.gyro;
        this.currentData.temperature = data.temperature;
        
        // Calcular orientación simple
        const { x: ax, y: ay, z: az } = this.currentData.accel;
        this.currentData.orientation.roll = Math.atan2(ay, az) * 180 / Math.PI;
        this.currentData.orientation.pitch = Math.atan2(-ax, Math.sqrt(ay * ay + az * az)) * 180 / Math.PI;
        
        // Actualizar gráficos solo ocasionalmente
        if (Math.random() < 0.3) { // Solo 30% de las veces
            this.updateSimpleCharts();
        }
    }
    
    requestPorts() {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'requestPorts' }));
        }
    }
    
    updatePortList(ports) {
        const portSelect = document.getElementById('portSelect');
        portSelect.innerHTML = '<option value="">Seleccionar puerto...</option>';
        
        ports.forEach(port => {
            const option = document.createElement('option');
            option.value = port.path;
            option.textContent = port.path;
            portSelect.appendChild(option);
        });
    }
    
    async initSimpleThreeJS() {
        console.log('🎮 Inicializando 3D simplificado...');
        
        const container = document.getElementById('modelContainer');
        
        // Crear escena simple
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x222222);
        
        // Cámara simple
        const aspect = container.clientWidth / container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 100);
        this.camera.position.set(3, 2, 3);
        
        // Renderer con configuración mínima
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: false, // Sin antialiasing para mejor rendimiento
            powerPreference: "low-power" // Usar menos GPU
        });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(1); // Pixeles 1:1, sin HD
        
        container.appendChild(this.renderer.domElement);
        
        // Controles simples
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = false; // Sin damping para menos cálculos
        this.controls.enableZoom = true;
        this.controls.enablePan = false; // Sin pan para evitar problemas
        this.controls.maxDistance = 10;
        this.controls.minDistance = 1;
        
        // Iluminación básica
        const light = new THREE.AmbientLight(0x404040, 1);
        this.scene.add(light);
        
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(1, 1, 1);
        this.scene.add(dirLight);
        
        // Crear modelo SUPER simple en lugar del .glb
        await this.createSimpleModel();
        
        // Inicializar loader para .glb
        this.loader = new THREE.GLTFLoader();
        
        // Ocultar indicador de carga
        document.getElementById('loadingIndicator').style.display = 'none';
        document.getElementById('glbStatusText').textContent = '✅ Modelo simple cargado';
        document.getElementById('modelStatus').textContent = '✅';
        document.getElementById('vertexCount').textContent = '36 (ultra-simple)';
        
        console.log('✅ 3D simplificado iniciado');
    }
    
    async createSimpleModel() {
        console.log('🔧 Creando modelo ultra-simple...');
        
        // Un cubo simple que represente el Mars Ingenuity
        const geometry = new THREE.BoxGeometry(1, 0.3, 0.3);
        const material = new THREE.MeshLambertMaterial({ color: 0x888888 });
        this.cube = new THREE.Mesh(geometry, material);
        
        // Agregar rotores como líneas simples
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-1, 0.2, 0),
            new THREE.Vector3(1, 0.2, 0)
        ]);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
        const rotor1 = new THREE.Line(lineGeometry, lineMaterial);
        
        const rotor2Geometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0.2, -1),
            new THREE.Vector3(0, 0.2, 1)
        ]);
        const rotor2 = new THREE.Line(rotor2Geometry, lineMaterial);
        
        // Agregar todo a un grupo
        const group = new THREE.Group();
        group.add(this.cube);
        group.add(rotor1);
        group.add(rotor2);
        
        this.scene.add(group);
        this.cube = group; // Referenciar el grupo como el modelo
        
        // Agregar ejes de referencia
        const axesHelper = new THREE.AxesHelper(0.5);
        this.scene.add(axesHelper);
    }
    
    async loadGLBModel() {
        console.log('🚁 Cargando modelo Ingenuity.glb en baja resolución...');
        
        document.getElementById('loadingIndicator').style.display = 'flex';
        document.getElementById('loadingIndicator').querySelector('div').textContent = '🚁 Cargando Ingenuity.glb...';
        
        return new Promise((resolve, reject) => {
            this.loader.load(
                'public/Ingenuity_v3.glb',
                (gltf) => {
                    console.log('✅ Modelo .glb cargado exitosamente');
                    
                    // Remover modelo actual si existe
                    if (this.cube) {
                        this.scene.remove(this.cube);
                    }
                    
                    // Configurar el modelo GLB
                    this.glbModel = gltf.scene;
                    
                    // Reducir calidad para mejor rendimiento
                    this.glbModel.traverse((child) => {
                        if (child.isMesh) {
                            // Reducir resolución de texturas si existen
                            if (child.material.map) {
                                child.material.map.minFilter = THREE.LinearFilter;
                                child.material.map.magFilter = THREE.LinearFilter;
                            }
                            
                            // Usar material más simple si es posible
                            if (child.material.isMeshStandardMaterial) {
                                child.material = new THREE.MeshLambertMaterial({
                                    color: child.material.color || 0x888888
                                });
                            }
                            
                            // Reducir nivel de detalle si el modelo es muy complejo
                            if (child.geometry.attributes.position.count > 1000) {
                                child.visible = Math.random() > 0.3; // Ocultar aleatoriamente algunos detalles
                            }
                        }
                    });
                    
                    // Escalar el modelo apropiadamente
                    this.glbModel.scale.set(1, 1, 1); // Hacer más pequeño
                    this.glbModel.position.set(0, 0, 0);
                    
                    this.scene.add(this.glbModel);
                    this.cube = this.glbModel; // Usar como referencia principal
                    
                    this.isGLBModel = true;
                    
                    // Actualizar UI
                    document.getElementById('loadingIndicator').style.display = 'none';
                    document.getElementById('glbStatusText').textContent = '✅ Ingenuity.glb cargado (baja res.)';
                    document.getElementById('modelStatus').textContent = '🚁';
                    document.getElementById('vertexCount').textContent = 'Variable (optimizado)';
                    document.getElementById('modelType').textContent = 'Ingenuity GLB';
                    
                    // Cambiar texto del botón
                    document.getElementById('toggleModelBtn').textContent = '📦 Usar modelo simple';
                    
                    resolve();
                },
                (progress) => {
                    const percent = (progress.loaded / progress.total * 100).toFixed(0);
                    console.log(`📥 Cargando modelo: ${percent}%`);
                },
                (error) => {
                    console.error('❌ Error cargando modelo .glb:', error);
                    console.log('📁 Intentando cargar desde: public/Ingenuity_v3.glb');
                    document.getElementById('loadingIndicator').style.display = 'none';
                    this.showError(`No se pudo cargar el modelo: ${error.message || 'Error desconocido'}`);
                    reject(error);
                }
            );
        });
    }
    
    async toggleModel() {
        try {
            if (this.isGLBModel) {
                // Cambiar a modelo simple
                console.log('📦 Cambiando a modelo simple...');
                
                if (this.glbModel) {
                    this.scene.remove(this.glbModel);
                }
                
                await this.createSimpleModel();
                this.isGLBModel = false;
                
                // Actualizar UI
                document.getElementById('glbStatusText').textContent = '✅ Modelo simple activo';
                document.getElementById('modelStatus').textContent = '✅';
                document.getElementById('vertexCount').textContent = '36 (ultra-simple)';
                document.getElementById('modelType').textContent = 'Simple';
                document.getElementById('toggleModelBtn').textContent = '🚁 Usar Ingenuity.glb';
                
            } else {
                // Cambiar a modelo GLB
                await this.loadGLBModel();
            }
        } catch (error) {
            console.error('❌ Error alternando modelo:', error);
            this.showError('Error cambiando modelo');
        }
    }
    
    initSimpleCharts() {
        console.log('📊 Inicializando gráficos mejorados...');
        
        const commonOptions = {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            interaction: {
                intersect: false
            },
            scales: {
                x: { 
                    display: true,
                    title: {
                        display: true,
                        text: 'Tiempo',
                        color: '#fff',
                        font: { size: 10 }
                    },
                    ticks: { 
                        display: false,
                        color: '#fff'
                    },
                    grid: { color: '#444' }
                },
                y: { 
                    display: true,
                    title: {
                        display: true,
                        color: '#fff',
                        font: { size: 10 }
                    },
                    ticks: { 
                        color: '#fff',
                        font: { size: 9 }
                    },
                    grid: { color: '#444' }
                }
            },
            plugins: {
                legend: { 
                    display: true,
                    labels: {
                        color: '#fff',
                        font: { size: 10 }
                    }
                }
            },
            elements: {
                point: { radius: 1 },
                line: { borderWidth: 2 }
            }
        };
        
        // Chart aceleración mejorado
        const accelCtx = document.getElementById('accelChart').getContext('2d');
        this.accelChart = new Chart(accelCtx, {
            type: 'line',
            data: {
                labels: this.chartData.labels,
                datasets: [
                    {
                        label: 'Accel X (g)',
                        data: this.chartData.accel.x,
                        borderColor: '#ff4444',
                        backgroundColor: 'rgba(255, 68, 68, 0.1)',
                        fill: false
                    },
                    {
                        label: 'Accel Y (g)',
                        data: this.chartData.accel.y,
                        borderColor: '#44ff44',
                        backgroundColor: 'rgba(68, 255, 68, 0.1)',
                        fill: false
                    },
                    {
                        label: 'Accel Z (g)',
                        data: this.chartData.accel.z,
                        borderColor: '#4444ff',
                        backgroundColor: 'rgba(68, 68, 255, 0.1)',
                        fill: false
                    }
                ]
            },
            options: {
                ...commonOptions,
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        title: {
                            display: true,
                            text: 'Aceleración (g)',
                            color: '#fff',
                            font: { size: 10 }
                        }
                    }
                }
            }
        });
        
        // Chart giroscopio mejorado
        const gyroCtx = document.getElementById('gyroChart').getContext('2d');
        this.gyroChart = new Chart(gyroCtx, {
            type: 'line',
            data: {
                labels: this.chartData.labels,
                datasets: [
                    {
                        label: 'Gyro X (°/s)',
                        data: this.chartData.gyro.x,
                        borderColor: '#ff44ff',
                        backgroundColor: 'rgba(255, 68, 255, 0.1)',
                        fill: false
                    },
                    {
                        label: 'Gyro Y (°/s)',
                        data: this.chartData.gyro.y,
                        borderColor: '#ffff44',
                        backgroundColor: 'rgba(255, 255, 68, 0.1)',
                        fill: false
                    },
                    {
                        label: 'Gyro Z (°/s)',
                        data: this.chartData.gyro.z,
                        borderColor: '#44ffff',
                        backgroundColor: 'rgba(68, 255, 255, 0.1)',
                        fill: false
                    }
                ]
            },
            options: {
                ...commonOptions,
                scales: {
                    ...commonOptions.scales,
                    y: {
                        ...commonOptions.scales.y,
                        title: {
                            display: true,
                            text: 'Velocidad Angular (°/s)',
                            color: '#fff',
                            font: { size: 10 }
                        }
                    }
                }
            }
        });
    }
    
    updateSimpleCharts() {
        const now = Date.now();
        
        // Agregar datos para todos los ejes
        this.chartData.labels.push(now);
        this.chartData.accel.x.push(this.currentData.accel.x);
        this.chartData.accel.y.push(this.currentData.accel.y);
        this.chartData.accel.z.push(this.currentData.accel.z);
        this.chartData.gyro.x.push(this.currentData.gyro.x);
        this.chartData.gyro.y.push(this.currentData.gyro.y);
        this.chartData.gyro.z.push(this.currentData.gyro.z);
        
        // Mantener solo los últimos puntos
        if (this.chartData.labels.length > this.maxChartPoints) {
            this.chartData.labels.shift();
            this.chartData.accel.x.shift();
            this.chartData.accel.y.shift();
            this.chartData.accel.z.shift();
            this.chartData.gyro.x.shift();
            this.chartData.gyro.y.shift();
            this.chartData.gyro.z.shift();
        }
        
        // Actualizar gráficos
        try {
            this.accelChart.update('none');
            this.gyroChart.update('none');
        } catch (error) {
            // Ignorar errores
        }
    }
    
    startSimpleRenderLoop() {
        let lastRender = 0;
        
        const animate = (now) => {
            requestAnimationFrame(animate);
            
            // Renderizar solo a 15 FPS para ahorrar recursos
            if (now - lastRender < 66) return; // 66ms = ~15 FPS
            lastRender = now;
            
            // Actualizar controles muy ocasionalmente
            if (Math.random() < 0.1) {
                this.controls.update();
            }
            
            // Aplicar rotación simple
            if (this.cube && this.currentData) {
                this.cube.rotation.x = this.currentData.orientation.pitch * Math.PI / 180;
                this.cube.rotation.z = this.currentData.orientation.roll * Math.PI / 180;
            }
            
            // Renderizar
            this.renderer.render(this.scene, this.camera);
        };
        
        animate(0);
    }
    
    onWindowResize() {
        if (!this.camera || !this.renderer) return;
        
        const container = document.getElementById('modelContainer');
        const aspect = container.clientWidth / container.clientHeight;
        
        this.camera.aspect = aspect;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }
    
    connectSerial() {
        const portSelect = document.getElementById('portSelect');
        const selectedPort = portSelect.value;
        
        if (!selectedPort) {
            this.showError('Seleccione un puerto');
            return;
        }
        
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                type: 'connect',
                port: selectedPort
            }));
        } else {
            this.showError('WebSocket no conectado');
        }
    }
    
    disconnectSerial() {
        this.isConnected = false;
        this.updateConnectionUI(false);
    }
    
    updateUI() {
        try {
            document.getElementById('accelX').textContent = this.currentData.accel.x.toFixed(2);
            document.getElementById('accelY').textContent = this.currentData.accel.y.toFixed(2);
            document.getElementById('accelZ').textContent = this.currentData.accel.z.toFixed(2);
            
            document.getElementById('gyroX').textContent = this.currentData.gyro.x.toFixed(0);
            document.getElementById('gyroY').textContent = this.currentData.gyro.y.toFixed(0);
            document.getElementById('gyroZ').textContent = this.currentData.gyro.z.toFixed(0);
            
            document.getElementById('temperature').textContent = `${this.currentData.temperature.toFixed(0)}°C`;
            
            document.getElementById('rollValue').textContent = `${this.currentData.orientation.roll.toFixed(0)}°`;
            document.getElementById('pitchValue').textContent = `${this.currentData.orientation.pitch.toFixed(0)}°`;
            document.getElementById('yawValue').textContent = `0°`;
            
            document.getElementById('framerate').textContent = '15';
        } catch (error) {
            // Ignorar errores
        }
    }
    
    updateConnectionUI(connected) {
        const connectBtn = document.getElementById('connectBtn');
        const disconnectBtn = document.getElementById('disconnectBtn');
        const connectionStatus = document.getElementById('connectionStatus');
        
        connectBtn.disabled = connected;
        disconnectBtn.disabled = !connected;
        connectionStatus.textContent = connected ? '✅' : '❌';
    }
    
    showError(message) {
        console.error('❌', message);
        const errorDiv = document.getElementById('errorMessage');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            setTimeout(() => {
                errorDiv.style.display = 'none';
            }, 3000);
        }
    }
    
    showSuccess(message) {
        console.log('✅', message);
        const successDiv = document.getElementById('successMessage');
        if (successDiv) {
            successDiv.textContent = message;
            successDiv.style.display = 'block';
            setTimeout(() => {
                successDiv.style.display = 'none';
            }, 2000);
        }
    }
}

// Variables globales
let visualizer;

// Funciones globales
window.connectSerial = () => visualizer.connectSerial();
window.disconnectSerial = () => visualizer.disconnectSerial();
window.toggleModel = () => visualizer.toggleModel();

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando visualizador ultra-simple...');
    visualizer = new SimpleMPU6050Visualizer();
});
