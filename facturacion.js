// ================================================
// GESTIÓN DE FACTURACIÓN - INTEGRADO CON TRATAMIENTOS
// ================================================

function mostrarFacturacion() {
    console.log('💰 Mostrando facturación...');
    
    const tbody = document.getElementById('invoices-tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // ✅ Generar facturas desde tratamientos automáticamente
    sincronizarFacturasConTratamientos();
    
    if (facturas.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 60px; color: #6b7280;">
                    <div style="font-size: 64px; margin-bottom: 20px;">💰</div>
                    <h3 style="color: #1e293b; margin-bottom: 10px;">No hay facturas registradas</h3>
                    <p style="font-size: 14px; margin-top: 10px;">Las facturas se generan automáticamente desde los tratamientos</p>
                </td>
            </tr>
        `;
        return;
    }
    
    // Agrupar facturas por paciente
    const facturasPorPaciente = {};
    facturas.forEach(factura => {
        if (!facturasPorPaciente[factura.pacienteId]) {
            facturasPorPaciente[factura.pacienteId] = [];
        }
        facturasPorPaciente[factura.pacienteId].push(factura);
    });
    
    Object.keys(facturasPorPaciente).forEach(pacienteId => {
        const paciente = pacientes.find(p => String(p.id) === String(pacienteId));
        const facturasDelPaciente = facturasPorPaciente[pacienteId];
        const facturaPrincipal = facturasDelPaciente[0]; // Tomar la primera (o única)
        
        const tratamientosPaciente = obtenerTratamientosPorPaciente(pacienteId);
        const totalCosto = tratamientosPaciente.reduce((sum, t) => sum + (parseFloat(t.costoTotal) || 0), 0);
        const totalPagado = tratamientosPaciente.reduce((sum, t) => sum + (parseFloat(t.aCuenta) || 0), 0);
        const saldoPendiente = totalCosto - totalPagado;
        
        const estadoClass = saldoPendiente === 0 ? 'badge-success' : 
                          totalPagado > 0 ? 'badge-warning' : 'badge-danger';
        const estadoTexto = saldoPendiente === 0 ? 'PAGADO' : 
                           totalPagado > 0 ? 'PARCIAL' : 'PENDIENTE';
        
        const tr = document.createElement('tr');
        tr.style.borderBottom = '2px solid #e5e7eb';
        tr.innerHTML = `
            <td style="padding: 15px;">
                <div style="font-weight: 700; font-size: 16px; color: #1e293b; margin-bottom: 5px;">
                    ${paciente ? paciente.nombre : 'Paciente ID: ' + pacienteId}
                </div>
                <div style="font-size: 13px; color: #64748b;">
                    DNI: ${paciente ? paciente.dni : 'N/A'} | Tel: ${paciente ? paciente.telefono : 'N/A'}
                </div>
            </td>
            <td style="padding: 15px;">${formatDateFactura(facturaPrincipal.fecha)}</td>
            <td style="padding: 15px;">
                <div style="font-weight: 600; color: #1e293b;">${facturaPrincipal.concepto}</div>
                <div style="font-size: 12px; color: #64748b; margin-top: 3px;">
                    ${tratamientosPaciente.length} tratamiento${tratamientosPaciente.length !== 1 ? 's' : ''}
                </div>
            </td>
            <td style="padding: 15px; text-align: center;">
                <div style="background: #fef3c7; color: #92400e; padding: 8px 12px; border-radius: 8px; font-weight: 700; display: inline-block;">
                    S/ ${totalCosto.toFixed(2)}
                </div>
            </td>
            <td style="padding: 15px; text-align: center;">
                <div style="background: #d1fae5; color: #065f46; padding: 8px 12px; border-radius: 8px; font-weight: 700; display: inline-block;">
                    S/ ${totalPagado.toFixed(2)}
                </div>
            </td>
            <td style="padding: 15px; text-align: center;">
                <div style="background: ${saldoPendiente > 0 ? '#fee2e2' : '#d1fae5'}; 
                            color: ${saldoPendiente > 0 ? '#991b1b' : '#065f46'}; 
                            padding: 8px 12px; border-radius: 8px; font-weight: 700; display: inline-block;">
                    S/ ${saldoPendiente.toFixed(2)}
                </div>
            </td>
            <td style="padding: 15px;">
                <span class="badge ${estadoClass}" style="font-size: 12px; padding: 6px 12px;">
                    ${estadoTexto}
                </span>
            </td>
            <td style="padding: 15px; text-align: center;">
                <button class="btn btn-small btn-info" onclick="verDetalleFactura('${facturaPrincipal.id}')" title="Ver Detalle">
                    👁️
                </button>
                ${saldoPendiente > 0 ? `
                    <button class="btn btn-small btn-success" onclick="registrarPago('${facturaPrincipal.id}')" title="Registrar Pago">
                        💵
                    </button>
                ` : ''}
                <button class="btn btn-small btn-primary" onclick="imprimirFactura('${facturaPrincipal.id}')" title="Imprimir">
                    🖨️
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    actualizarContadorIngresos();
}

function sincronizarFacturasConTratamientos() {
    console.log('🔄 Sincronizando facturas con tratamientos...');
    
    // Agrupar tratamientos por paciente
    const tratamientosPorPaciente = {};
    tratamientos.forEach(t => {
        const pid = String(t.pacienteId);
        if (!tratamientosPorPaciente[pid]) {
            tratamientosPorPaciente[pid] = [];
        }
        tratamientosPorPaciente[pid].push(t);
    });
    
    // Crear o actualizar facturas para cada paciente con tratamientos
    Object.keys(tratamientosPorPaciente).forEach(pacienteId => {
        const tratamientosPaciente = tratamientosPorPaciente[pacienteId];
        const totalCosto = tratamientosPaciente.reduce((sum, t) => sum + (parseFloat(t.costoTotal) || 0), 0);
        const totalPagado = tratamientosPaciente.reduce((sum, t) => sum + (parseFloat(t.aCuenta) || 0), 0);
        const saldo = totalCosto - totalPagado;
        
        let facturaExistente = facturas.find(f => String(f.pacienteId) === String(pacienteId) && f.tipo === 'tratamientos');
        
        if (facturaExistente) {
            // Actualizar factura existente
            facturaExistente.monto = totalCosto;
            facturaExistente.pagado = totalPagado;
            facturaExistente.saldo = saldo;
            facturaExistente.estado = saldo === 0 ? 'Pagado' : totalPagado > 0 ? 'Parcial' : 'Pendiente';
            facturaExistente.tratamientosIds = tratamientosPaciente.map(t => t.id);
        } else {
            // Crear nueva factura
            const factura = {
                id: Date.now().toString() + '_' + pacienteId,
                pacienteId: String(pacienteId),
                fecha: new Date().toISOString().split('T')[0],
                concepto: 'Tratamientos Dentales',
                monto: totalCosto,
                pagado: totalPagado,
                saldo: saldo,
                estado: saldo === 0 ? 'Pagado' : totalPagado > 0 ? 'Parcial' : 'Pendiente',
                tipo: 'tratamientos',
                tratamientosIds: tratamientosPaciente.map(t => t.id),
                fechaCreacion: new Date().toISOString()
            };
            facturas.push(factura);
        }
    });
    
    // Limpiar facturas de pacientes sin tratamientos
    facturas = facturas.filter(f => {
        const tieneT = tratamientos.some(t => String(t.pacienteId) === String(f.pacienteId));
        return tieneT || f.tipo !== 'tratamientos';
    });
    
    window.facturas = facturas;
    
    if (typeof guardarDatos === 'function') {
        guardarDatos();
    }
}

function actualizarFacturacionDesdeTratamientos(pacienteId) {
    console.log('🔄 Actualizando facturación del paciente:', pacienteId);
    sincronizarFacturasConTratamientos();
    if (typeof mostrarFacturacion === 'function') {
        mostrarFacturacion();
    }
}

function verDetalleFactura(facturaId) {
    const factura = facturas.find(f => f.id === facturaId);
    if (!factura) return;
    
    const paciente = pacientes.find(p => String(p.id) === String(factura.pacienteId));
    const tratamientosPaciente = obtenerTratamientosPorPaciente(factura.pacienteId);
    
    const modalTitle = document.getElementById('modal-title');
    const formFields = document.getElementById('form-fields');
    
    modalTitle.textContent = 'Detalle de Factura';
    
    formFields.innerHTML = `
        <div style="max-height: 70vh; overflow-y: auto;">
            <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); padding: 20px; border-radius: 15px; margin-bottom: 20px; border-left: 5px solid #3b82f6;">
                <h3 style="color: #1e40af; margin: 0 0 15px 0;">👤 Información del Paciente</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div><strong>Nombre:</strong> ${paciente ? paciente.nombre : 'N/A'}</div>
                    <div><strong>DNI:</strong> ${paciente ? paciente.dni : 'N/A'}</div>
                    <div><strong>Teléfono:</strong> ${paciente ? paciente.telefono : 'N/A'}</div>
                    <div><strong>Fecha Factura:</strong> ${formatDateFactura(factura.fecha)}</div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 20px;">
                <div style="background: #fef3c7; padding: 20px; border-radius: 10px; text-align: center; border-left: 5px solid #f59e0b;">
                    <div style="font-size: 14px; color: #92400e; margin-bottom: 5px;">Total Tratamientos</div>
                    <div style="font-size: 24px; font-weight: 700; color: #92400e;">S/ ${parseFloat(factura.monto).toFixed(2)}</div>
                </div>
                <div style="background: #d1fae5; padding: 20px; border-radius: 10px; text-align: center; border-left: 5px solid #10b981;">
                    <div style="font-size: 14px; color: #065f46; margin-bottom: 5px;">Total Pagado</div>
                    <div style="font-size: 24px; font-weight: 700; color: #065f46;">S/ ${parseFloat(factura.pagado).toFixed(2)}</div>
                </div>
                <div style="background: ${factura.saldo > 0 ? '#fee2e2' : '#d1fae5'}; padding: 20px; border-radius: 10px; text-align: center; border-left: 5px solid ${factura.saldo > 0 ? '#ef4444' : '#10b981'};">
                    <div style="font-size: 14px; color: ${factura.saldo > 0 ? '#991b1b' : '#065f46'}; margin-bottom: 5px;">Saldo Pendiente</div>
                    <div style="font-size: 24px; font-weight: 700; color: ${factura.saldo > 0 ? '#991b1b' : '#065f46'};">S/ ${parseFloat(factura.saldo).toFixed(2)}</div>
                </div>
            </div>
            
            <div style="background: white; padding: 20px; border-radius: 15px; border: 2px solid #e5e7eb;">
                <h3 style="color: #1e40af; margin: 0 0 15px 0;">📋 Detalle de Tratamientos</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <thead style="background: #0ea5e9; color: white;">
                        <tr>
                            <th style="padding: 10px; text-align: left;">Fecha</th>
                            <th style="padding: 10px; text-align: left;">Tratamiento</th>
                            <th style="padding: 10px; text-align: center;">Costo</th>
                            <th style="padding: 10px; text-align: center;">Pagado</th>
                            <th style="padding: 10px; text-align: center;">Saldo</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tratamientosPaciente.map(t => {
                            const saldo = (parseFloat(t.costoTotal) || 0) - (parseFloat(t.aCuenta) || 0);
                            return `
                                <tr style="border-bottom: 1px solid #e5e7eb;">
                                    <td style="padding: 10px;">${formatDateFactura(t.fecha)}</td>
                                    <td style="padding: 10px;">${t.descripcion}</td>
                                    <td style="padding: 10px; text-align: center;">S/ ${parseFloat(t.costoTotal).toFixed(2)}</td>
                                    <td style="padding: 10px; text-align: center;">S/ ${parseFloat(t.aCuenta).toFixed(2)}</td>
                                    <td style="padding: 10px; text-align: center;">S/ ${saldo.toFixed(2)}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    const modalFooter = document.querySelector('.modal-footer');
    if (modalFooter) {
        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" onclick="cerrarModal()">Cerrar</button>
            <button type="button" class="btn btn-primary" onclick="imprimirFactura('${facturaId}')">🖨️ Imprimir</button>
        `;
    }
    
    document.getElementById('modal').classList.add('active');
}

function registrarPago(facturaId) {
    const factura = facturas.find(f => f.id === facturaId);
    if (!factura) return;
    
    const paciente = pacientes.find(p => String(p.id) === String(factura.pacienteId));
    
    const modalTitle = document.getElementById('modal-title');
    const formFields = document.getElementById('form-fields');
    
    modalTitle.textContent = 'Registrar Pago';
    
    formFields.innerHTML = `
        <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); padding: 20px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 10px 0; color: #1e40af;">${paciente ? paciente.nombre : 'Paciente'}</h3>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span>Total:</span>
                <strong>S/ ${parseFloat(factura.monto).toFixed(2)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span>Ya Pagado:</span>
                <strong style="color: #10b981;">S/ ${parseFloat(factura.pagado).toFixed(2)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; padding-top: 10px; border-top: 2px solid #3b82f6;">
                <span style="font-size: 18px;">Saldo Pendiente:</span>
                <strong style="font-size: 24px; color: ${factura.saldo > 0 ? '#ef4444' : '#10b981'};">
                    S/ ${parseFloat(factura.saldo).toFixed(2)}
                </strong>
            </div>
        </div>
        
        <div class="form-group">
            <label>Monto a Pagar <span class="required">*</span></label>
            <input type="number" id="monto-pago" step="0.01" min="0" max="${factura.saldo}" placeholder="0.00" required>
        </div>
        
        <div class="form-group">
            <label>Fecha de Pago <span class="required">*</span></label>
            <input type="date" id="fecha-pago" value="${new Date().toISOString().split('T')[0]}" required>
        </div>
        
        <div class="form-group">
            <label>Método de Pago</label>
            <select id="metodo-pago">
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta">Tarjeta</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Yape/Plin">Yape/Plin</option>
            </select>
        </div>
        
        <div class="form-group full-width">
            <label>Notas del Pago</label>
            <textarea id="notas-pago" rows="2" placeholder="Observaciones opcionales"></textarea>
        </div>
    `;
    
    const modalFooter = document.querySelector('.modal-footer');
    if (modalFooter) {
        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" onclick="cerrarModal()">Cancelar</button>
            <button type="button" class="btn btn-primary" onclick="procesarPago('${facturaId}')">💾 Guardar Pago</button>
        `;
    }
    
    document.getElementById('modal').classList.add('active');
}

function procesarPago(facturaId) {
    const factura = facturas.find(f => f.id === facturaId);
    if (!factura) return;
    
    const montoPago = parseFloat(document.getElementById('monto-pago').value) || 0;
    const fechaPago = document.getElementById('fecha-pago').value;
    const metodoPago = document.getElementById('metodo-pago').value;
    const notasPago = document.getElementById('notas-pago').value;
    
    if (montoPago <= 0 || montoPago > factura.saldo) {
        alert('❌ El monto debe ser mayor a 0 y no puede exceder el saldo pendiente');
        return;
    }
    
    // Actualizar totales de la factura
    factura.pagado = parseFloat(factura.pagado) + montoPago;
    factura.saldo = parseFloat(factura.monto) - parseFloat(factura.pagado);
    factura.estado = factura.saldo === 0 ? 'Pagado' : 'Parcial';
    
    // Guardar historial de pagos
    if (!factura.historialPagos) {
        factura.historialPagos = [];
    }
    
    factura.historialPagos.push({
        id: Date.now().toString(),
        monto: montoPago,
        fecha: fechaPago,
        metodo: metodoPago,
        notas: notasPago,
        fechaRegistro: new Date().toISOString()
    });
    
    // Distribuir el pago proporcionalmente entre tratamientos
    const tratamientosPaciente = obtenerTratamientosPorPaciente(factura.pacienteId);
    let montoRestante = montoPago;
    
    tratamientosPaciente.forEach(tratamiento => {
        const saldoTratamiento = (parseFloat(tratamiento.costoTotal) || 0) - (parseFloat(tratamiento.aCuenta) || 0);
        if (saldoTratamiento > 0 && montoRestante > 0) {
            const pagoTratamiento = Math.min(saldoTratamiento, montoRestante);
            tratamiento.aCuenta = (parseFloat(tratamiento.aCuenta) || 0) + pagoTratamiento;
            montoRestante -= pagoTratamiento;
        }
    });
    
    if (typeof guardarDatos === 'function') {
        guardarDatos();
    }
    
    cerrarModal();
    mostrarFacturacion();
    
    alert(`✅ Pago registrado exitosamente\nSaldo restante: S/ ${factura.saldo.toFixed(2)}`);
}

function actualizarContadorIngresos() {
    const totalElement = document.getElementById('total-revenue');
    if (totalElement) {
        const totalIngresos = facturas.reduce((sum, f) => sum + (parseFloat(f.pagado) || 0), 0);
        totalElement.textContent = `S/ ${totalIngresos.toFixed(2)}`;
    }
}

function imprimirFactura(facturaId) {
    const factura = facturas.find(f => f.id === facturaId);
    if (!factura) return;
    
    const paciente = pacientes.find(p => String(p.id) === String(factura.pacienteId));
    const tratamientosPaciente = obtenerTratamientosPorPaciente(factura.pacienteId);
    
    const ventanaImpresion = window.open('', '_blank');
    ventanaImpresion.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Factura - ${paciente ? paciente.nombre : 'N/A'}</title>
            <meta charset="UTF-8">
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    padding: 40px;
                    background: #f8f9fa;
                }
                
                .invoice-container {
                    max-width: 900px;
                    margin: 0 auto;
                    background: white;
                    padding: 50px;
                    box-shadow: 0 0 20px rgba(0,0,0,0.1);
                }
                
                /* HEADER */
                .header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 40px;
                    padding-bottom: 30px;
                    border-bottom: 3px solid #3b82f6;
                }
                
                .company-info {
                    flex: 1;
                }
                
                .company-logo {
                    font-size: 48px;
                    margin-bottom: 10px;
                }
                
                .company-name {
                    font-size: 32px;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 5px;
                }
                
                .company-tagline {
                    font-size: 14px;
                    color: #64748b;
                    margin-bottom: 20px;
                }
                
                .contact-info {
                    font-size: 13px;
                    color: #475569;
                    line-height: 1.8;
                }
                
                .contact-info div {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 5px;
                }
                
                .contact-icon {
                    width: 20px;
                    text-align: center;
                }
                
                .invoice-details {
                    text-align: right;
                    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
                    color: white;
                    padding: 25px;
                    border-radius: 12px;
                }
                
                .invoice-title {
                    font-size: 28px;
                    font-weight: 800;
                    margin-bottom: 15px;
                }
                
                .invoice-meta {
                    font-size: 13px;
                    line-height: 1.8;
                }
                
                /* CLIENTE */
                .client-section {
                    background: #f8fafc;
                    padding: 25px;
                    border-radius: 12px;
                    margin-bottom: 30px;
                    border-left: 4px solid #3b82f6;
                }
                
                .section-title {
                    font-size: 14px;
                    color: #64748b;
                    margin-bottom: 12px;
                    text-transform: uppercase;
                    font-weight: 600;
                    letter-spacing: 1px;
                }
                
                .client-name {
                    font-size: 20px;
                    font-weight: 700;
                    color: #1e293b;
                    margin-bottom: 8px;
                }
                
                .client-details {
                    font-size: 14px;
                    color: #475569;
                    line-height: 1.6;
                }
                
                /* TABLA */
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 30px;
                }
                
                thead {
                    background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
                    color: white;
                }
                
                th {
                    padding: 15px;
                    text-align: left;
                    font-size: 13px;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                
                th.text-center, td.text-center {
                    text-align: center;
                }
                
                th.text-right, td.text-right {
                    text-align: right;
                }
                
                tbody tr {
                    border-bottom: 1px solid #e2e8f0;
                }
                
                tbody tr:hover {
                    background: #f8fafc;
                }
                
                td {
                    padding: 15px;
                    font-size: 14px;
                    color: #334155;
                }
                
                .item-description {
                    font-weight: 600;
                    color: #1e293b;
                }
                
                /* TOTALES */
                .totals-section {
                    margin-left: auto;
                    width: 350px;
                }
                
                .total-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 12px 20px;
                    margin-bottom: 8px;
                    background: #f8fafc;
                    border-radius: 8px;
                    font-size: 15px;
                }
                
                .total-row.subtotal {
                    background: #fef3c7;
                    color: #92400e;
                    font-weight: 600;
                }
                
                .total-row.paid {
                    background: #d1fae5;
                    color: #065f46;
                    font-weight: 600;
                }
                
                .total-row.balance {
                    background: ${factura.saldo > 0 ? '#fee2e2' : '#d1fae5'};
                    color: ${factura.saldo > 0 ? '#991b1b' : '#065f46'};
                    font-weight: 700;
                    font-size: 18px;
                    border: 2px solid ${factura.saldo > 0 ? '#ef4444' : '#10b981'};
                }
                
                /* FOOTER */
                .footer {
                    margin-top: 60px;
                    padding-top: 30px;
                    border-top: 2px solid #e2e8f0;
                }
                
                .thank-you {
                    text-align: center;
                    font-size: 18px;
                    color: #1e293b;
                    font-weight: 600;
                    margin-bottom: 30px;
                }
                
                .developer-info {
                    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
                    padding: 25px;
                    border-radius: 12px;
                    text-align: center;
                    border-left: 4px solid #3b82f6;
                }
                
                .developer-label {
                    font-size: 11px;
                    color: #64748b;
                    margin-bottom: 8px;
                    text-transform: uppercase;
                    font-weight: 600;
                    letter-spacing: 1px;
                }
                
                .developer-name {
                    font-size: 16px;
                    font-weight: 700;
                    color: #1e293b;
                    margin-bottom: 10px;
                }
                
                .hielsen-brand {
                    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
                    color: white;
                    padding: 8px 20px;
                    border-radius: 8px;
                    display: inline-block;
                    font-weight: 800;
                    font-size: 16px;
                    margin: 10px 0;
                    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
                }
                
                .developer-contact {
                    display: flex;
                    justify-content: center;
                    gap: 25px;
                    margin-top: 15px;
                    font-size: 12px;
                    color: #475569;
                }
                
                .developer-contact div {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                
                .social-links {
                    display: flex;
                    justify-content: center;
                    gap: 15px;
                    margin-top: 15px;
                }
                
                .social-icon {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                    transition: transform 0.2s;
                }
                
                .social-icon.facebook { background: #1877f2; color: white; }
                .social-icon.whatsapp { background: #25d366; color: white; }
                .social-icon.instagram { background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%); color: white; }
                
                .copyright {
                    text-align: center;
                    font-size: 11px;
                    color: #94a3b8;
                    margin-top: 20px;
                }
                
                @media print {
                    body {
                        padding: 0;
                        background: white;
                    }
                    .invoice-container {
                        box-shadow: none;
                        padding: 30px;
                    }
                }
            </style>
        </head>
        <body>
            <div class="invoice-container">
                <!-- HEADER -->
                <div class="header">
                    <div class="company-info">
                        <div class="company-logo">🦷</div>
                        <div class="company-name">DentalPro</div>
                        <div class="company-tagline">Sistema Profesional de Gestión Odontológica</div>
                        <div class="contact-info">
                            <div>
                                <span class="contact-icon">📞</span>
                                <span>+51 902 558 986</span>
                            </div>
                            <div>
                                <span class="contact-icon">📧</span>
                                <span>ahielsin@gmail.com</span>
                            </div>
                            <div>
                                <span class="contact-icon">📍</span>
                                <span>Azángaro – Puno – Perú</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="invoice-details">
                        <div class="invoice-title">FACTURA</div>
                        <div class="invoice-meta">
                            <div><strong>N°:</strong> ${factura.id.substring(0, 8)}</div>
                            <div><strong>Fecha:</strong> ${formatDateFactura(factura.fecha)}</div>
                            <div><strong>Estado:</strong> ${factura.estado}</div>
                        </div>
                    </div>
                </div>
                
                <!-- CLIENTE -->
                <div class="client-section">
                    <div class="section-title">Facturado a:</div>
                    <div class="client-name">${paciente ? paciente.nombre : 'N/A'}</div>
                    <div class="client-details">
                        <div><strong>DNI:</strong> ${paciente ? paciente.dni : 'N/A'}</div>
                        <div><strong>Teléfono:</strong> ${paciente ? paciente.telefono : 'N/A'}</div>
                        ${paciente && paciente.direccion ? `<div><strong>Dirección:</strong> ${paciente.direccion}</div>` : ''}
                    </div>
                </div>
                
                <!-- TABLA DE TRATAMIENTOS -->
                <table>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Descripción del Tratamiento</th>
                            <th class="text-center">Costo</th>
                            <th class="text-center">Pagado</th>
                            <th class="text-right">Saldo</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tratamientosPaciente.map(t => {
                            const saldo = (parseFloat(t.costoTotal) || 0) - (parseFloat(t.aCuenta) || 0);
                            return `
                                <tr>
                                    <td style="white-space: nowrap;">${formatDateFactura(t.fecha)}</td>
                                    <td>
                                        <div class="item-description">${t.descripcion}</div>
                                        ${t.notas ? `<div style="font-size: 12px; color: #64748b; margin-top: 4px;">${t.notas}</div>` : ''}
                                    </td>
                                    <td class="text-center">S/ ${parseFloat(t.costoTotal).toFixed(2)}</td>
                                    <td class="text-center">S/ ${parseFloat(t.aCuenta).toFixed(2)}</td>
                                    <td class="text-right" style="font-weight: 600; color: ${saldo > 0 ? '#dc2626' : '#16a34a'};">
                                        S/ ${saldo.toFixed(2)}
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                
                <!-- TOTALES -->
                <div class="totals-section">
                    <div class="total-row subtotal">
                        <span>TOTAL</span>
                        <span>S/ ${parseFloat(factura.monto).toFixed(2)}</span>
                    </div>
                    <div class="total-row paid">
                        <span>PAGADO</span>
                        <span>S/ ${parseFloat(factura.pagado).toFixed(2)}</span>
                    </div>
                    <div class="total-row balance">
                        <span>SALDO PENDIENTE</span>
                        <span>S/ ${parseFloat(factura.saldo).toFixed(2)}</span>
                    </div>
                </div>
                
                <!-- FOOTER -->
                <div class="footer">
                    <div class="thank-you">
                        ¡Gracias por su confianza!
                    </div>
                    
                    <div class="developer-info">
                        <div class="developer-contact">
                            <div>
                                <span>📞</span>
                                <span>902 558 986</span>
                            </div>
                            <div>
                                <span>📧</span>
                                <span>ahielsin@gmail.com</span>
                            </div>
                        </div>
                        
                        <div class="social-links">
                            <a href="https://facebook.com" target="_blank" class="social-icon facebook" title="Facebook">
                                f
                            </a>
                            <a href="https://wa.me/51902558986" target="_blank" class="social-icon whatsapp" title="WhatsApp">
                                W
                            </a>
                            <a href="https://instagram.com" target="_blank" class="social-icon instagram" title="Instagram">
                                📷
                            </a>
                        </div>
                        
                        <div class="copyright">
                            © 2025 HielsenSoft – Todos los derechos reservados | Azángaro – Puno – Perú 🇵🇪
                        </div>
                    </div>
                </div>
            </div>
            
            <script>
                window.onload = function() {
                    setTimeout(() => {
                        window.print();
                    }, 500);
                };
            </script>
        </body>
        </html>
    `);
    ventanaImpresion.document.close();
}

function formatDateFactura(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString + 'T00:00:00');
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

window.mostrarFacturacion = mostrarFacturacion;
window.verDetalleFactura = verDetalleFactura;
window.registrarPago = registrarPago;
window.procesarPago = procesarPago;
window.imprimirFactura = imprimirFactura;
window.actualizarFacturacionDesdeTratamientos = actualizarFacturacionDesdeTratamientos;
window.sincronizarFacturasConTratamientos = sincronizarFacturasConTratamientos;

console.log('✅ Sistema de facturación cargado');