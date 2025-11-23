// ================================================
// DENTALPRO - APLICACIÓN PRINCIPAL
// ================================================

// ✅ DECLARAR VARIABLES GLOBALES UNA SOLA VEZ
let modalActual = '';
let editandoId = null;
let pacientes = [];
let citas = [];
let tratamientos = [];
let facturas = [];
let odontogramas = {};

const STORAGE_LIMIT = 5 * 1024 * 1024;

window.onload = function() {
    console.log('🚀 Iniciando DentalPro...');
    inicializarLogin();
    verificarSesion();
};

function cargarDatos() {
    if (!usuarioActual) {
        console.log('⚠️ cargarDatos: No hay usuario activo');
        return;
    }
    
    const userDataKey = `user_${usuarioActual.id}_data`;
    console.log('📂 Cargando datos del usuario:', userDataKey);
    
    const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
    
    pacientes = userData.pacientes || [];
    citas = userData.citas || [];
    tratamientos = userData.tratamientos || [];
    facturas = userData.facturas || [];
    odontogramas = userData.odontogramas || {};
    
    window.pacientes = pacientes;
    window.citas = citas;
    window.tratamientos = tratamientos;
    window.facturas = facturas;
    window.odontogramas = odontogramas;
    
    console.log('✅ Datos cargados:');
    console.log('   📋 Pacientes:', pacientes.length);
    console.log('   📅 Citas:', citas.length);
    console.log('   🦷 Tratamientos:', tratamientos.length);
    console.log('   💰 Facturas:', facturas.length);
}

function guardarDatos() {
    if (!usuarioActual) {
        console.log('⚠️ guardarDatos: No hay usuario activo');
        return false;
    }
    
    const userDataKey = `user_${usuarioActual.id}_data`;
    
    console.log('💾 guardarDatos() - Guardando datos del usuario:', userDataKey);
    console.log('   📋 Pacientes a guardar:', pacientes.length);
    console.log('   📅 Citas a guardar:', citas.length);
    console.log('   🦷 Tratamientos a guardar:', tratamientos.length);
    console.log('   💰 Facturas a guardar:', facturas.length);
    
    const userData = {
        pacientes: pacientes,
        citas: citas,
        tratamientos: tratamientos,
        facturas: facturas,
        odontogramas: odontogramas
    };
    
    try {
        localStorage.setItem(userDataKey, JSON.stringify(userData));
        
        const verificacion = JSON.parse(localStorage.getItem(userDataKey));
        console.log('✅ Datos guardados correctamente');
        console.log('   📅 Citas verificadas en storage:', verificacion.citas.length);
        
        return true;
    } catch (e) {
        console.error('❌ Error al guardar:', e);
        alert('Error al guardar datos: ' + e.message);
        return false;
    }
}

function cambiarTab(tab, event) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    const tabElement = document.getElementById(tab + '-tab');
    if (tabElement) tabElement.classList.add('active');

    document.querySelectorAll('.menu-item').forEach(btn => btn.classList.remove('active'));
    if (event && event.target) event.target.classList.add('active');

    const titles = {
        'dashboard': 'Panel de Control',
    'patients': 'Gestión de Pacientes',
    'appointments': 'Agenda de Citas',
    'treatments': 'Historial de Tratamientos',
    'invoicing': 'Facturación y Pagos',
    'backup': 'Respaldo de Datos',
    'about': 'Acerca de D´JULIACA'
    };
    
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) pageTitle.textContent = titles[tab] || 'DentalPro';
    
    if (tab === 'dashboard') actualizarDashboard();
    if (tab === 'patients') mostrarPacientes();
    if (tab === 'appointments') mostrarCitas();
    if (tab === 'treatments') mostrarTratamientos();
    if (tab === 'invoicing') mostrarFacturacion();
}

// ✅ ÚNICA FUNCIÓN guardarFormulario - DETECCIÓN CORRECTA
function guardarFormulario(e) {
    e.preventDefault();
    
    console.log('📝 guardarFormulario() llamada');
    
    // Detectar qué tipo de formulario es
    const citaPaciente = document.getElementById('cita-paciente');
    const tratamientoPaciente = document.getElementById('tratamiento-paciente');
    
    if (citaPaciente) {
        console.log('✅ Es formulario de CITA');
        guardarCita(e);
        return;
    }
    
    if (tratamientoPaciente) {
        console.log('✅ Es formulario de TRATAMIENTO');
        guardarTratamiento(e);
        return;
    }
    
    // Si no es cita ni tratamiento, usar el sistema antiguo
    console.log('⚠️ Formulario genérico, modalActual:', modalActual);
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    if (modalActual === 'patient') {
        if (editandoId) {
            actualizarPaciente(editandoId, data);
        } else {
            agregarPaciente(data);
        }
        cerrarModal();
    } else if (modalActual === 'appointment') {
        if (editandoId) {
            actualizarCita(editandoId, data);
        } else {
            agregarCita(data);
        }
        cerrarModal();
    } else if (modalActual === 'treatment') {
        agregarTratamiento(data);
        cerrarModal();
    } else if (modalActual === 'invoice') {
        if (editandoId) {
            actualizarFactura(editandoId, data);
        } else {
            agregarFactura(data);
        }
        cerrarModal();
    }
}

