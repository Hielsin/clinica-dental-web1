/**
 * ========================================
 * ODONTOGRAMA PROFESIONAL v4.0
 * CON HERRAMIENTAS DE DIBUJO TIPO PAINT
 * ========================================
 */

// ✅ NO cargar desde localStorage directamente, usar variable global de app.js
// Variables globales (se sincronizan con app.js)
window.currentPacienteId = null;
window.currentOdontogramaIndex = 0;

// Herramientas de dibujo
window.currentTool = 'pincel';
window.currentColor = '#dc2626';
window.brushSize = 15;
window.isDrawing = false;
window.lastX = 0;
window.lastY = 0;

window.marcasCanvas = null;
window.marcasCtx = null;

/**
 * CREAR MODAL HTML
 */
window.crearModalHTML = function() {
    const modalHTML = `
    <div id="odontograma-modal" class="modal-odontograma" style="display: flex; position: fixed; z-index: 999999;">
        <div class="odontograma-container-simple">
            <!-- HEADER PROFESIONAL ESTILO CLÍNICA -->
            <div class="patient-info-header-professional">
                <!-- MEMBRETE SUPERIOR -->
                <div class="clinic-header">
                    <div class="clinic-logo">
                        <div class="tooth-icon">🦷</div>
                    </div>
                    <div class="clinic-info">
                        <h1>CLÍNICA DENTAL D'JULIACA</h1>
                        <p class="clinic-subtitle">Centro Odontológico Especializado</p>
                        <p class="clinic-address">Av. Principal • Tel: (123) 456-7890 • Email: contacto@dentaljuliaca.com</p>
                    </div>
                    <div class="clinic-logo-right">
                        <div class="document-code">
                            <strong>FORM-ODONT-001</strong>
                            <span>Rev. 01</span>
                        </div>
                    </div>
                </div>

                <!-- TÍTULO DEL DOCUMENTO -->
                <div class="document-title">
                    <h2>ODONTOGRAMA DENTAL</h2>
                    <div class="document-subtitle">REGISTRO CLÍNICO DE CONDICIÓN BUCODENTAL</div>
                </div>

                <!-- DATOS DEL PACIENTE EN TABLA PROFESIONAL -->
                <div class="patient-data-section">
                    <div class="section-label">I. DATOS DEL PACIENTE</div>
                    <table class="professional-table">
                        <tr>
                            <td class="field-label" style="width: 18%;">APELLIDOS Y NOMBRES:</td>
                            <td class="field-value" colspan="5">
                                <span id="odontograma-paciente-nombre" class="data-text">_______________________________________________</span>
                            </td>
                            <td class="field-label" style="width: 12%;">N° HCL:</td>
                            <td class="field-value" style="width: 15%;">
                                <span id="odontograma-paciente-cedula" class="data-text">______________</span>
                            </td>
                        </tr>
                        <tr>
                            <td class="field-label">DIRECCIÓN:</td>
                            <td class="field-value" colspan="3">
                                <span id="odontograma-paciente-direccion" class="data-text">_________________________________</span>
                            </td>
                            <td class="field-label" style="width: 12%;">TELÉFONO:</td>
                            <td class="field-value" style="width: 15%;">
                                <span id="odontograma-paciente-telefono" class="data-text">______________</span>
                            </td>
                            <td class="field-label">EDAD:</td>
                            <td class="field-value">
                                <span id="odontograma-paciente-edad" class="data-text">_______</span>
                            </td>
                        </tr>
                        <tr>
                            <td class="field-label">OCUPACIÓN:</td>
                            <td class="field-value">
                                <span id="odontograma-paciente-ocupacion" class="data-text">______________</span>
                            </td>
                            <td class="field-label" style="width: 10%;">SEXO:</td>
                            <td class="field-value" style="width: 8%;">
                                <span id="odontograma-paciente-sexo" class="data-text">____</span>
                            </td>
                            <td class="field-label">EMAIL:</td>
                            <td class="field-value" colspan="3">
                                <span id="odontograma-paciente-email" class="data-text">_________________________</span>
                            </td>
                        </tr>
                        <tr>
                            <td class="field-label">PROCEDENCIA:</td>
                            <td class="field-value" colspan="3">
                                <span id="odontograma-paciente-procedencia" class="data-text">_________________________________</span>
                            </td>
                            <td class="field-label">FECHA:</td>
                            <td class="field-value" colspan="3">
                                <span id="odontograma-fecha" class="data-text">________________________</span>
                            </td>
                        </tr>
                    </table>
                </div>

                <button class="close-btn-odonto-pro" onclick="cerrarOdontogramaModal()" title="Cerrar">✕</button>
            </div>

            <!-- SELECTOR DE ODONTOGRAMA -->
            <div class="odontograma-selector-professional">
                <div class="section-label">II. REGISTRO ODONTOLÓGICO</div>
                <div class="selector-buttons">
                    <button class="odontograma-selector-btn-pro active" onclick="cambiarOdontograma(0)">
                        <span class="btn-number">1</span>
                        <span class="btn-text">ODONTOGRAMA INICIAL</span>
                    </button>
                    <button class="odontograma-selector-btn-pro" onclick="cambiarOdontograma(1)">
                        <span class="btn-number">2</span>
                        <span class="btn-text">PRIMERA EVOLUCIÓN</span>
                    </button>
                    <button class="odontograma-selector-btn-pro" onclick="cambiarOdontograma(2)">
                        <span class="btn-number">3</span>
                        <span class="btn-text">SEGUNDA EVOLUCIÓN</span>
                    </button>
                </div>
            </div>

            <!-- HERRAMIENTAS SIMPLES (ARRIBA DEL CANVAS) -->
            <div class="tools-simple">
                <div class="tools-left">
                    <button class="tool-btn-simple active" data-tool="pincel" onclick="seleccionarHerramienta('pincel')">
                        🖌️ Pincel
                    </button>
                    <button class="tool-btn-simple" data-tool="borrador" onclick="seleccionarHerramienta('borrador')">
                        🧹 Borrador
                    </button>
                    
                    <div class="color-selector-simple">
                        <button class="color-btn-simple active" style="background: #dc2626;" data-color="#dc2626" onclick="seleccionarColor('#dc2626')" title="Rojo">
                            🔴
                        </button>
                        <button class="color-btn-simple" style="background: #2563eb;" data-color="#2563eb" onclick="seleccionarColor('#2563eb')" title="Azul">
                            🔵
                        </button>
                    </div>
                    
                    <div class="size-control-simple">
                        <label>Grosor: <span id="size-value">15</span>px</label>
                        <input type="range" id="brush-size" min="5" max="40" value="15" oninput="cambiarGrosor(this.value)">
                    </div>
                </div>
                
                <button class="btn-clear-simple" onclick="limpiarOdontograma()">
                    🗑️ Limpiar
                </button>
            </div>

            <!-- CANVAS DE DIBUJO -->
            <div class="canvas-container-simple">
                <div id="odontograma-image-container"></div>
            </div>

            <!-- PRESUPUESTO COMPACTO -->
            <div class="presupuesto-section-professional">
                <div class="section-label">III. PLAN DE TRATAMIENTO Y PRESUPUESTO</div>
                
                <div class="presupuesto-form-simple">
                    <input type="number" id="presupuesto-cantidad" placeholder="Cant" min="1" value="1">
                    <input type="text" id="presupuesto-tratamiento" placeholder="Descripción del Tratamiento">
                    <input type="number" id="presupuesto-costo" placeholder="Costo Unitario" min="0" step="0.01">
                    <button class="btn-add-pro" onclick="agregarItemPresupuesto()">➕ Agregar</button>
                </div>

                <div class="presupuesto-table-simple">
                    <table>
                        <thead>
                            <tr>
                                <th style="width: 8%;">CANT.</th>
                                <th>DESCRIPCIÓN DEL TRATAMIENTO</th>
                                <th style="width: 15%;">COSTO UNIT.</th>
                                <th style="width: 15%;">SUBTOTAL</th>
                                <th style="width: 8%;"></th>
                            </tr>
                        </thead>
                        <tbody id="presupuesto-tbody">
                            <tr>
                                <td colspan="5" style="text-align: center; color: #6b7280; padding: 15px; font-style: italic;">
                                    No se han registrado tratamientos
                                </td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan="3" style="text-align: right; font-weight: bold; padding: 12px;">TOTAL A PAGAR:</td>
                                <td style="font-weight: bold; color: #059669; font-size: 16px;">$<span id="presupuesto-total">0.00</span></td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            <!-- ESPECIFICACIONES -->
            <div class="especificaciones-section-professional">
                <div class="section-label">IV. OBSERVACIONES CLÍNICAS Y RECOMENDACIONES</div>
                <textarea 
                    id="odontograma-especificaciones" 
                    placeholder="Registre aquí las observaciones clínicas, diagnósticos, hallazgos relevantes y recomendaciones al paciente..."
                    onblur="guardarEspecificaciones()"
                    rows="4"
                ></textarea>
            </div>

            <!-- FOOTER PROFESIONAL -->
            <div class="odontograma-footer-professional">
                <div class="signatures-section">
                    <div class="signature-box">
                        <div class="signature-line"></div>
                        <div class="signature-label">FIRMA DEL ODONTÓLOGO</div>
                        <div class="signature-sublabel">Dr(a). _______________________</div>
                        <div class="signature-sublabel">COP: __________</div>
                    </div>
                    <div class="signature-box">
                        <div class="signature-line"></div>
                        <div class="signature-label">FIRMA DEL PACIENTE</div>
                        <div class="signature-sublabel">Acepto el tratamiento propuesto</div>
                    </div>
                </div>
                
                <div class="action-buttons">
                    <button class="btn btn-secondary-pro" onclick="cerrarOdontogramaModal()">
                        <span>❌</span> Cerrar
                    </button>
                    <button class="btn btn-primary-pro" onclick="imprimirOdontograma()">
                        <span>🖨️</span> Imprimir Documento
                    </button>
                </div>
            </div>
        </div>
    </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
};
/**
 * ABRIR MODAL
 */
window.abrirOdontogramaModal = function(pacienteId) {
    console.log('=== ABRIENDO ODONTOGRAMA ===');
    console.log('Paciente ID recibido:', pacienteId);
    
    try {
        let modal = document.getElementById('odontograma-modal');
        if (!modal) {
            window.crearModalHTML();
            modal = document.getElementById('odontograma-modal');
        }
        
        if (!modal) {
            console.error('No se pudo crear el modal');
            return;
        }
        
        window.currentPacienteId = pacienteId;
        
        // ✅ Usar odontogramas global de app.js
        if (!window.odontogramas) {
            window.odontogramas = {};
        }
        
        inicializarOdontogramas(pacienteId);
        
        // Buscar datos del paciente
        let paciente = null;
        
        if (typeof window.pacientes !== 'undefined' && window.pacientes) {
            paciente = window.pacientes.find(p => p.id === pacienteId);
            if (paciente) {
                console.log('✅ Paciente encontrado en window.pacientes');
            }
        }
        
        if (!paciente) {
            console.error('❌ Paciente NO encontrado. ID:', pacienteId);
            paciente = {
                id: pacienteId,
                nombre: 'Sin datos',
                cedula: 'N/A',
                dni: 'N/A',
                edad: 'N/A',
                telefono: 'N/A',
                email: 'N/A'
            };
        }
        
        console.log('📋 Datos del paciente a mostrar:', paciente);
        
        modal.style.display = 'flex';
        modal.classList.add('active');
        
        actualizarHeaderPaciente(paciente);
        
        window.currentOdontogramaIndex = 0;
        
        setTimeout(() => {
            inicializarCanvas();
            cargarOdontograma();
            actualizarBotonesOdontograma();
        }, 200);
    } catch (error) {
        console.error('❌ ERROR CRÍTICO al abrir odontograma:', error);
        alert('Error al abrir odontograma: ' + error.message);
    }
};

/**
 * ACTUALIZAR HEADER CON DATOS DEL PACIENTE
 */
function actualizarHeaderPaciente(paciente) {
    console.log('📝 Actualizando header con datos del paciente...');
    
    // Nombre
    const nombreEl = document.getElementById('odontograma-paciente-nombre');
    if (nombreEl) {
        nombreEl.textContent = (paciente.nombre || 'SIN REGISTRAR').toUpperCase();
    }
    
    // DNI/Cédula
    const cedulaEl = document.getElementById('odontograma-paciente-cedula');
    if (cedulaEl) {
        cedulaEl.textContent = paciente.cedula || paciente.dni || 'N/A';
    }
    
    // Dirección
    const direccionEl = document.getElementById('odontograma-paciente-direccion');
    if (direccionEl) {
        direccionEl.textContent = (paciente.direccion || 'NO ESPECIFICADO').toUpperCase();
    }
    
    // Teléfono
    const telefonoEl = document.getElementById('odontograma-paciente-telefono');
    if (telefonoEl) {
        telefonoEl.textContent = paciente.telefono || 'N/A';
    }
    
    // Edad
    const edadEl = document.getElementById('odontograma-paciente-edad');
    if (edadEl) {
        let edad = paciente.edad || 'N/A';
        if (edad !== 'N/A') {
            edad = edad + ' años';
        }
        edadEl.textContent = edad;
    }
    
    // Ocupación
    const ocupacionEl = document.getElementById('odontograma-paciente-ocupacion');
    if (ocupacionEl) {
        ocupacionEl.textContent = (paciente.ocupacion || 'N/A').toUpperCase();
    }
    
    // Email
    const emailEl = document.getElementById('odontograma-paciente-email');
    if (emailEl) {
        emailEl.textContent = paciente.email || 'NO REGISTRADO';
    }
    
    // Sexo
    const sexoEl = document.getElementById('odontograma-paciente-sexo');
    if (sexoEl) {
        sexoEl.textContent = paciente.sexo || 'N/A';
    }
    
    // Procedencia
    const procedenciaEl = document.getElementById('odontograma-paciente-procedencia');
    if (procedenciaEl) {
        procedenciaEl.textContent = (paciente.procedencia || 'NO ESPECIFICADO').toUpperCase();
    }
    
    console.log('✅ Header actualizado completamente');
}

/**
 * CERRAR MODAL
 */
window.cerrarOdontogramaModal = function() {
    const modal = document.getElementById('odontograma-modal');
    if (modal) {
        modal.classList.remove('active');
        modal.style.display = 'none';
        window.currentPacienteId = null;
        
        // Guardar cambios al cerrar
        if (typeof guardarDatos === 'function') {
            guardarDatos();
        }
    }
};

/**
 * INICIALIZAR CANVAS DE DIBUJO
 */
function inicializarCanvas() {
    const container = document.getElementById('odontograma-image-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    const img = document.createElement('img');
    img.src = 'odontograma.jpg';
    img.style.width = '100%';
    img.style.display = 'block';
    img.style.pointerEvents = 'none';
    
    window.marcasCanvas = document.createElement('canvas');
    window.marcasCanvas.style.position = 'absolute';
    window.marcasCanvas.style.top = '0';
    window.marcasCanvas.style.left = '0';
    window.marcasCanvas.style.cursor = 'crosshair';
    
    container.style.position = 'relative';
    container.appendChild(img);
    container.appendChild(window.marcasCanvas);
    
    img.onload = function() {
        window.marcasCanvas.width = img.width;
        window.marcasCanvas.height = img.height;
        window.marcasCanvas.style.width = '100%';
        window.marcasCanvas.style.height = '100%';
        window.marcasCtx = window.marcasCanvas.getContext('2d');
        
        cargarDibujo();
        
        window.marcasCanvas.addEventListener('mousedown', startDrawing);
        window.marcasCanvas.addEventListener('mousemove', draw);
        window.marcasCanvas.addEventListener('mouseup', stopDrawing);
        window.marcasCanvas.addEventListener('mouseout', stopDrawing);
        
        window.marcasCanvas.addEventListener('touchstart', handleTouch);
        window.marcasCanvas.addEventListener('touchmove', handleTouch);
        window.marcasCanvas.addEventListener('touchend', stopDrawing);
    };
    
    img.onerror = function() {
        console.error('❌ Error al cargar odontograma.jpg');
        container.innerHTML = `
            <div style="padding: 40px; text-align: center; color: #ef4444;">
                <p style="font-size: 48px;">⚠️</p>
                <p style="font-weight: bold;">No se encontró el archivo odontograma.jpg</p>
                <p>Por favor, asegúrate de que el archivo esté en la misma carpeta.</p>
            </div>
        `;
    };
}

/**
 * HERRAMIENTAS DE DIBUJO
 */
window.seleccionarHerramienta = function(tool) {
    window.currentTool = tool;
    
    document.querySelectorAll('.tool-btn-simple').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const btn = document.querySelector(`[data-tool="${tool}"]`);
    if (btn) btn.classList.add('active');
    
    if (window.marcasCanvas) {
        if (tool === 'borrador') {
            window.marcasCanvas.style.cursor = 'not-allowed';
        } else {
            window.marcasCanvas.style.cursor = 'crosshair';
        }
    }
};

window.seleccionarColor = function(color) {
    window.currentColor = color;
    
    document.querySelectorAll('.color-btn-simple').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const btn = document.querySelector(`[data-color="${color}"]`);
    if (btn) btn.classList.add('active');
};

window.cambiarGrosor = function(size) {
    window.brushSize = parseInt(size);
    const label = document.getElementById('size-value');
    if (label) label.textContent = size;
};

/**
 * FUNCIONES DE DIBUJO
 */
function startDrawing(e) {
    window.isDrawing = true;
    const rect = window.marcasCanvas.getBoundingClientRect();
    const scaleX = window.marcasCanvas.width / rect.width;
    const scaleY = window.marcasCanvas.height / rect.height;
    
    window.lastX = (e.clientX - rect.left) * scaleX;
    window.lastY = (e.clientY - rect.top) * scaleY;
}

function draw(e) {
    if (!window.isDrawing) return;
    
    const rect = window.marcasCanvas.getBoundingClientRect();
    const scaleX = window.marcasCanvas.width / rect.width;
    const scaleY = window.marcasCanvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    window.marcasCtx.beginPath();
    window.marcasCtx.moveTo(window.lastX, window.lastY);
    window.marcasCtx.lineTo(x, y);
    
    if (window.currentTool === 'borrador') {
        window.marcasCtx.globalCompositeOperation = 'destination-out';
        window.marcasCtx.lineWidth = window.brushSize * 2;
    } else {
        window.marcasCtx.globalCompositeOperation = 'source-over';
        window.marcasCtx.strokeStyle = window.currentColor;
        window.marcasCtx.lineWidth = window.brushSize;
    }
    
    window.marcasCtx.lineCap = 'round';
    window.marcasCtx.lineJoin = 'round';
    
    window.marcasCtx.stroke();
    
    window.lastX = x;
    window.lastY = y;
}

function stopDrawing() {
    if (window.isDrawing) {
        window.isDrawing = false;
        guardarDibujo();
    }
}

function handleTouch(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent(e.type === 'touchstart' ? 'mousedown' : 'mousemove', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    window.marcasCanvas.dispatchEvent(mouseEvent);
}

/**
 * GUARDAR Y CARGAR DIBUJO
 */
function guardarDibujo() {
    if (!window.marcasCanvas || !window.currentPacienteId) return;
    
    try {
        const odontogramaKey = `odontograma_${window.currentOdontogramaIndex}`;
        const imageData = window.marcasCanvas.toDataURL('image/png');
        
        // ✅ Usar odontogramas global
        if (!window.odontogramas[window.currentPacienteId]) {
            inicializarOdontogramas(window.currentPacienteId);
        }
        
        window.odontogramas[window.currentPacienteId][odontogramaKey].dibujo = imageData;
        
        // Guardar usando función centralizada
        if (typeof guardarDatos === 'function') {
            guardarDatos();
        }
        
        console.log('✅ Dibujo guardado');
    } catch (error) {
        console.error('Error al guardar dibujo:', error);
    }
}

function cargarDibujo() {
    if (!window.marcasCtx || !window.currentPacienteId) return;
    
    const odontogramaKey = `odontograma_${window.currentOdontogramaIndex}`;
    
    if (!window.odontogramas[window.currentPacienteId]) {
        inicializarOdontogramas(window.currentPacienteId);
    }
    
    const odontograma = window.odontogramas[window.currentPacienteId][odontogramaKey];
    
    window.marcasCtx.clearRect(0, 0, window.marcasCanvas.width, window.marcasCanvas.height);
    
    if (odontograma.dibujo) {
        const img = new Image();
        img.onload = function() {
            window.marcasCtx.drawImage(img, 0, 0);
        };
        img.src = odontograma.dibujo;
    }
}

window.limpiarOdontograma = function() {
    if (!confirm('¿Limpiar todo el dibujo?')) return;
    
    if (window.marcasCtx) {
        window.marcasCtx.clearRect(0, 0, window.marcasCanvas.width, window.marcasCanvas.height);
        guardarDibujo();
    }
};

/**
 * GESTIÓN DE ODONTOGRAMAS
 */
function inicializarOdontogramas(pacienteId) {
    // ✅ Usar variable global
    if (!window.odontogramas) {
        window.odontogramas = {};
    }
    
    if (!window.odontogramas[pacienteId]) {
        window.odontogramas[pacienteId] = {
            odontograma_0: {
                nombre: 'Inicial',
                fecha: new Date().toISOString(),
                dibujo: null,
                presupuesto: [],
                especificaciones: '',
                total: 0
            },
            odontograma_1: {
                nombre: 'Primera Evolución',
                fecha: null,
                dibujo: null,
                presupuesto: [],
                especificaciones: '',
                total: 0
            },
            odontograma_2: {
                nombre: 'Segunda Evolución',
                fecha: null,
                dibujo: null,
                presupuesto: [],
                especificaciones: '',
                total: 0
            }
        };
        
        // Guardar usando función centralizada
        if (typeof guardarDatos === 'function') {
            guardarDatos();
        }
    }
}

window.cambiarOdontograma = function(index) {
    console.log('📋 Cambiando a odontograma:', index);
    
    window.currentOdontogramaIndex = index;
    
    const odontogramaKey = `odontograma_${index}`;
    
    // Inicializar fecha si no existe
    if (!window.odontogramas[window.currentPacienteId][odontogramaKey].fecha) {
        window.odontogramas[window.currentPacienteId][odontogramaKey].fecha = new Date().toISOString();
        
        if (typeof guardarDatos === 'function') {
            guardarDatos();
        }
    }
    
    // Actualizar interfaz
    actualizarBotonesOdontograma();
    cargarOdontograma();
    
    // Cargar dibujo con un pequeño delay
    setTimeout(() => {
        cargarDibujo();
    }, 100);
    
    console.log('✅ Odontograma cambiado correctamente');
};

function actualizarBotonesOdontograma() {
    console.log('🔄 Actualizando botones, índice actual:', window.currentOdontogramaIndex);
    
    const botones = document.querySelectorAll('.odontograma-selector-btn-pro');
    
    botones.forEach((btn, index) => {
        // Remover clase active de todos
        btn.classList.remove('active');
        
        // Agregar clase active al botón correcto
        if (index === window.currentOdontogramaIndex) {
            btn.classList.add('active');
            console.log(`✓ Botón ${index} activado`);
        }
    });
}

function cargarOdontograma() {
    const odontogramaKey = `odontograma_${window.currentOdontogramaIndex}`;
    const odontograma = window.odontogramas[window.currentPacienteId][odontogramaKey];
    
    const fechaElement = document.getElementById('odontograma-fecha');
    if (fechaElement && odontograma.fecha) {
        const fecha = new Date(odontograma.fecha);
        fechaElement.textContent = fecha.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    }
    
    renderizarPresupuesto();
    
    const especElement = document.getElementById('odontograma-especificaciones');
    if (especElement) {
        especElement.value = odontograma.especificaciones || '';
    }
}

/**
 * PRESUPUESTO
 */
window.agregarItemPresupuesto = function() {
    const tratamientoInput = document.getElementById('presupuesto-tratamiento');
    const cantidadInput = document.getElementById('presupuesto-cantidad');
    const costoInput = document.getElementById('presupuesto-costo');
    
    if (!tratamientoInput || !cantidadInput || !costoInput) return;
    
    const tratamiento = tratamientoInput.value.trim();
    const cantidad = parseInt(cantidadInput.value) || 1;
    const costoUnitario = parseFloat(costoInput.value) || 0;
    
    if (!tratamiento || costoUnitario <= 0) {
        alert('Complete todos los campos correctamente');
        return;
    }
    
    const odontogramaKey = `odontograma_${window.currentOdontogramaIndex}`;
    const odontograma = window.odontogramas[window.currentPacienteId][odontogramaKey];
    
    const item = {
        id: Date.now(),
        tratamiento,
        cantidad,
        costoUnitario,
        total: cantidad * costoUnitario
    };
    
    odontograma.presupuesto.push(item);
    calcularTotalPresupuesto();
    
    if (typeof guardarDatos === 'function') {
        guardarDatos();
    }
    
    tratamientoInput.value = '';
    cantidadInput.value = '1';
    costoInput.value = '';
    
    renderizarPresupuesto();
};

window.eliminarItemPresupuesto = function(itemId) {
    const odontogramaKey = `odontograma_${window.currentOdontogramaIndex}`;
    const odontograma = window.odontogramas[window.currentPacienteId][odontogramaKey];
    
    odontograma.presupuesto = odontograma.presupuesto.filter(item => item.id !== itemId);
    calcularTotalPresupuesto();
    
    if (typeof guardarDatos === 'function') {
        guardarDatos();
    }
    
    renderizarPresupuesto();
};

function calcularTotalPresupuesto() {
    const odontogramaKey = `odontograma_${window.currentOdontogramaIndex}`;
    const odontograma = window.odontogramas[window.currentPacienteId][odontogramaKey];
    
    odontograma.total = odontograma.presupuesto.reduce((sum, item) => sum + item.total, 0);
}

function renderizarPresupuesto() {
    const tbody = document.getElementById('presupuesto-tbody');
    if (!tbody) return;
    
    const odontogramaKey = `odontograma_${window.currentOdontogramaIndex}`;
    const odontograma = window.odontogramas[window.currentPacienteId][odontogramaKey];
    
    if (odontograma.presupuesto.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #6b7280; padding: 10px;">Sin items</td></tr>';
        document.getElementById('presupuesto-total').textContent = '0.00';
        return;
    }
    
    tbody.innerHTML = odontograma.presupuesto.map(item => `
        <tr>
            <td>${item.cantidad}</td>
            <td>${item.tratamiento}</td>
            <td>$${item.costoUnitario.toFixed(2)}</td>
            <td style="font-weight: bold;">$${item.total.toFixed(2)}</td>
            <td><button class="btn-delete" onclick="eliminarItemPresupuesto(${item.id})">🗑️</button></td>
        </tr>
    `).join('');
    
    document.getElementById('presupuesto-total').textContent = odontograma.total.toFixed(2);
}

window.guardarEspecificaciones = function() {
    const especElement = document.getElementById('odontograma-especificaciones');
    if (!especElement) return;
    
    const odontogramaKey = `odontograma_${window.currentOdontogramaIndex}`;
    window.odontogramas[window.currentPacienteId][odontogramaKey].especificaciones = especElement.value;
    
    if (typeof guardarDatos === 'function') {
        guardarDatos();
    }
};

window.imprimirOdontograma = function() {
    console.log('🖨️ Preparando impresión optimizada...');
    
    // Guardar estado actual del canvas
    if (window.marcasCanvas && window.marcasCtx) {
        guardarDibujo();
    }
    
    // Scroll al inicio del modal
    const container = document.querySelector('.odontograma-container-simple');
    if (container) {
        container.scrollTop = 0;
    }
    
    // Agregar clase para impresión
    document.body.classList.add('printing');
    
    // Delay para aplicar estilos
    setTimeout(() => {
        window.print();
        
        // Remover clase después
        setTimeout(() => {
            document.body.classList.remove('printing');
        }, 500);
    }, 400);
};

console.log('✅ ODONTOGRAMA v4.0 CARGADO (sin conflicto localStorage)');