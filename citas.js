// ================================================
// GESTIÓN DE CITAS - VERSIÓN CON DEPURACIÓN
// ================================================

let vistaActual = 'lista';
let fechaActualSemana = new Date();
let fechaActualMes = new Date();

function mostrarCitas() {
    console.log('🎯 mostrarCitas() llamada. Vista actual:', vistaActual);
    console.log('📊 Total de citas en memoria:', citas ? citas.length : 'undefined');
    
    if (!citas) {
        console.error('❌ ERROR: Array "citas" es undefined');
        return;
    }
    
    if (vistaActual === 'lista') {
        mostrarListaCitas();
    } else if (vistaActual === 'semana') {
        mostrarVistaSemanal();
    } else if (vistaActual === 'mes') {
        mostrarVistaMensual();
    }
}

// ==========================================
// VISTA LISTA CON DEPURACIÓN
// ==========================================

function mostrarListaCitas() {
    console.log('📋 MOSTRANDO VISTA LISTA');
    console.log('   Total de citas:', citas.length);
    
    const tbody = document.getElementById('appointments-tbody');
    if (!tbody) {
        console.error('❌ No se encontró appointments-tbody');
        return;
    }
    
    tbody.innerHTML = '';
    
    if (citas.length === 0) {
        console.log('ℹ️ No hay citas para mostrar');
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="padding: 0;">
                    <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); padding: 60px 20px; border-radius: 20px; text-align: center;">
                        <div style="font-size: 64px; margin-bottom: 20px;">📅</div>
                        <h3 style="color: #0c4a6e; margin: 0 0 10px 0; font-size: 24px;">No hay citas programadas</h3>
                        <p style="color: #64748b; margin: 0;">Comienza agendando la primera cita</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    // Mostrar TODAS las citas con su fecha
    console.log('📅 Citas disponibles:');
    citas.forEach((c, i) => {
        console.log(`   ${i + 1}. Fecha: ${c.fecha}, Hora: ${c.hora}, Paciente ID: ${c.pacienteId}`);
    });
    
    const citasOrdenadas = [...citas].sort((a, b) => {
        const fechaA = new Date(a.fecha + 'T' + a.hora);
        const fechaB = new Date(b.fecha + 'T' + b.hora);
        return fechaB - fechaA;
    });
    
    const citasPorFecha = {};
    citasOrdenadas.forEach(cita => {
        if (!citasPorFecha[cita.fecha]) {
            citasPorFecha[cita.fecha] = [];
        }
        citasPorFecha[cita.fecha].push(cita);
    });
    
    console.log('📦 Citas agrupadas por fecha:', Object.keys(citasPorFecha).length, 'fechas diferentes');
    
    let html = '<tr><td colspan="6" style="padding: 20px;">';
    
    Object.keys(citasPorFecha).forEach(fecha => {
        const citasDelDia = citasPorFecha[fecha];
        const fechaObj = new Date(fecha + 'T00:00:00');
        const esHoy = fecha === new Date().toISOString().split('T')[0];
        
        html += `
            <div style="background: white; border-radius: 15px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border-left: 5px solid ${esHoy ? '#3b82f6' : '#10b981'};">
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 2px solid #f1f5f9;">
                    <div style="background: linear-gradient(135deg, ${esHoy ? '#3b82f6' : '#10b981'} 0%, ${esHoy ? '#2563eb' : '#059669'} 100%); 
                                color: white; padding: 12px; border-radius: 12px; min-width: 80px; text-align: center;">
                        <div style="font-size: 28px; font-weight: 800; line-height: 1;">${fechaObj.getDate()}</div>
                        <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; margin-top: 4px;">
                            ${fechaObj.toLocaleDateString('es-ES', { month: 'short' })}
                        </div>
                    </div>
                    <div style="flex: 1;">
                        <h3 style="margin: 0 0 5px 0; color: #1e293b; font-size: 18px; font-weight: 700; text-transform: capitalize;">
                            ${fechaObj.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </h3>
                        <p style="margin: 0; color: #64748b; font-size: 13px;">
                            ${citasDelDia.length} cita${citasDelDia.length !== 1 ? 's' : ''} programada${citasDelDia.length !== 1 ? 's' : ''}
                            ${esHoy ? '<span style="background: #3b82f6; color: white; padding: 2px 8px; border-radius: 10px; margin-left: 10px; font-weight: 600;">HOY</span>' : ''}
                        </p>
                    </div>
                </div>
                
                <div style="display: grid; gap: 10px;">
                    ${citasDelDia.map(cita => {
                        const paciente = obtenerPaciente(cita.pacienteId);
                        const estadoConfig = {
                            'Pendiente': { color: '#f59e0b', bg: '#fef3c7', icon: '⏳' },
                            'Completada': { color: '#10b981', bg: '#d1fae5', icon: '✓' },
                            'Cancelada': { color: '#ef4444', bg: '#fee2e2', icon: '✕' }
                        };
                        const config = estadoConfig[cita.estado] || estadoConfig['Pendiente'];
                        
                        return `
                            <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); 
                                        border: 2px solid #e2e8f0; border-radius: 12px; padding: 15px;
                                        transition: all 0.3s ease;"
                                 onmouseover="this.style.borderColor='#3b82f6'; this.style.transform='translateX(5px)'"
                                 onmouseout="this.style.borderColor='#e2e8f0'; this.style.transform='translateX(0)'">
                                <div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;">
                                    <div style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); 
                                                color: white; padding: 10px 15px; border-radius: 10px; font-weight: 700; font-size: 16px;">
                                        🕐 ${cita.hora}
                                    </div>
                                    <div style="flex: 1; min-width: 200px;">
                                        <div style="font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 4px;">
                                            👤 ${paciente ? paciente.nombre : 'N/A'}
                                        </div>
                                        <div style="font-size: 14px; color: #64748b;">
                                            📝 ${cita.motivo}
                                        </div>
                                    </div>
                                    <div style="background: ${config.bg}; color: ${config.color}; 
                                                padding: 8px 16px; border-radius: 20px; font-weight: 700; font-size: 13px;">
                                        ${config.icon} ${cita.estado}
                                    </div>
                                    <div style="display: flex; gap: 8px;">
                                        <button class="btn btn-small btn-success" onclick="completarCita('${cita.id}')" title="Completar">✓</button>
                                        <button class="btn btn-small btn-danger" onclick="cancelarCita('${cita.id}')" title="Cancelar">✕</button>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    });
    
    html += '</td></tr>';
    tbody.innerHTML = html;
    
    console.log('✅ Vista lista renderizada correctamente');
    actualizarContadorCitas();
}

