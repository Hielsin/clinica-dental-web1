// ================================================
// GESTIÓN DE TRATAMIENTOS - VERSIÓN FUNCIONAL
// ================================================

function mostrarTratamientos() {
    console.log('📋 Mostrando tratamientos, total:', tratamientos.length);
    
    const container = document.getElementById('treatments-list');
    if (!container) {
        console.error('❌ No se encontró el contenedor treatments-list');
        return;
    }
    
    container.innerHTML = '';
    
    if (tratamientos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <h3>No hay tratamientos registrados</h3>
                <p>Comienza registrando el primer tratamiento</p>
            </div>
        `;
        return;
    }
    
    // Agrupar por paciente
    const tratamientosPorPaciente = {};
    tratamientos.forEach(tratamiento => {
        if (!tratamientosPorPaciente[tratamiento.pacienteId]) {
            tratamientosPorPaciente[tratamiento.pacienteId] = [];
        }
        tratamientosPorPaciente[tratamiento.pacienteId].push(tratamiento);
    });
    
    Object.keys(tratamientosPorPaciente).forEach(pacienteId => {
        const paciente = pacientes.find(p => String(p.id) === String(pacienteId));
        const tratamientosPaciente = tratamientosPorPaciente[pacienteId];
        
        const card = document.createElement('div');
        card.className = 'card';
        card.style.marginBottom = '20px';
        
        const total = tratamientosPaciente.reduce((sum, t) => sum + (parseFloat(t.costoTotal) || 0), 0);
        const pagado = tratamientosPaciente.reduce((sum, t) => sum + (parseFloat(t.aCuenta) || 0), 0);
        const saldo = total - pagado;
        
        card.innerHTML = `
            <div class="card-header" style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border-radius: 10px; margin-bottom: 15px;">
                <div>
                    <h3 class="card-title" style="color: #1e40af; margin-bottom: 5px;">
                        ${paciente ? paciente.nombre : 'Paciente no encontrado'}
                    </h3>
                    <p style="color: #6b7280; font-size: 14px; margin: 0;">
                        DNI: ${paciente ? paciente.dni : 'N/A'} | Tel: ${paciente ? paciente.telefono : 'N/A'}
                    </p>
                </div>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <div style="text-align: right;">
                        <div style="font-size: 12px; color: #6b7280;">Total</div>
                        <div style="font-size: 20px; font-weight: 700; color: #1e40af;">S/ ${total.toFixed(2)}</div>
                    </div>
                    <button class="btn btn-primary btn-small" onclick="abrirModalTratamiento('${pacienteId}')">
                        ➕ Nuevo Tratamiento
                    </button>
                </div>
            </div>
            
            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead style="background: #0ea5e9; color: white;">
                        <tr>
                            <th style="padding: 12px; text-align: left; font-size: 13px;">FECHA</th>
                            <th style="padding: 12px; text-align: left; font-size: 13px;">TRATAMIENTO REALIZADO</th>
                            <th style="padding: 12px; text-align: center; font-size: 13px;">COSTO TOTAL</th>
                            <th style="padding: 12px; text-align: center; font-size: 13px;">A/CUENTA</th>
                            <th style="padding: 12px; text-align: center; font-size: 13px;">SALDO</th>
                            <th style="padding: 12px; text-align: center; font-size: 13px;">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tratamientosPaciente.map(tratamiento => {
                            const saldoTratamiento = (parseFloat(tratamiento.costoTotal) || 0) - (parseFloat(tratamiento.aCuenta) || 0);
                            return `
                                <tr style="border-bottom: 1px solid #e5e7eb;">
                                    <td style="padding: 12px; font-size: 14px;">${formatDateTratamiento(tratamiento.fecha)}</td>
                                    <td style="padding: 12px; font-size: 14px;">
                                        <strong>${tratamiento.descripcion}</strong>
                                        ${tratamiento.notas ? `<br><small style="color: #6b7280;">${tratamiento.notas}</small>` : ''}
                                    </td>
                                    <td style="padding: 12px; text-align: center; font-size: 14px;">
                                        <span style="background: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 20px; font-weight: 600;">
                                            S/ ${(parseFloat(tratamiento.costoTotal) || 0).toFixed(2)}
                                        </span>
                                    </td>
                                    <td style="padding: 12px; text-align: center; font-size: 14px;">
                                        <span style="background: #d1fae5; color: #065f46; padding: 4px 12px; border-radius: 20px; font-weight: 600;">
                                            S/ ${(parseFloat(tratamiento.aCuenta) || 0).toFixed(2)}
                                        </span>
                                    </td>
                                    <td style="padding: 12px; text-align: center; font-size: 14px;">
                                        <span style="background: ${saldoTratamiento > 0 ? '#fee2e2' : '#d1fae5'}; 
                                                     color: ${saldoTratamiento > 0 ? '#991b1b' : '#065f46'}; 
                                                     padding: 4px 12px; border-radius: 20px; font-weight: 600;">
                                            S/ ${saldoTratamiento.toFixed(2)}
                                        </span>
                                    </td>
                                    <td style="padding: 12px; text-align: center;">
                                        <button class="btn btn-small btn-danger" onclick="eliminarTratamientoDirecto('${tratamiento.id}')" title="Eliminar">
                                            🗑️
                                        </button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                    <tfoot style="background: #fef3c7; font-weight: 700;">
                        <tr>
                            <td colspan="2" style="padding: 15px; font-size: 15px;">TOTALES</td>
                            <td style="padding: 15px; text-align: center; font-size: 15px; color: #92400e;">
                                S/ ${total.toFixed(2)}
                            </td>
                            <td style="padding: 15px; text-align: center; font-size: 15px; color: #065f46;">
                                S/ ${pagado.toFixed(2)}
                            </td>
                            <td style="padding: 15px; text-align: center; font-size: 15px; color: ${saldo > 0 ? '#991b1b' : '#065f46'};">
                                S/ ${saldo.toFixed(2)}
                            </td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
        
        container.appendChild(card);
    });
    
    actualizarContadorTratamientos();
}

function abrirModalTratamiento(pacienteId = null) {
    console.log('🔓 Abriendo modal de tratamiento');
    console.log('   pacienteId recibido:', pacienteId, 'tipo:', typeof pacienteId);
    
    const modalTitle = document.getElementById('modal-title');
    const formFields = document.getElementById('form-fields');
    const modal = document.getElementById('modal');
    
    if (!modalTitle || !formFields || !modal) {
        console.error('❌ Elementos del modal no encontrados');
        return;
    }
    
    modalTitle.textContent = 'Nuevo Tratamiento';
    
    // ✅ VERIFICACIÓN ESTRICTA MUY MEJORADA
    const tienePacienteValido = pacienteId !== null && 
                                pacienteId !== undefined && 
                                pacienteId !== '' && 
                                pacienteId !== 'null' && 
                                pacienteId !== 'undefined';
    
    console.log('   ¿Tiene paciente válido?', tienePacienteValido);
    
    const selectDisabled = tienePacienteValido ? 'disabled' : '';
    console.log('   Select disabled:', selectDisabled);
    
    formFields.innerHTML = `
        <div class="form-group">
            <label>Paciente <span class="required">*</span></label>
            <select id="tratamiento-paciente" required ${selectDisabled}>
                <option value="">Seleccionar paciente...</option>
                ${pacientes.map(p => `
                    <option value="${p.id}" ${tienePacienteValido && String(pacienteId) === String(p.id) ? 'selected' : ''}>
                        ${p.nombre} - ${p.dni}
                    </option>
                `).join('')}
            </select>
            ${tienePacienteValido ? `<input type="hidden" id="tratamiento-paciente-hidden" value="${pacienteId}">` : ''}
        </div>
        
        <div class="form-group">
            <label>Fecha <span class="required">*</span></label>
            <input type="date" id="tratamiento-fecha" value="${new Date().toISOString().split('T')[0]}" required>
        </div>
        
        <div class="form-group full-width">
            <label>Tratamiento Realizado <span class="required">*</span></label>
            <input type="text" id="tratamiento-descripcion" placeholder="Ej: Limpieza dental, Extracción, etc." required>
        </div>
        
        <div class="form-group">
            <label>Costo Total <span class="required">*</span></label>
            <input type="number" id="tratamiento-costo" step="0.01" min="0" placeholder="0.00" value="0" required>
        </div>
        
        <div class="form-group">
            <label>A/Cuenta (Pagado) <span class="required">*</span></label>
            <input type="number" id="tratamiento-acuenta" step="0.01" min="0" placeholder="0.00" value="0" required>
        </div>
        
        <div class="form-group full-width">
            <label>Notas Adicionales</label>
            <textarea id="tratamiento-notas" rows="3" placeholder="Observaciones, recomendaciones, etc."></textarea>
        </div>
        
        <div style="background: #f0f9ff; padding: 15px; border-radius: 10px; border-left: 4px solid #0ea5e9;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: 600; color: #0c4a6e;">Saldo Pendiente:</span>
                <span style="font-size: 20px; font-weight: 700; color: #0c4a6e;" id="saldo-calculado">S/ 0.00</span>
            </div>
        </div>
    `;
    
    // ✅ CONFIGURAR FOOTER CON BOTONES
    const modalFooter = document.querySelector('.modal-footer');
    if (modalFooter) {
        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" onclick="cerrarModal()">
                ✕ Cancelar
            </button>
            <button type="submit" class="btn btn-primary">
                💾 Guardar
            </button>
        `;
    }
    
    // Calcular saldo automáticamente
    setTimeout(() => {
        const costoInput = document.getElementById('tratamiento-costo');
        const acuentaInput = document.getElementById('tratamiento-acuenta');
        const saldoDisplay = document.getElementById('saldo-calculado');
        
        if (costoInput && acuentaInput && saldoDisplay) {
            const calcularSaldo = () => {
                const costo = parseFloat(costoInput.value) || 0;
                const acuenta = parseFloat(acuentaInput.value) || 0;
                const saldo = costo - acuenta;
                saldoDisplay.textContent = `S/ ${saldo.toFixed(2)}`;
                saldoDisplay.style.color = saldo > 0 ? '#991b1b' : '#065f46';
            };
            
            costoInput.addEventListener('input', calcularSaldo);
            acuentaInput.addEventListener('input', calcularSaldo);
        }
    }, 100);
    
    // Cambiar el comportamiento del botón guardar
    const form = document.getElementById('modal-form');
    form.onsubmit = function(e) {
        e.preventDefault();
        guardarTratamientoDirecto();
    };
    
    modal.classList.add('active');
    console.log('✅ Modal abierto correctamente');
}

function guardarTratamientoDirecto() {
    console.log('💾 Guardando tratamiento...');
    
    const pacienteSelect = document.getElementById('tratamiento-paciente');
    const pacienteHidden = document.getElementById('tratamiento-paciente-hidden');
    const pacienteId = pacienteHidden ? pacienteHidden.value : pacienteSelect.value;
    const fecha = document.getElementById('tratamiento-fecha').value;
    const descripcion = document.getElementById('tratamiento-descripcion').value;
    const costoTotal = parseFloat(document.getElementById('tratamiento-costo').value) || 0;
    const aCuenta = parseFloat(document.getElementById('tratamiento-acuenta').value) || 0;
    const notas = document.getElementById('tratamiento-notas').value || '';
    
    console.log('Datos del tratamiento:', { pacienteId, fecha, descripcion, costoTotal, aCuenta });
    
    if (!pacienteId || !fecha || !descripcion) {
        alert('❌ Por favor completa todos los campos obligatorios');
        return;
    }
    
    const tratamiento = {
        id: Date.now().toString(),
        pacienteId: String(pacienteId),
        fecha: fecha,
        descripcion: descripcion,
        costoTotal: costoTotal,
        aCuenta: aCuenta,
        saldo: costoTotal - aCuenta,
        notas: notas,
        fechaRegistro: new Date().toISOString()
    };
    
    console.log('Tratamiento a guardar:', tratamiento);
    
    tratamientos.push(tratamiento);
    window.tratamientos = tratamientos;
    
    console.log('Total tratamientos después de guardar:', tratamientos.length);
    
    // Guardar en localStorage
    if (typeof guardarDatos === 'function') {
        guardarDatos();
    }
    
    // ✅ Actualizar facturación
    if (typeof actualizarFacturacionDesdeTratamientos === 'function') {
        actualizarFacturacionDesdeTratamientos(pacienteId);
    }
    
    cerrarModal();
    mostrarTratamientos();
    
    alert('✅ Tratamiento registrado exitosamente');
}

function eliminarTratamientoDirecto(tratamientoId) {
    if (!confirm('¿Eliminar este tratamiento?')) return;
    
    console.log('🗑️ Eliminando tratamiento:', tratamientoId);
    
    const index = tratamientos.findIndex(t => t.id === tratamientoId);
    if (index > -1) {
        const tratamiento = tratamientos[index];
        tratamientos.splice(index, 1);
        window.tratamientos = tratamientos;
        
        if (typeof guardarDatos === 'function') {
            guardarDatos();
        }
        
        if (typeof actualizarFacturacionDesdeTratamientos === 'function') {
            actualizarFacturacionDesdeTratamientos(tratamiento.pacienteId);
        }
        
        mostrarTratamientos();
        alert('✅ Tratamiento eliminado');
    }
}

function actualizarContadorTratamientos() {
    const totalElement = document.getElementById('total-treatments');
    if (totalElement) {
        totalElement.textContent = tratamientos.length;
    }
}

function formatDateTratamiento(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString + 'T00:00:00');
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

function obtenerTratamientosPorPaciente(pacienteId) {
    return tratamientos.filter(t => String(t.pacienteId) === String(pacienteId));
}

// Hacer funciones globales
window.abrirModalTratamiento = abrirModalTratamiento;
window.guardarTratamientoDirecto = guardarTratamientoDirecto;
window.mostrarTratamientos = mostrarTratamientos;
window.eliminarTratamientoDirecto = eliminarTratamientoDirecto;
window.obtenerTratamientosPorPaciente = obtenerTratamientosPorPaciente;

console.log('✅ Sistema de tratamientos cargado - Versión Funcional');
