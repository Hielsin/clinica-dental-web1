/**
 * ========================================
 * SISTEMA DE ARCHIVOS DEL PACIENTE
 * Gestión de imágenes y PDFs (Rayos X, estudios, etc.)
 * ========================================
 */

// Almacenamiento de archivos por paciente
window.archivosPacientes = JSON.parse(localStorage.getItem('archivosPacientes')) || {};

/**
 * Abrir modal de archivos del paciente
 */
window.abrirArchivosModal = function(pacienteId) {
    console.log('Abriendo archivos del paciente:', pacienteId);
    
    // Buscar datos del paciente
    let paciente = null;
    if (typeof window.pacientes !== 'undefined' && window.pacientes) {
        paciente = window.pacientes.find(p => p.id === pacienteId);
    }
    
    if (!paciente) {
        alert('No se encontraron datos del paciente');
        return;
    }
    
    // Crear modal si no existe
    if (!document.getElementById('archivos-modal')) {
        crearArchivosModal();
    }
    
    const modal = document.getElementById('archivos-modal');
    modal.style.display = 'flex';
    
    // Actualizar header
    document.getElementById('archivos-paciente-nombre').textContent = paciente.nombre;
    
    // Cargar archivos del paciente
    cargarArchivos(pacienteId);
    
    window.currentPacienteArchivos = pacienteId;
};

/**
 * Crear modal HTML
 */