window.guardarFormulario = guardarFormulario;

function actualizarDashboard() {
    const totalPatientsEl = document.getElementById('total-patients');
    const totalTreatmentsEl = document.getElementById('total-treatments');
    const todayAppointmentsEl = document.getElementById('today-appointments');
    const totalRevenueEl = document.getElementById('total-revenue');
    
    if (totalPatientsEl) totalPatientsEl.textContent = pacientes.length;
    if (totalTreatmentsEl) totalTreatmentsEl.textContent = tratamientos.length;
    
    const hoy = new Date().toISOString().split('T')[0];
    const citasHoy = citas.filter(c => c.fecha === hoy);
    if (todayAppointmentsEl) todayAppointmentsEl.textContent = citasHoy.length;
    
    // ✅ SINCRONIZAR FACTURAS ANTES DE CALCULAR INGRESOS
    if (typeof sincronizarFacturasConTratamientos === 'function') {
        sincronizarFacturasConTratamientos();
    }
    
    const totalIngresos = calcularIngresosTotales();
    if (totalRevenueEl) {
        totalRevenueEl.textContent = 'S/ ' + totalIngresos.toLocaleString('es-ES', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
    
    // ✅ HACER LAS TARJETAS CLICABLES
    hacerTarjetasClicables();
    
    const lista = document.getElementById('today-appointments-list');
    if (lista) {
        if (citasHoy.length === 0) {
            lista.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📅</div>
                    <h3>No hay citas para hoy</h3>
                </div>
            `;
        } else {
            lista.innerHTML = '<table><thead><tr><th>Paciente</th><th>Hora</th><th>Motivo</th><th>Estado</th></tr></thead><tbody>' +
                citasHoy.map(cita => {
                    const paciente = pacientes.find(p => p.id === cita.pacienteId);
                    return `
                        <tr>
                            <td><strong>${paciente ? paciente.nombre : 'N/A'}</strong></td>
                            <td>${cita.hora}</td>
                            <td>${cita.motivo}</td>
                            <td><span class="badge badge-${obtenerBadgeEstado(cita.estado)}">${cita.estado}</span></td>
                        </tr>
                    `;
                }).join('') + '</tbody></table>';
        }
    }
}
// ✅ NUEVA FUNCIÓN PARA HACER TARJETAS CLICABLES
function hacerTarjetasClicables() {
    // Obtener todas las tarjetas de estadísticas
    const statCards = document.querySelectorAll('.stat-card');
    
    statCards.forEach((card, index) => {
        // Agregar cursor pointer para indicar que es clicable
        card.style.cursor = 'pointer';
        card.style.transition = 'transform 0.2s ease, box-shadow 0.2s ease';
        
        // Efecto hover
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '';
        });
        
        // Click handler según el índice
        card.addEventListener('click', function() {
            switch(index) {
                case 0: // Total Pacientes
                    cambiarTab('patients');
                    // Activar el botón del menú
                    document.querySelectorAll('.menu-item').forEach(btn => btn.classList.remove('active'));
                    document.querySelectorAll('.menu-item')[1].classList.add('active');
                    break;
                case 1: // Citas Hoy
                    cambiarTab('appointments');
                    document.querySelectorAll('.menu-item').forEach(btn => btn.classList.remove('active'));
                    document.querySelectorAll('.menu-item')[2].classList.add('active');
                    break;
                case 2: // Tratamientos
                    cambiarTab('treatments');
                    document.querySelectorAll('.menu-item').forEach(btn => btn.classList.remove('active'));
                    document.querySelectorAll('.menu-item')[3].classList.add('active');
                    break;
                case 3: // Ingresos
                    cambiarTab('invoicing');
                    document.querySelectorAll('.menu-item').forEach(btn => btn.classList.remove('active'));
                    document.querySelectorAll('.menu-item')[4].classList.add('active');
                    break;
            }
        });
    });
}

// Exportar la nueva función
window.hacerTarjetasClicables = hacerTarjetasClicables;

function abrirModal(tipo, id = null) {
    modalActual = tipo;
    editandoId = id;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const fields = document.getElementById('form-fields');
    
    if (!modal || !title || !fields) return;
    
    let item = null;
    if (id) {
        if (tipo === 'patient') item = obtenerPaciente(id);
        else if (tipo === 'appointment') item = obtenerCita(id);
        else if (tipo === 'treatment') item = obtenerTratamiento(id);
        else if (tipo === 'invoice') item = obtenerFactura(id);
    }
    
    const titles = {
        'patient': 'Paciente',
        'appointment': 'Cita',
        'treatment': 'Tratamiento',
        'invoice': 'Factura'
    };
    
    title.textContent = (id ? 'Editar' : 'Nuevo') + ' ' + titles[tipo];
    fields.innerHTML = obtenerCamposFormulario(tipo, item);
    modal.classList.add('active');
}

function cerrarModal() {
    const modal = document.getElementById('modal');
    const form = document.getElementById('modal-form');
    
    if (modal) modal.classList.remove('active');
    if (form) form.reset();
    
    modalActual = '';
    editandoId = null;
}

function obtenerCamposFormulario(tipo, item) {
    if (tipo === 'patient') return obtenerCamposPaciente(item);
    if (tipo === 'appointment') return obtenerCamposCita(item);
    if (tipo === 'treatment') return obtenerCamposTratamiento(item);
    if (tipo === 'invoice') return obtenerCamposFactura(item);
    return '';
}

function obtenerCamposCita(item = null) {
    return `
        <div class="form-group">
            <label>Paciente <span class="required">*</span></label>
            <select name="pacienteId" required>
                <option value="">Seleccionar...</option>
                ${pacientes.map(p => `
                    <option value="${p.id}" ${item && item.pacienteId === p.id ? 'selected' : ''}>
                        ${p.nombre}
                    </option>
                `).join('')}
            </select>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Fecha <span class="required">*</span></label>
                <input type="date" name="fecha" value="${item?.fecha || ''}" required>
            </div>
            <div class="form-group">
                <label>Hora <span class="required">*</span></label>
                <input type="time" name="hora" value="${item?.hora || ''}" required>
            </div>
        </div>
        <div class="form-group">
            <label>Motivo <span class="required">*</span></label>
            <textarea name="motivo" rows="3" required>${item?.motivo || ''}</textarea>
        </div>
        <div class="form-group">
            <label>Estado <span class="required">*</span></label>
            <select name="estado" required>
                <option value="pendiente" ${item?.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
                <option value="confirmada" ${item?.estado === 'confirmada' ? 'selected' : ''}>Confirmada</option>
                <option value="completada" ${item?.estado === 'completada' ? 'selected' : ''}>Completada</option>
                <option value="cancelada" ${item?.estado === 'cancelada' ? 'selected' : ''}>Cancelada</option>
            </select>
        </div>
    `;
}

function obtenerCamposTratamiento(item = null) {
    return `
        <div class="form-group">
            <label>Paciente <span class="required">*</span></label>
            <select name="pacienteId" required>
                <option value="">Seleccionar...</option>
                ${pacientes.map(p => `
                    <option value="${p.id}" ${item && item.pacienteId === p.id ? 'selected' : ''}>
                        ${p.nombre}
                    </option>
                `).join('')}
            </select>
        </div>
        <div class="form-group">
            <label>Fecha <span class="required">*</span></label>
            <input type="date" name="fecha" value="${item?.fecha || new Date().toISOString().split('T')[0]}" required>
        </div>
        <div class="form-group">
            <label>Tipo <span class="required">*</span></label>
            <select name="tipo" required>
                <option value="">Seleccionar...</option>
                <option value="Limpieza" ${item?.tipo === 'Limpieza' ? 'selected' : ''}>Limpieza</option>
                <option value="Extracción" ${item?.tipo === 'Extracción' ? 'selected' : ''}>Extracción</option>
                <option value="Endodoncia" ${item?.tipo === 'Endodoncia' ? 'selected' : ''}>Endodoncia</option>
                <option value="Ortodoncia" ${item?.tipo === 'Ortodoncia' ? 'selected' : ''}>Ortodoncia</option>
                <option value="Restauración" ${item?.tipo === 'Restauración' ? 'selected' : ''}>Restauración</option>
            </select>
        </div>
        <div class="form-group full-width">
            <label>Diagnóstico <span class="required">*</span></label>
            <textarea name="diagnostico" rows="2" required>${item?.diagnostico || ''}</textarea>
        </div>
        <div class="form-group full-width">
            <label>Descripción <span class="required">*</span></label>
            <textarea name="descripcion" rows="3" required>${item?.descripcion || ''}</textarea>
        </div>
        <div class="form-group full-width">
            <label>Notas</label>
            <textarea name="notas" rows="2">${item?.notas || ''}</textarea>
        </div>
    `;
}

function obtenerCamposFactura(item = null) {
    return `
        <div class="form-group">
            <label>Paciente <span class="required">*</span></label>
            <select name="pacienteId" required>
                <option value="">Seleccionar...</option>
                ${pacientes.map(p => `
                    <option value="${p.id}" ${item && item.pacienteId === p.id ? 'selected' : ''}>
                        ${p.nombre}
                    </option>
                `).join('')}
            </select>
        </div>
        <div class="form-group">
            <label>Fecha <span class="required">*</span></label>
            <input type="date" name="fecha" value="${item?.fecha || new Date().toISOString().split('T')[0]}" required>
        </div>
        <div class="form-group full-width">
            <label>Concepto <span class="required">*</span></label>
            <input type="text" name="concepto" value="${item?.concepto || ''}" required>
        </div>
        <div class="form-group">
            <label>Monto <span class="required">*</span></label>
            <input type="number" name="monto" step="0.01" min="0" value="${item?.monto || ''}" required>
        </div>
        <div class="form-group">
            <label>Estado <span class="required">*</span></label>
            <select name="estado" required>
                <option value="pendiente" ${item?.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
                <option value="pagado" ${item?.estado === 'pagado' ? 'selected' : ''}>Pagado</option>
            </select>
        </div>
    `;
}

function obtenerCita(id) {
    return citas.find(c => c.id === id);
}

function agregarCita(data) {
    data.id = Date.now();
    data.pacienteId = parseInt(data.pacienteId);
    citas.push(data);
    window.citas = citas;
    guardarDatos();
    mostrarCitas();
    actualizarDashboard();
    mostrarNotificacion('✅ Cita agregada', 'success');
}

function actualizarCita(id, data) {
    const index = citas.findIndex(c => c.id === id);
    if (index !== -1) {
        data.pacienteId = parseInt(data.pacienteId);
        citas[index] = { ...data, id: id };
        window.citas = citas;
        guardarDatos();
        mostrarCitas();
        actualizarDashboard();
        mostrarNotificacion('✅ Cita actualizada', 'success');
    }
}

function eliminarCita(id) {
    if (!confirm('¿Eliminar esta cita?')) return;
    citas = citas.filter(c => c.id !== id);
    window.citas = citas;
    guardarDatos();
    mostrarCitas();
    actualizarDashboard();
    mostrarNotificacion('✅ Cita eliminada', 'success');
}

function obtenerTratamiento(id) {
    return tratamientos.find(t => t.id === id);
}

function agregarTratamiento(data) {
    data.id = Date.now();
    data.pacienteId = parseInt(data.pacienteId);
    tratamientos.push(data);
    window.tratamientos = tratamientos;
    guardarDatos();
    mostrarTratamientos();
    actualizarDashboard();
    mostrarNotificacion('✅ Tratamiento agregado', 'success');
}

function eliminarTratamiento(id) {
    if (!confirm('¿Eliminar este tratamiento?')) return;
    tratamientos = tratamientos.filter(t => t.id !== id);
    window.tratamientos = tratamientos;
    guardarDatos();
    mostrarTratamientos();
    actualizarDashboard();
    mostrarNotificacion('✅ Tratamiento eliminado', 'success');
}

function obtenerFactura(id) {
    return facturas.find(f => f.id === id);
}

function agregarFactura(data) {
    data.id = Date.now();
    data.pacienteId = parseInt(data.pacienteId);
    data.monto = parseFloat(data.monto);
    facturas.push(data);
    window.facturas = facturas;
    guardarDatos();
    mostrarFacturacion();
    actualizarDashboard();
    mostrarNotificacion('✅ Factura agregada', 'success');
}

function actualizarFactura(id, data) {
    const index = facturas.findIndex(f => f.id === id);
    if (index !== -1) {
        data.pacienteId = parseInt(data.pacienteId);
        data.monto = parseFloat(data.monto);
        facturas[index] = { ...data, id: id };
        window.facturas = facturas;
        guardarDatos();
        mostrarFacturacion();
        actualizarDashboard();
        mostrarNotificacion('✅ Factura actualizada', 'success');
    }
}

function eliminarFactura(id) {
    if (!confirm('¿Eliminar esta factura?')) return;
    facturas = facturas.filter(f => f.id !== id);
    window.facturas = facturas;
    guardarDatos();
    mostrarFacturacion();
    actualizarDashboard();
    mostrarNotificacion('✅ Factura eliminada', 'success');
}

function editarItem(tipo, id) {
    abrirModal(tipo, id);
}

function eliminarItem(tipo, id) {
    if (tipo === 'patient') eliminarPaciente(id);
    else if (tipo === 'appointment') eliminarCita(id);
    else if (tipo === 'treatment') eliminarTratamiento(id);
    else if (tipo === 'invoice') eliminarFactura(id);
}

function exportarDatos() {
    try {
        const datos = {
            version: '1.0.0',
            usuario: usuarioActual.nombre,
            pacientes: pacientes,
            citas: citas,
            tratamientos: tratamientos,
            facturas: facturas,
            odontogramas: odontogramas,
            fechaExportacion: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(datos, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `respaldo-dentalpro-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        mostrarNotificacion('✅ Datos exportados', 'success');
    } catch (error) {
        mostrarNotificacion('❌ Error al exportar', 'error');
    }
}

function importarDatos() {
    const fileInput = document.getElementById('import-file');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Selecciona un archivo');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const datos = JSON.parse(e.target.result);
            
            if (!datos || !Array.isArray(datos.pacientes)) {
                throw new Error('Archivo inválido');
            }
            
            if (!confirm(`Importar ${datos.pacientes.length} pacientes?`)) {
                return;
            }
            
            pacientes = datos.pacientes || [];
            citas = datos.citas || [];
            tratamientos = datos.tratamientos || [];
            facturas = datos.facturas || [];
            odontogramas = datos.odontogramas || {};
            
            window.pacientes = pacientes;
            window.citas = citas;
            window.tratamientos = tratamientos;
            window.facturas = facturas;
            window.odontogramas = odontogramas;
            
            guardarDatos();
            actualizarDashboard();
            mostrarPacientes();
            
            mostrarNotificacion('✅ Datos importados', 'success');
            fileInput.value = '';
            
        } catch (error) {
            alert('Error al importar: ' + error.message);
        }
    };
    
    reader.readAsText(file);
}

function calcularIngresosTotales() {
    console.log('💰 Calculando ingresos totales...');
    
    // Opción 1: Calcular desde facturas
    let ingresosDesdeFact = 0;
    if (facturas && facturas.length > 0) {
        ingresosDesdeFact = facturas.reduce((sum, f) => sum + (parseFloat(f.pagado) || 0), 0);
        console.log('   Desde facturas:', ingresosDesdeFact);
    }
    
    // Opción 2: Calcular directamente desde tratamientos (más confiable)
    let ingresosDesdeTrat = 0;
    if (tratamientos && tratamientos.length > 0) {
        ingresosDesdeTrat = tratamientos.reduce((sum, t) => sum + (parseFloat(t.aCuenta) || 0), 0);
        console.log('   Desde tratamientos:', ingresosDesdeTrat);
    }
    
    // Usar el mayor de los dos (por si hay desincronización)
    const total = Math.max(ingresosDesdeFact, ingresosDesdeTrat);
    console.log('   Total final:', total);
    
    return total;
}

function mostrarAgenda() {
    if (typeof mostrarCitas === 'function') {
        mostrarCitas();
    } else {
        console.error('❌ mostrarCitas no está definida');
    }
}

function obtenerBadgeEstado(estado) {
    const badges = {
        'confirmada': 'success',
        'pendiente': 'warning',
        'cancelada': 'danger',
        'completada': 'info',
        'pagado': 'success'
    };
    return badges[estado] || 'warning';
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    const notif = document.createElement('div');
    const color = tipo === 'success' ? '#10b981' : tipo === 'error' ? '#ef4444' : '#0ea5e9';
    
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${color};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 100000;
        animation: slideIn 0.3s ease;
    `;
    
    notif.textContent = mensaje;
    document.body.appendChild(notif);
    
    setTimeout(() => notif.remove(), 3000);
}

document.addEventListener('click', function(e) {
    const modal = document.getElementById('modal');
    if (e.target === modal) cerrarModal();
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') cerrarModal();
});

window.guardarDatos = guardarDatos;
window.cargarDatos = cargarDatos;
window.cambiarTab = cambiarTab;
window.abrirModal = abrirModal;
window.cerrarModal = cerrarModal;
window.exportarDatos = exportarDatos;
window.importarDatos = importarDatos;
window.editarItem = editarItem;
window.eliminarItem = eliminarItem;
window.actualizarDashboard = actualizarDashboard;
window.mostrarAgenda = mostrarAgenda;

console.log('✅ App cargada correctamente');