// ==========================================
// NAVEGACIÓN
// ==========================================

function irSemanaSiguiente() {
    fechaActualSemana.setDate(fechaActualSemana.getDate() + 7);
    console.log('➡️ Navegando a semana siguiente:', fechaActualSemana.toLocaleDateString('es-ES'));
    mostrarVistaSemanal();
}

function irSemanaAnterior() {
    fechaActualSemana.setDate(fechaActualSemana.getDate() - 7);
    console.log('⬅️ Navegando a semana anterior:', fechaActualSemana.toLocaleDateString('es-ES'));
    mostrarVistaSemanal();
}

function irSemanaActual() {
    fechaActualSemana = new Date();
    console.log('📍 Navegando a semana actual:', fechaActualSemana.toLocaleDateString('es-ES'));
    mostrarVistaSemanal();
}

function irMesSiguiente() {
    fechaActualMes.setMonth(fechaActualMes.getMonth() + 1);
    console.log('➡️ Navegando a mes siguiente:', fechaActualMes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }));
    mostrarVistaMensual();
}

function irMesAnterior() {
    fechaActualMes.setMonth(fechaActualMes.getMonth() - 1);
    console.log('⬅️ Navegando a mes anterior:', fechaActualMes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }));
    mostrarVistaMensual();
}

function irMesActual() {
    fechaActualMes = new Date();
    console.log('📍 Navegando a mes actual:', fechaActualMes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }));
    mostrarVistaMensual();
}

// ==========================================
// VISTA SEMANAL
// ==========================================