function crearArchivosModal() {
    const modalHTML = `
    <div id="archivos-modal" class="modal-archivos" style="display: none;">
        <div class="archivos-container" style="
            width: 90vw;
            max-width: 1200px;
            height: 90vh;
            max-height: 800px;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        ">
            <div class="archivos-header" style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px 25px;
                background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                color: white;
                flex-shrink: 0;
            ">
                <div>
                    <h2 style="margin: 0; font-size: 24px;">📁 ARCHIVOS DEL PACIENTE</h2>
                    <p id="archivos-paciente-nombre" style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 16px;"></p>
                </div>
                <button class="close-btn" onclick="cerrarArchivosModal()" style="
                    width: 40px;
                    height: 40px;
                    background: white;
                    color: #ef4444;
                    border: none;
                    border-radius: 50%;
                    font-size: 24px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                ">✕</button>
            </div>
            
            <div class="archivos-upload-section" style="
                padding: 20px 25px;
                background: #f0fdf4;
                border-bottom: 2px solid #bbf7d0;
                flex-shrink: 0;
            ">
                <h3 style="margin: 0 0 15px 0; color: #065f46; font-size: 18px;">📤 Cargar Nuevo Archivo</h3>
                <div class="upload-form" style="display: flex; gap: 10px; align-items: center;">
                    <input type="text" id="archivo-descripcion" placeholder="Descripción (ej: Rayos X panorámico)" style="
                        flex: 1;
                        padding: 10px;
                        border: 1px solid #d1d5db;
                        border-radius: 8px;
                        font-size: 14px;
                    ">
                    <input type="file" id="archivo-file" accept="image/*,.pdf" style="
                        flex: 1;
                        padding: 10px;
                        border: 1px solid #d1d5db;
                        border-radius: 8px;
                        font-size: 14px;
                    ">
                    <button class="btn btn-success" onclick="cargarArchivo()" style="
                        padding: 10px 20px;
                        background: #10b981;
                        color: white;
                        border: none;
                        border-radius: 8px;
                        cursor: pointer;
                        font-weight: 600;
                        transition: all 0.2s ease;
                    ">
                        ➕ Cargar
                    </button>
                </div>
                <p style="font-size: 12px; color: #6b7280; margin-top: 5px;">
                    📎 Formatos: JPG, PNG, PDF | Máximo 5MB por archivo
                </p>
            </div>
            
            <div class="archivos-grid" id="archivos-grid" style="
                flex: 1;
                overflow-y: auto;
                overflow-x: hidden;
                padding: 20px;
                background: #f3f4f6;
            ">
                <style>
                    #archivos-grid::-webkit-scrollbar {
                        width: 10px;
                    }
                    #archivos-grid::-webkit-scrollbar-track {
                        background: #e5e7eb;
                        border-radius: 5px;
                    }
                    #archivos-grid::-webkit-scrollbar-thumb {
                        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                        border-radius: 5px;
                        border: 2px solid #e5e7eb;
                    }
                    #archivos-grid::-webkit-scrollbar-thumb:hover {
                        background: linear-gradient(135deg, #059669 0%, #047857 100%);
                    }
                    
                    /* Para Firefox */
                    #archivos-grid {
                        scrollbar-width: thin;
                        scrollbar-color: #10b981 #e5e7eb;
                    }
                </style>
                <div style="text-align: center; color: #6b7280; padding: 40px;">
                    <p style="font-size: 18px; margin: 0;">📂 No hay archivos cargados</p>
                    <p style="font-size: 14px; margin: 10px 0 0 0;">Carga rayos X, estudios o documentos usando el formulario de arriba</p>
                </div>
            </div>
            
            <div class="archivos-footer" style="
                padding: 15px 25px;
                border-top: 2px solid #e5e7eb;
                display: flex;
                justify-content: flex-end;
                background: white;
                flex-shrink: 0;
            ">
                <button class="btn btn-secondary" onclick="cerrarArchivosModal()" style="
                    padding: 12px 24px;
                    background: #6b7280;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s ease;
                ">
                    ❌ Cerrar
                </button>
            </div>
        </div>
    </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

/**
 * Cerrar modal
 */
window.cerrarArchivosModal = function() {
    const modal = document.getElementById('archivos-modal');
    if (modal) {
        modal.style.display = 'none';
    }
};

/**
 * Cargar archivo
 */
window.cargarArchivo = function() {
    const descripcion = document.getElementById('archivo-descripcion').value.trim();
    const fileInput = document.getElementById('archivo-file');
    const file = fileInput.files[0];
    
    if (!descripcion) {
        alert('Por favor ingresa una descripción');
        return;
    }
    
    if (!file) {
        alert('Por favor selecciona un archivo');
        return;
    }
    
    // Validar tamaño (5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('El archivo es muy grande. Máximo 5MB');
        return;
    }
    
    // Validar tipo
    const tiposPermitidos = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!tiposPermitidos.includes(file.type)) {
        alert('Tipo de archivo no permitido. Solo JPG, PNG o PDF');
        return;
    }
    
    // Leer archivo como base64
    const reader = new FileReader();
    reader.onload = function(e) {
        const archivo = {
            id: Date.now(),
            descripcion: descripcion,
            nombre: file.name,
            tipo: file.type,
            tamaño: file.size,
            fecha: new Date().toISOString(),
            data: e.target.result
        };
        
        // Guardar archivo
        if (!window.archivosPacientes[window.currentPacienteArchivos]) {
            window.archivosPacientes[window.currentPacienteArchivos] = [];
        }
        
        window.archivosPacientes[window.currentPacienteArchivos].push(archivo);
        localStorage.setItem('archivosPacientes', JSON.stringify(window.archivosPacientes));
        
        // Limpiar form
        document.getElementById('archivo-descripcion').value = '';
        document.getElementById('archivo-file').value = '';
        
        // Recargar lista
        cargarArchivos(window.currentPacienteArchivos);
        
        alert('✅ Archivo cargado correctamente');
    };
    
    reader.readAsDataURL(file);
};

/**
 * Cargar archivos del paciente - VISTA DE LISTA
 */
function cargarArchivos(pacienteId) {
    console.log('=== CARGANDO ARCHIVOS ===');
    console.log('Paciente ID:', pacienteId);
    
    const grid = document.getElementById('archivos-grid');
    
    if (!grid) {
        console.error('❌ No se encontró el elemento archivos-grid');
        return;
    }
    
    if (!window.archivosPacientes[pacienteId] || window.archivosPacientes[pacienteId].length === 0) {
        console.log('⚠️ No hay archivos para este paciente');
        grid.innerHTML = `
            <div style="text-align: center; color: #6b7280; padding: 40px;">
                <p style="font-size: 18px; margin: 0;">📂 No hay archivos cargados</p>
                <p style="font-size: 14px; margin: 10px 0 0 0;">Carga rayos X, estudios o documentos usando el formulario de arriba</p>
            </div>
        `;
        return;
    }
    
    const archivos = window.archivosPacientes[pacienteId];
    console.log('✅ Archivos encontrados:', archivos.length);
    
    // Crear tabla de archivos estilo explorador
    const tablaHTML = `
        <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <thead>
                <tr style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white;">
                    <th style="padding: 12px 15px; text-align: left; font-size: 13px; font-weight: 600; border-bottom: 2px solid #047857;">
                        <span style="margin-right: 8px;">📄</span> NOMBRE DEL ARCHIVO
                    </th>
                    <th style="padding: 12px 15px; text-align: left; font-size: 13px; font-weight: 600; width: 180px; border-bottom: 2px solid #047857;">
                        📅 FECHA
                    </th>
                    <th style="padding: 12px 15px; text-align: left; font-size: 13px; font-weight: 600; width: 100px; border-bottom: 2px solid #047857;">
                        📦 TAMAÑO
                    </th>
                    <th style="padding: 12px 15px; text-align: center; font-size: 13px; font-weight: 600; width: 200px; border-bottom: 2px solid #047857;">
                        ⚙️ ACCIONES
                    </th>
                </tr>
            </thead>
            <tbody>
                ${archivos.map((archivo, index) => {
                    const fecha = new Date(archivo.fecha).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                    
                    const tamaño = archivo.tamaño > 1024 * 1024 
                        ? (archivo.tamaño / (1024 * 1024)).toFixed(2) + ' MB'
                        : (archivo.tamaño / 1024).toFixed(1) + ' KB';
                    
                    const icono = archivo.tipo === 'application/pdf' ? '📄' : '🖼️';
                    const tipoTexto = archivo.tipo === 'application/pdf' ? 'PDF' : 'Imagen';
                    const colorFondo = index % 2 === 0 ? '#ffffff' : '#f9fafb';
                    
                    return `
                        <tr style="background: ${colorFondo}; border-bottom: 1px solid #e5e7eb; transition: all 0.2s ease;"
                            onmouseover="this.style.background='#f0fdf4'"
                            onmouseout="this.style.background='${colorFondo}'">
                            
                            <!-- Nombre del archivo -->
                            <td style="padding: 12px 15px;">
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <span style="font-size: 24px;">${icono}</span>
                                    <div>
                                        <div style="font-weight: 600; color: #1f2937; font-size: 14px;">
                                            ${archivo.descripcion}
                                        </div>
                                        <div style="color: #6b7280; font-size: 12px; margin-top: 2px;">
                                            ${archivo.nombre} • ${tipoTexto}
                                        </div>
                                    </div>
                                </div>
                            </td>
                            
                            <!-- Fecha -->
                            <td style="padding: 12px 15px; color: #4b5563; font-size: 13px;">
                                ${fecha}
                            </td>
                            
                            <!-- Tamaño -->
                            <td style="padding: 12px 15px; color: #6b7280; font-size: 13px; font-weight: 500;">
                                ${tamaño}
                            </td>
                            
                            <!-- Acciones -->
                            <td style="padding: 8px 15px;">
                                <div style="display: flex; gap: 6px; justify-content: center;">
                                    <button onclick="window.verArchivo(${archivo.id})" 
                                            style="padding: 6px 12px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; transition: all 0.2s;"
                                            onmouseover="this.style.background='#2563eb'"
                                            onmouseout="this.style.background='#3b82f6'"
                                            title="Ver archivo">
                                        👁️ Ver
                                    </button>
                                    
                                    <button onclick="window.descargarArchivo(${archivo.id})" 
                                            style="padding: 6px 12px; background: #10b981; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; transition: all 0.2s;"
                                            onmouseover="this.style.background='#059669'"
                                            onmouseout="this.style.background='#10b981'"
                                            title="Descargar">
                                        💾
                                    </button>
                                    
                                    <button onclick="window.eliminarArchivo(${archivo.id})" 
                                            style="padding: 6px 12px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; transition: all 0.2s;"
                                            onmouseover="this.style.background='#dc2626'"
                                            onmouseout="this.style.background='#ef4444'"
                                            title="Eliminar">
                                        🗑️
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
    
    grid.innerHTML = tablaHTML;
    console.log('✅ Lista de archivos cargada con', archivos.length, 'archivos');
}

/**
 * Ver archivo en modal o nueva ventana
 */
window.verArchivo = function(archivoId) {
    const archivos = window.archivosPacientes[window.currentPacienteArchivos];
    const archivo = archivos.find(a => a.id === archivoId);
    
    if (!archivo) {
        alert('Archivo no encontrado');
        return;
    }
    
    console.log('Abriendo archivo:', archivo.descripcion);
    
    // Crear modal de visualización
    const existingModal = document.getElementById('viewer-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const viewerHTML = `
        <div id="viewer-modal" style="display: flex; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.95); z-index: 99999; align-items: center; justify-content: center;">
            <div style="position: relative; width: 95%; height: 95%; background: white; border-radius: 10px; overflow: hidden; display: flex; flex-direction: column;">
                <div style="padding: 15px; background: #1f2937; color: white; display: flex; justify-content: space-between; align-items: center;">
                    <h3 style="margin: 0; font-size: 18px;">📄 ${archivo.descripcion}</h3>
                    <div style="display: flex; gap: 10px;">
                        <button onclick="descargarArchivo(${archivo.id})" style="padding: 8px 16px; background: #10b981; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600;">
                            💾 Descargar
                        </button>
                        <button onclick="cerrarViewer()" style="padding: 8px 16px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600;">
                            ✕ Cerrar
                        </button>
                    </div>
                </div>
                <div style="flex: 1; overflow: auto; display: flex; align-items: center; justify-content: center; background: #f3f4f6;">
                    ${archivo.tipo === 'application/pdf' 
                        ? `<iframe src="${archivo.data}" style="width: 100%; height: 100%; border: none;"></iframe>`
                        : `<img src="${archivo.data}" style="max-width: 100%; max-height: 100%; object-fit: contain;">`
                    }
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', viewerHTML);
};

/**
 * Cerrar viewer
 */
window.cerrarViewer = function() {
    const viewer = document.getElementById('viewer-modal');
    if (viewer) {
        viewer.remove();
    }
};

/**
 * Descargar archivo
 */
window.descargarArchivo = function(archivoId) {
    const archivos = window.archivosPacientes[window.currentPacienteArchivos];
    const archivo = archivos.find(a => a.id === archivoId);
    
    if (!archivo) {
        alert('Archivo no encontrado');
        return;
    }
    
    console.log('Descargando archivo:', archivo.nombre);
    
    try {
        // Crear elemento <a> temporal
        const link = document.createElement('a');
        link.href = archivo.data;
        link.download = archivo.nombre;
        link.style.display = 'none';
        
        // Agregar al DOM, hacer click, y eliminar
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('✅ Descarga iniciada');
        
        // Mostrar notificación
        mostrarNotificacion('✅ Descarga iniciada: ' + archivo.nombre, 'success');
    } catch (error) {
        console.error('Error al descargar:', error);
        alert('Error al descargar el archivo');
    }
};

/**
 * Mostrar notificación temporal
 */
function mostrarNotificacion(mensaje, tipo = 'info') {
    const colores = {
        success: '#10b981',
        error: '#ef4444',
        info: '#0ea5e9'
    };
    
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colores[tipo]};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 100000;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    notif.textContent = mensaje;
    
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

/**
 * Eliminar archivo
 */
window.eliminarArchivo = function(archivoId) {
    if (!confirm('¿Eliminar este archivo?')) return;
    
    window.archivosPacientes[window.currentPacienteArchivos] = 
        window.archivosPacientes[window.currentPacienteArchivos].filter(a => a.id !== archivoId);
    
    localStorage.setItem('archivosPacientes', JSON.stringify(window.archivosPacientes));
    
    cargarArchivos(window.currentPacienteArchivos);
};

console.log('📁 Sistema de archivos del paciente cargado');