function mostrarVistaSemanal() {
    console.log('📅 MOSTRANDO VISTA SEMANAL');
    console.log('   Fecha base:', fechaActualSemana.toLocaleDateString('es-ES'));
    console.log('   Total de citas:', citas.length);
    
    const container = document.getElementById('appointments-tbody');
    if (!container) return;
    
    const primerDia = new Date(fechaActualSemana);
    primerDia.setDate(fechaActualSemana.getDate() - fechaActualSemana.getDay());
    
    const ultimoDia = new Date(primerDia);
    ultimoDia.setDate(primerDia.getDate() + 6);
    
    console.log('   Semana del', primerDia.toLocaleDateString('es-ES'), 'al', ultimoDia.toLocaleDateString('es-ES'));
    
    const mesActual = primerDia.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    const rangoFechas = `${primerDia.getDate()} ${primerDia.toLocaleDateString('es-ES', { month: 'short' })} - ${ultimoDia.getDate()} ${ultimoDia.toLocaleDateString('es-ES', { month: 'short' })} ${ultimoDia.getFullYear()}`;
    
    const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const horas = [];
    for (let i = 8; i <= 20; i++) {
        horas.push(`${i.toString().padStart(2, '0')}:00`);
    }
    
    // Contar citas en esta semana
    let citasEnSemana = 0;
    diasSemana.forEach((_, index) => {
        const fecha = new Date(primerDia);
        fecha.setDate(primerDia.getDate() + index);
        const fechaStr = fecha.toISOString().split('T')[0];
        const citasDelDia = citas.filter(c => c.fecha === fechaStr);
        citasEnSemana += citasDelDia.length;
        if (citasDelDia.length > 0) {
            console.log(`   ${diasSemana[index]} ${fechaStr}: ${citasDelDia.length} citas`);
        }
    });
    
    console.log('   Total de citas en esta semana:', citasEnSemana);
    
    let html = `
        <tr>
            <td colspan="6" style="padding: 20px;">
                <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); padding: 25px; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                    
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px;">
                        <div>
                            <h3 style="color: #0c4a6e; margin: 0 0 5px 0; font-size: 28px; font-weight: 800; text-transform: capitalize;">
                                📅 ${mesActual}
                            </h3>
                            <p style="color: #64748b; margin: 0; font-size: 14px; font-weight: 600;">
                                ${rangoFechas} • ${citasEnSemana} citas esta semana
                            </p>
                        </div>
                        <div style="display: flex; gap: 10px; align-items: center;">
                            <button onclick="irSemanaAnterior()" class="btn btn-secondary" style="padding: 10px 15px; border-radius: 10px;">
                                ◀ Anterior
                            </button>
                            <button onclick="irSemanaActual()" class="btn btn-primary" style="padding: 10px 20px; border-radius: 10px;">
                                📍 Hoy
                            </button>
                            <button onclick="irSemanaSiguiente()" class="btn btn-secondary" style="padding: 10px 15px; border-radius: 10px;">
                                Siguiente ▶
                            </button>
                        </div>
                    </div>
                    
                    <div class="calendario-semanal" style="background: white; border-radius: 15px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08);">
                        <div style="overflow-x: auto;">
                            <table style="width: 100%; min-width: 900px; border-collapse: collapse;">
                                <thead>
                                    <tr style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);">
                                        <th style="padding: 15px; color: white; width: 80px;">HORA</th>
                                        ${diasSemana.map((dia, index) => {
                                            const fecha = new Date(primerDia);
                                            fecha.setDate(primerDia.getDate() + index);
                                            const citasDelDia = obtenerCitasPorFecha(fecha.toISOString().split('T')[0]);
                                            const esHoy = fecha.toDateString() === new Date().toDateString();
                                            
                                            return `
                                                <th style="padding: 15px; color: white; text-align: center; ${esHoy ? 'background: rgba(255,255,255,0.2);' : ''}">
                                                    <div style="font-size: 14px; font-weight: 700;">${dia}</div>
                                                    <div style="font-size: 20px; font-weight: 800; margin: 5px 0;">${fecha.getDate()}</div>
                                                    <div style="font-size: 11px; opacity: 0.9;">${fecha.toLocaleDateString('es-ES', { month: 'short' })}</div>
                                                    <div style="font-size: 11px; background: rgba(255,255,255,0.2); padding: 4px 8px; border-radius: 10px; margin-top: 8px; display: inline-block;">
                                                        ${citasDelDia.length} ${citasDelDia.length === 1 ? 'cita' : 'citas'}
                                                    </div>
                                                    ${esHoy ? '<div style="font-size: 10px; background: white; color: #0ea5e9; padding: 3px 8px; border-radius: 10px; margin-top: 5px; font-weight: 700;">HOY</div>' : ''}
                                                </th>
                                            `;
                                        }).join('')}
                                    </tr>
                                </thead>
                                <tbody>
                                    ${horas.map(hora => `
                                        <tr style="border-bottom: 1px solid #e5e7eb;">
                                            <td style="padding: 12px; font-weight: 700; color: #475569; background: #f9fafb;">${hora}</td>
                                            ${diasSemana.map((_, index) => {
                                                const fecha = new Date(primerDia);
                                                fecha.setDate(primerDia.getDate() + index);
                                                const fechaStr = fecha.toISOString().split('T')[0];
                                                
                                                // ✅ FILTRAR CITAS POR BLOQUE DE HORA (no hora exacta)
                                                const horaInicio = parseInt(hora.split(':')[0]);
                                                const citasHora = citas.filter(c => {
                                                    if (c.fecha !== fechaStr) return false;
                                                    const citaHora = parseInt(c.hora.split(':')[0]);
                                                    return citaHora === horaInicio;
                                                });
                                                
                                                const esHoy = fecha.toDateString() === new Date().toDateString();
                                                
                                                return `
                                                    <td style="padding: 5px; vertical-align: top; background: ${esHoy ? '#f0f9ff' : citasHora.length > 0 ? '#ecfdf5' : 'white'};">
                                                        ${citasHora.map(cita => {
                                                            const paciente = obtenerPaciente(cita.pacienteId);
                                                            return `
                                                                <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); 
                                                                            color: white; padding: 10px; border-radius: 10px; 
                                                                            margin-bottom: 5px; font-size: 12px; cursor: pointer;
                                                                            box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);"
                                                                     onclick="alert('Cita: ${paciente ? paciente.nombre : 'N/A'}\\nHora: ${cita.hora}\\nMotivo: ${cita.motivo}')">
                                                                    <div style="font-weight: 700; margin-bottom: 3px;">🕐 ${cita.hora}</div>
                                                                    <div style="font-weight: 700; margin-bottom: 3px;">👤 ${paciente ? paciente.nombre.split(' ')[0] : 'N/A'}</div>
                                                                    <div style="font-size: 10px; opacity: 0.9;">📝 ${cita.motivo.substring(0, 20)}${cita.motivo.length > 20 ? '...' : ''}</div>
                                                                </div>
                                                            `;
                                                        }).join('')}
                                                    </td>
                                                `;
                                            }).join('')}
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </td>
        </tr>
    `;
    
    container.innerHTML = html;
    console.log('✅ Vista semanal renderizada');
}
// ==========================================
// VISTA MENSUAL
// ==========================================

function mostrarVistaMensual() {
    console.log('🗓️ MOSTRANDO VISTA MENSUAL');
    console.log('   Fecha base:', fechaActualMes.toLocaleDateString('es-ES'));
    console.log('   Total de citas:', citas.length);
    
    const container = document.getElementById('appointments-tbody');
    if (!container) return;
    
    const primerDiaDelMes = new Date(fechaActualMes.getFullYear(), fechaActualMes.getMonth(), 1);
    const ultimoDiaDelMes = new Date(fechaActualMes.getFullYear(), fechaActualMes.getMonth() + 1, 0);
    
    console.log('   Mes:', fechaActualMes.getMonth() + 1, '/', fechaActualMes.getFullYear());
    console.log('   Del', primerDiaDelMes.toLocaleDateString('es-ES'), 'al', ultimoDiaDelMes.toLocaleDateString('es-ES'));
    
    const nombreMes = fechaActualMes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    
    // Contar citas en este mes
    let citasEnMes = 0;
    for (let dia = 1; dia <= ultimoDiaDelMes.getDate(); dia++) {
        const fecha = new Date(fechaActualMes.getFullYear(), fechaActualMes.getMonth(), dia);
        const fechaStr = fecha.toISOString().split('T')[0];
        const citasDelDia = citas.filter(c => c.fecha === fechaStr);
        citasEnMes += citasDelDia.length;
        if (citasDelDia.length > 0) {
            console.log(`   Día ${dia}: ${citasDelDia.length} citas (${fechaStr})`);
        }
    }
    
    console.log('   Total de citas en este mes:', citasEnMes);
    
    let html = `
        <tr>
            <td colspan="6" style="padding: 20px;">
                <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); padding: 25px; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
                    
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px;">
                        <div>
                            <h3 style="color: #0c4a6e; margin: 0 0 5px 0; font-size: 28px; font-weight: 800; text-transform: capitalize;">
                                📅 ${nombreMes}
                            </h3>
                            <p style="color: #64748b; margin: 0; font-size: 14px;">${citasEnMes} citas este mes • Haz clic en cualquier día para ver sus citas</p>
                        </div>
                        <div style="display: flex; gap: 10px; align-items: center;">
                            <button onclick="irMesAnterior()" class="btn btn-secondary" style="padding: 10px 15px; border-radius: 10px;">
                                ◀ Anterior
                            </button>
                            <button onclick="irMesActual()" class="btn btn-primary" style="padding: 10px 20px; border-radius: 10px;">
                                📍 Hoy
                            </button>
                            <button onclick="irMesSiguiente()" class="btn btn-secondary" style="padding: 10px 15px; border-radius: 10px;">
                                Siguiente ▶
                            </button>
                        </div>
                    </div>
                    
                    <div class="calendario-mensual-grid">
                        ${['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].map(dia => `
                            <div class="calendario-dia-header">
                                <span class="dia-completo">${dia}</span>
                                <span class="dia-corto">${dia.substring(0, 3)}</span>
                            </div>
                        `).join('')}
                        
                        ${Array.from({length: primerDiaDelMes.getDay()}, () => `
                            <div class="calendario-dia-vacio"></div>
                        `).join('')}
                        
                        ${Array.from({length: ultimoDiaDelMes.getDate()}, (_, i) => {
                            const dia = i + 1;
                            const fecha = new Date(fechaActualMes.getFullYear(), fechaActualMes.getMonth(), dia);
                            const fechaStr = fecha.toISOString().split('T')[0];
                            const citasDelDia = obtenerCitasPorFecha(fechaStr);
                            const esHoy = fecha.toDateString() === new Date().toDateString();
                            const esPasado = fecha < new Date().setHours(0,0,0,0);
                            
                            return `
                                <div class="calendario-dia-celda ${esHoy ? 'es-hoy' : ''} ${esPasado ? 'es-pasado' : ''} ${citasDelDia.length > 0 ? 'tiene-citas' : ''}"
                                     onclick="verCitasDelDia('${fechaStr}')">
                                    <div class="dia-numero-wrapper">
                                        <div class="dia-numero">${dia}</div>
                                        ${esHoy ? '<div class="etiqueta-hoy">Hoy</div>' : ''}
                                    </div>
                                    
                                    ${citasDelDia.length > 0 ? `
                                        <div class="dia-citas-info">
                                            <div class="citas-badge">
                                                ${citasDelDia.length} ${citasDelDia.length === 1 ? 'cita' : 'citas'}
                                            </div>
                                            
                                            <div class="citas-preview">
                                                ${citasDelDia.slice(0, 3).map(cita => {
                                                    const paciente = obtenerPaciente(cita.pacienteId);
                                                    return `
                                                        <div class="cita-mini-item">
                                                            <span class="cita-hora">⏰ ${cita.hora}</span>
                                                            <span class="cita-paciente">${paciente ? paciente.nombre.split(' ')[0] : 'N/A'}</span>
                                                        </div>
                                                    `;
                                                }).join('')}
                                                ${citasDelDia.length > 3 ? `
                                                    <div class="cita-mas">
                                                        +${citasDelDia.length - 3} más
                                                    </div>
                                                ` : ''}
                                            </div>
                                        </div>
                                    ` : `
                                        <div class="dia-sin-citas">
                                            <span style="color: #cbd5e1; font-size: 11px;">Sin citas</span>
                                        </div>
                                    `}
                                </div>
                            `;
                        }).join('')}
                    </div>
                    
                    <div style="display: flex; justify-content: center; gap: 20px; margin-top: 25px; flex-wrap: wrap;">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <div style="width: 16px; height: 16px; background: #3b82f6; border-radius: 4px; border: 2px solid #1e40af;"></div>
                            <span style="color: #475569; font-size: 13px; font-weight: 500;">Día actual</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <div style="width: 16px; height: 16px; background: #10b981; border-radius: 4px;"></div>
                            <span style="color: #475569; font-size: 13px; font-weight: 500;">Con citas</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <div style="width: 16px; height: 16px; background: white; border: 2px solid #e2e8f0; border-radius: 4px;"></div>
                            <span style="color: #475569; font-size: 13px; font-weight: 500;">Sin citas</span>
                        </div>
                    </div>
                </div>
            </td>
        </tr>
    `;
    
    container.innerHTML = html;
    console.log('✅ Vista mensual renderizada');
}

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

function cambiarVistaAgenda(vista) {
    vistaActual = vista;
    console.log('🔄 Cambiando vista a:', vista);
    
    document.querySelectorAll('.vista-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const botones = document.querySelectorAll('.vista-btn');
    botones.forEach(btn => {
        const texto = btn.textContent.toLowerCase();
        if ((vista === 'lista' && texto.includes('lista')) ||
            (vista === 'semana' && texto.includes('semana')) ||
            (vista === 'mes' && texto.includes('mes'))) {
            btn.classList.add('active');
        }
    });
    
    mostrarCitas();
}

function obtenerCitasPorFecha(fecha) {
    const resultado = citas.filter(c => c.fecha === fecha && c.estado !== 'Cancelada');
    return resultado;
}

function verCitasDelDia(fecha) {
    console.log('👁️ Ver citas del día:', fecha);
    const citasDelDia = obtenerCitasPorFecha(fecha);
    console.log('   Citas encontradas:', citasDelDia.length);
    
    if (citasDelDia.length === 0) {
        alert('No hay citas programadas para este día: ' + formatDateCita(fecha));
        return;
    }
    
    const modalTitle = document.getElementById('modal-title');
    const formFields = document.getElementById('form-fields');
    
    modalTitle.textContent = `Citas del ${formatDateCita(fecha)}`;
    
    formFields.innerHTML = `
        <div style="max-height: 60vh; overflow-y: auto;">
            ${citasDelDia.map(cita => {
                const paciente = obtenerPaciente(cita.pacienteId);
                return `
                    <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); 
                                padding: 15px; border-radius: 10px; margin-bottom: 15px; 
                                border-left: 5px solid #3b82f6;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <div>
                                <div style="font-size: 18px; font-weight: 700; color: #1e40af;">
                                    ${cita.hora} - ${paciente ? paciente.nombre : 'N/A'}
                                </div>
                                <div style="color: #6b7280; font-size: 14px; margin-top: 5px;">
                                    ${cita.motivo}
                                </div>
                            </div>
                            <span class="badge ${cita.estado === 'Completada' ? 'badge-success' : 'badge-warning'}">
                                ${cita.estado}
                            </span>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button class="btn btn-small btn-success" onclick="completarCita('${cita.id}'); cerrarModal();">
                                ✓ Completar
                            </button>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
    
    const modalFooter = document.querySelector('.modal-footer');
    if (modalFooter) {
        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" onclick="cerrarModal()">Cerrar</button>
        `;
    }
    
    document.getElementById('modal').classList.add('active');
}

function abrirModalCita() {
    const modalTitle = document.getElementById('modal-title');
    const formFields = document.getElementById('form-fields');
    const modalFooter = document.querySelector('.modal-footer');
    
    modalTitle.textContent = 'Nueva Cita';
    
    formFields.innerHTML = `
        <div class="form-group">
            <label>Paciente <span class="required">*</span></label>
            <select id="cita-paciente" required>
                <option value="">Seleccionar paciente...</option>
                ${pacientes.map(p => `
                    <option value="${p.id}">${p.nombre} - ${p.dni}</option>
                `).join('')}
            </select>
        </div>
        
        <div class="form-group">
            <label>Fecha <span class="required">*</span></label>
            <input type="date" id="cita-fecha" value="${new Date().toISOString().split('T')[0]}" required>
        </div>
        
        <div class="form-group">
            <label>Hora <span class="required">*</span></label>
            <input type="time" id="cita-hora" required>
        </div>
        
        <div class="form-group full-width">
            <label>Motivo de la Cita <span class="required">*</span></label>
            <input type="text" id="cita-motivo" placeholder="Ej: Revisión, Limpieza, etc." required>
        </div>
        
        <div class="form-group full-width">
            <label>Notas Adicionales</label>
            <textarea id="cita-notas" rows="3" placeholder="Observaciones o instrucciones especiales"></textarea>
        </div>
    `;
    
    // ✅ CONFIGURAR FOOTER CON BOTONES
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
    
    document.getElementById('modal').classList.add('active');
}

function guardarCita(event) {
    event.preventDefault();
    
    console.log('💾 ========== GUARDANDO CITA ==========');
    
    const fechaCita = document.getElementById('cita-fecha').value;
    const horaCita = document.getElementById('cita-hora').value;
    const pacienteId = document.getElementById('cita-paciente').value;
    const motivo = document.getElementById('cita-motivo').value;
    const notas = document.getElementById('cita-notas').value || '';
    
    if (!pacienteId || !fechaCita || !horaCita || !motivo) {
        alert('❌ Por favor completa todos los campos obligatorios');
        return;
    }
    
    const cita = {
        id: Date.now().toString(),
        pacienteId: parseInt(pacienteId),
        fecha: fechaCita,
        hora: horaCita,
        motivo: motivo,
        notas: notas,
        estado: 'Pendiente',
        fechaCreacion: new Date().toISOString()
    };
    
    console.log('➕ Agregando cita al array');
    console.log('   Citas ANTES:', citas.length);
    
    citas.push(cita);
    window.citas = citas;
    
    console.log('   Citas DESPUÉS:', citas.length);
    console.log('   Última cita:', citas[citas.length - 1]);
    
    // Guardar DIRECTAMENTE en localStorage
    if (usuarioActual && usuarioActual.id) {
        const userDataKey = `user_${usuarioActual.id}_data`;
        
        // Obtener datos actuales
        let userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
        
        // Preservar los datos existentes y actualizar solo las citas
        userData.pacientes = userData.pacientes || pacientes;
        userData.tratamientos = userData.tratamientos || tratamientos;
        userData.facturas = userData.facturas || facturas;
        userData.odontogramas = userData.odontogramas || odontogramas;
        userData.citas = citas; // ⬅️ ACTUALIZAR CITAS
        
        // Guardar
        localStorage.setItem(userDataKey, JSON.stringify(userData));
        
        console.log('✅ Guardado en localStorage');
        
        // Verificar
        const verificacion = JSON.parse(localStorage.getItem(userDataKey));
        console.log('🔍 Verificación - Citas guardadas:', verificacion.citas.length);
        
    } else {
        console.error('❌ No hay usuario activo');
        alert('❌ Error: No hay sesión activa');
        return;
    }
    
    // Navegar a la fecha de la cita
    const fechaObj = new Date(fechaCita + 'T00:00:00');
    fechaActualSemana = new Date(fechaObj);
    fechaActualMes = new Date(fechaObj);
    
    console.log('📍 Navegando a:', fechaObj.toLocaleDateString('es-ES'));
    console.log('========================================');
    
    cerrarModal();
    mostrarCitas();
    
    alert('✅ Cita programada exitosamente para el ' + formatDateCita(fechaCita));
}
function completarCita(citaId) {
    const cita = citas.find(c => c.id === citaId);
    if (!cita) return;
    
    if (confirm('¿Marcar esta cita como completada?')) {
        cita.estado = 'Completada';
        guardarDatos();
        mostrarCitas();
        alert('✅ Cita completada');
    }
}

function cancelarCita(citaId) {
    if (!confirm('¿Cancelar esta cita?')) return;
    
    const cita = citas.find(c => c.id === citaId);
    if (cita) {
        cita.estado = 'Cancelada';
        guardarDatos();
        mostrarCitas();
        alert('✅ Cita cancelada');
    }
}

function actualizarContadorCitas() {
    const hoy = new Date().toISOString().split('T')[0];
    const citasHoy = citas.filter(c => c.fecha === hoy && c.estado === 'Pendiente');
    
    const totalElement = document.getElementById('today-appointments');
    if (totalElement) {
        totalElement.textContent = citasHoy.length;
    }
}

function formatDateCita(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

// Hacer funciones globales
window.abrirModalCita = abrirModalCita;
window.guardarCita = guardarCita;
window.mostrarCitas = mostrarCitas;
window.completarCita = completarCita;
window.cancelarCita = cancelarCita;
window.cambiarVistaAgenda = cambiarVistaAgenda;
window.verCitasDelDia = verCitasDelDia;
window.irSemanaSiguiente = irSemanaSiguiente;
window.irSemanaAnterior = irSemanaAnterior;
window.irSemanaActual = irSemanaActual;
window.irMesSiguiente = irMesSiguiente;
window.irMesAnterior = irMesAnterior;
window.irMesActual = irMesActual;

console.log('✅ Sistema de citas cargado con depuración completa');