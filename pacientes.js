// ================================================
// SISTEMA ODONTOLÓGICO - GESTIÓN DE PACIENTES
// ================================================

// Variable global para window.pacientes
window.pacientes = [];

// Cargar pacientes del localStorage
function cargarPacientes() {
    const guardados = localStorage.getItem('pacientes');
    if (guardados) {
        window.pacientes = JSON.parse(guardados);
        console.log('Pacientes cargados:', window.pacientes.length);
    }
}

// Cargar al iniciar
cargarPacientes();

/**
 * Mostrar lista de window.pacientes
 */
function mostrarPacientes() {
    const tbody = document.getElementById('patients-tbody');
    
    if (window.pacientes.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        <div class="empty-state-icon">👥</div>
                        <h3>No hay window.pacientes registrados</h3>
                        <p>Comienza agregando tu primer paciente con historia clínica completa</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = window.pacientes.map(p => {
        // Calcular riesgos
        const tieneRiesgos = p.alergiaAnestesia === 'SI' || p.alergiaPenicilina === 'SI' || 
                            p.enfCardiaca === 'SI' || p.diabetes === 'SI' || p.hipertension === 'SI';
        
        return `
        <tr>
            <td>
                <div style="display: flex; flex-direction: column;">
                    <strong style="color: #1e40af;">${p.nombre}</strong>
                    ${p.dni ? `<small style="color: #6b7280;">DNI: ${p.dni}</small>` : ''}
                </div>
            </td>
            <td>
                <div style="display: flex; flex-direction: column;">
                    <span>${p.telefono}</span>
                    ${p.email ? `<small style="color: #6b7280;">${p.email}</small>` : ''}
                </div>
            </td>
            <td style="text-align: center;">
                ${p.edad || 'N/A'} años
                ${p.sexo ? `<br><small style="color: #6b7280;">(${p.sexo})</small>` : ''}
            </td>
            <td>${p.procedencia || 'N/A'}</td>
            <td>
                ${tieneRiesgos ? `
                    <span class="badge badge-danger" title="Paciente con riesgos médicos">
                        ⚠️ Riesgo
                    </span>
                ` : `
                    <span class="badge badge-success">
                        ✓ Normal
                    </span>
                `}
            </td>
            <td>${p.fechaHCL ? new Date(p.fechaHCL).toLocaleDateString('es-ES') : 'N/A'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-success btn-small" onclick="verHistoriaClinica(${p.id})" title="Ver Historia Clínica">
                        📋
                    </button>
                    <button class="btn btn-info btn-small" onclick="abrirArchivosModal(${p.id})" title="Archivos (Rayos X, estudios)">
                        📁
                    </button>
                    <button class="btn btn-warning btn-small" onclick="abrirOdontogramaModal(${p.id})" title="Odontograma">
                        🦷
                    </button>
                    <button class="btn btn-primary btn-small" onclick="editarPaciente(${p.id})" title="Editar">
                        ✏️
                    </button>
                    <button class="btn btn-danger btn-small" onclick="eliminarPaciente(${p.id})" title="Eliminar">
                        🗑️
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
}

/**
 * Buscar window.pacientes
 */
function buscarPacientes() {
    const busqueda = document.getElementById('patient-search').value.toLowerCase();
    const filtrados = window.pacientes.filter(p => 
        p.nombre.toLowerCase().includes(busqueda) || 
        p.telefono.includes(busqueda) ||
        (p.email && p.email.toLowerCase().includes(busqueda))
    );
    
    const tbody = document.getElementById('patients-tbody');
    
    if (filtrados.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">
                    <div class="empty-state">
                        <div class="empty-state-icon">🔍</div>
                        <h3>No se encontraron resultados</h3>
                        <p>Intenta con otro término de búsqueda</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = filtrados.map(p => `
        <tr>
            <td><strong>${p.nombre}</strong></td>
            <td>${p.telefono}</td>
            <td>${p.email || 'N/A'}</td>
            <td>${p.edad || 'N/A'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-info btn-small" onclick="abrirArchivosModal(${p.id})" title="Archivos">📁</button>
                    <button class="btn btn-warning btn-small" onclick="abrirOdontogramaModal(${p.id})">🦷</button>
                    <button class="btn btn-primary btn-small" onclick="editarPaciente(${p.id})">✏️</button>
                    <button class="btn btn-danger btn-small" onclick="eliminarPaciente(${p.id})">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

/**
 * Agregar nuevo paciente
 */
function agregarPaciente(data) {
    data.id = Date.now();
    window.pacientes.push(data);
    guardarDatos();
    mostrarPacientes();
    actualizarDashboard();
}

/**
 * Editar paciente existente
 */
function editarPaciente(id) {
    abrirModal('patient', id);
}

/**
 * Actualizar paciente
 */
function actualizarPaciente(id, data) {
    const index = window.pacientes.findIndex(p => p.id === id);
    if (index !== -1) {
        window.pacientes[index] = { ...data, id: id };
        guardarDatos();
        mostrarPacientes();
        actualizarDashboard();
    }
}

/**
 * Eliminar paciente
 */
function eliminarPaciente(id) {
    if (!confirm('¿Está seguro de que desea eliminar este paciente?\n\nEsta acción también eliminará todas las citas, tratamientos y el odontograma asociados.')) {
        return;
    }
    
    // Eliminar paciente
    window.pacientes = window.pacientes.filter(p => p.id !== id);
    
    // Eliminar citas asociadas
    if (typeof citas !== 'undefined') {
        citas = citas.filter(c => c.pacienteId !== id);
    }
    
    // Eliminar tratamientos asociados
    if (typeof tratamientos !== 'undefined') {
        tratamientos = tratamientos.filter(t => t.pacienteId !== id);
    }
    
    // Eliminar facturas asociadas
    if (typeof facturas !== 'undefined') {
        facturas = facturas.filter(f => f.pacienteId !== id);
    }
    
    // Eliminar odontograma asociado
    if (typeof odontogramas !== 'undefined') {
        delete odontogramas[id];
    }
    
    guardarDatos();
    mostrarPacientes();
    actualizarDashboard();
    
    // Actualizar otras vistas si están cargadas
    if (typeof mostrarCitas === 'function') mostrarCitas();
    if (typeof mostrarTratamientos === 'function') mostrarTratamientos();
    if (typeof mostrarFacturas === 'function') mostrarFacturas();
}

/**
 * Obtener paciente por ID
 */
function obtenerPaciente(id) {
    return window.pacientes.find(p => p.id === id);
}

/**
 * Ver Historia Clínica Completa
 */
function verHistoriaClinica(id) {
    const paciente = obtenerPaciente(id);
    if (!paciente) return;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const fields = document.getElementById('form-fields');
    const footer = document.querySelector('.modal-footer');
    
    // Título con estilo mejorado
    title.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0;">
            <span style="font-size: 32px;">📋</span>
            <div>
                <div style="font-size: 20px; font-weight: bold; color: #1e40af;">Historia Clínica Completa</div>
                <div style="font-size: 14px; color: #64748b; font-weight: normal; margin-top: 4px;">
                    ${paciente.nombre} • N° HCL: ${paciente.dni || paciente.id}
                </div>
            </div>
        </div>
    `;
    
    // Configurar botones del footer con estilo mejorado
    footer.innerHTML = `
        <button type="button" class="btn btn-secondary" onclick="cerrarModal()" style="display: flex; align-items: center; gap: 8px; padding: 10px 20px;">
            <span style="font-size: 18px;">❌</span>
            <span>Cerrar</span>
        </button>
        <button type="button" class="btn btn-success" onclick="exportarHistoriaClinicaPDF(${id})" style="display: flex; align-items: center; gap: 8px; padding: 10px 20px;">
            <span style="font-size: 18px;">📄</span>
            <span>Guardar PDF</span>
        </button>
        <button type="button" class="btn btn-warning" onclick="imprimirHistoriaClinica(${id})" style="display: flex; align-items: center; gap: 8px; padding: 10px 20px;">
            <span style="font-size: 18px;">🖨️</span>
            <span>Imprimir</span>
        </button>
        <button type="button" class="btn btn-primary" onclick="editarPaciente(${id})" style="display: flex; align-items: center; gap: 8px; padding: 10px 20px;">
            <span style="font-size: 18px;">✏️</span>
            <span>Editar</span>
        </button>
    `;
    
    // Generar contenido completo con scroll y estilo mejorado
    fields.innerHTML = `
        <div style="max-height: 65vh; overflow-y: auto; overflow-x: hidden; padding-right: 15px;">
            ${generarVistaHistoriaClinicaMejorada(paciente)}
        </div>
    `;
    
    modal.classList.add('active');
}

/**
 * Generar vista de historia clínica MEJORADA con diseño visual
 */
function generarVistaHistoriaClinicaMejorada(p) {
    // Obtener datos relacionados del paciente
    const citasPaciente = typeof citas !== 'undefined' ? citas.filter(c => c.pacienteId === p.id) : [];
    const tratamientosPaciente = typeof tratamientos !== 'undefined' ? tratamientos.filter(t => t.pacienteId === p.id) : [];
    const facturasPaciente = typeof facturas !== 'undefined' ? facturas.filter(f => f.pacienteId === p.id) : [];
    const tieneOdontograma = typeof odontogramas !== 'undefined' && odontogramas[p.id];
    
    return `
        <div style="font-size: 13px; color: #1e293b; line-height: 1.6;">
            
            <!-- Datos Personales -->
            <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #3b82f6; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <h2 style="color: #1e40af; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #3b82f6;">
                    <span style="font-size: 28px;">📋</span> DATOS PERSONALES DEL PACIENTE
                </h2>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                    ${crearCampoVistaMejorado('Apellidos y Nombres', p.nombre, '👤')}
                    ${crearCampoVistaMejorado('DNI/N°HCL', p.dni, '🆔')}
                    ${crearCampoVistaMejorado('Edad', p.edad ? p.edad + ' años' : 'N/A', '🎂')}
                    ${crearCampoVistaMejorado('Sexo', p.sexo === 'M' ? 'Masculino (M)' : p.sexo === 'F' ? 'Femenino (F)' : 'N/A', '⚧')}
                    ${crearCampoVistaMejorado('Teléfono / Celular', p.telefono, '📱')}
                    ${crearCampoVistaMejorado('Email', p.email || 'N/A', '📧')}
                    ${crearCampoVistaMejorado('Procedencia', p.procedencia || 'N/A', '📍')}
                    ${crearCampoVistaMejorado('Ocupación', p.ocupacion || 'N/A', '💼')}
                    ${crearCampoVistaMejorado('Estado Civil', p.estadoCivil || 'N/A', '💑')}
                    ${crearCampoVistaMejorado('Religión', p.religion || 'N/A', '✨')}
                    ${crearCampoVistaMejorado('Dirección Domiciliaria', p.direccion || 'N/A', '🏠', true)}
                    ${crearCampoVistaMejorado('Apoderado / Responsable', p.apoderado || 'N/A', '👨‍👩‍👧')}
                    ${crearCampoVistaMejorado('Fecha de Apertura HCL', p.fechaHCL ? new Date(p.fechaHCL).toLocaleDateString('es-ES', {day: '2-digit', month: 'long', year: 'numeric'}) : 'N/A', '📅')}
                </div>
            </div>

            <!-- Estado de Tratamiento -->
            <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #10b981; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <h2 style="color: #059669; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #10b981;">
                    <span style="font-size: 28px;">💊</span> ESTADO DE TRATAMIENTO
                </h2>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                    ${crearCampoRespuestaMejorado('¿Está bajo tratamiento dental o médico?', p.tratamientoMedico)}
                    ${crearCampoVistaMejorado('Tipo de Tratamiento', p.tipoTratamiento || 'N/A', '💉')}
                    ${crearCampoVistaMejorado('Medicamentos Recetados', p.medicamentosRecetados || 'N/A', '💊', true)}
                </div>
            </div>

            <!-- Examen, Hábitos y Motivo de Consulta -->
            <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #f59e0b; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <h2 style="color: #92400e; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #f59e0b;">
                    <span style="font-size: 28px;">🔍</span> EXAMEN, HÁBITOS Y MOTIVO DE CONSULTA
                </h2>
                
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;">
                    <!-- EXAMEN DE TEJIDOS -->
                    <div style="background: white; padding: 15px; border-radius: 10px; border: 2px solid #fbbf24;">
                        <h3 style="color: #92400e; font-size: 16px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #fbbf24; font-weight: bold; display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 20px;">🦷</span> Examen de Tejidos
                        </h3>
                        <div style="margin-bottom: 10px;">
                            <strong style="display: block; margin-bottom: 5px; font-size: 13px; color: #92400e;">TEJIDOS DUROS:</strong>
                            <div style="font-size: 12px; color: #475569; padding-left: 10px;">
                                ${p.examenEsmalte ? '✓ Esmalte<br>' : ''}
                                ${p.examenDentina ? '✓ Dentina<br>' : ''}
                                ${!p.examenEsmalte && !p.examenDentina ? '<span style="color: #9ca3af;">Ninguno seleccionado</span>' : ''}
                            </div>
                        </div>
                        <div style="margin-bottom: 10px;">
                            <strong style="display: block; margin-bottom: 5px; font-size: 13px; color: #92400e;">TEJIDOS BLANDOS:</strong>
                            <div style="font-size: 12px; color: #475569; padding-left: 10px;">
                                ${p.examenEncia ? '✓ Encía<br>' : ''}
                                ${p.examenEpitelial ? '✓ Epitelial<br>' : ''}
                                ${p.examenFrenillos ? '✓ Frenillos<br>' : ''}
                                ${p.examenVeloPaladar ? '✓ Velo del Paladar<br>' : ''}
                                ${p.examenCarrillos ? '✓ Carrillos<br>' : ''}
                                ${!p.examenEncia && !p.examenEpitelial && !p.examenFrenillos && !p.examenVeloPaladar && !p.examenCarrillos ? '<span style="color: #9ca3af;">Ninguno seleccionado</span>' : ''}
                            </div>
                        </div>
                        <div>
                            <strong style="display: block; margin-bottom: 5px; font-size: 13px; color: #92400e;">OCLUSIÓN:</strong>
                            <div style="font-size: 12px; color: #475569; padding-left: 10px;">
                                ${p.examenMordidaVertical ? '✓ Mordida Vertical<br>' : ''}
                                ${p.examenDesgaste ? '✓ Desgaste<br>' : ''}
                                ${p.examenIntercuspideo ? '✓ Intercuspídeo<br>' : ''}
                                ${!p.examenMordidaVertical && !p.examenDesgaste && !p.examenIntercuspideo ? '<span style="color: #9ca3af;">Ninguno seleccionado</span>' : ''}
                            </div>
                        </div>
                    </div>

                    <!-- HÁBITOS -->
                    <div style="background: white; padding: 15px; border-radius: 10px; border: 2px solid #fbbf24;">
                        <h3 style="color: #92400e; font-size: 16px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #fbbf24; font-weight: bold; display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 20px;">🎯</span> Hábitos
                        </h3>
                        <div style="font-size: 12px; color: #475569; margin-bottom: 10px; padding-left: 10px;">
                            ${p.habitoOnicofagia ? '✓ Onicofagia<br>' : ''}
                            ${p.habitoContracciones ? '✓ Contracciones Musculares<br>' : ''}
                            ${p.habitoHablarDormido ? '✓ Hablar Dormido<br>' : ''}
                            ${p.habitoRespiracionBucal ? '✓ Respiración Bucal<br>' : ''}
                            ${!p.habitoOnicofagia && !p.habitoContracciones && !p.habitoHablarDormido && !p.habitoRespiracionBucal ? '<span style="color: #9ca3af;">Ninguno seleccionado</span><br>' : ''}
                        </div>
                        <div style="margin-bottom: 10px;">
                            <strong style="display: block; margin-bottom: 5px; font-size: 13px; color: #92400e;">CHUPADORES DE:</strong>
                            <div style="font-size: 12px; color: #475569; padding-left: 10px;">
                                ${p.habitoLabios ? '✓ Labios<br>' : ''}
                                ${p.habitoLengua ? '✓ Lengua<br>' : ''}
                                ${p.habitoDedos ? '✓ Dedos<br>' : ''}
                                ${!p.habitoLabios && !p.habitoLengua && !p.habitoDedos ? '<span style="color: #9ca3af;">Ninguno seleccionado</span>' : ''}
                            </div>
                        </div>
                        ${p.higieneBucal ? `
                            <div style="margin-top: 10px; padding: 8px; background: #fef3c7; border-radius: 6px; border-left: 3px solid #f59e0b;">
                                <strong style="font-size: 12px; color: #92400e;">Higiene Bucal:</strong>
                                <div style="font-size: 12px; color: #475569; margin-top: 4px;">${p.higieneBucal}</div>
                            </div>
                        ` : ''}
                    </div>

                    <!-- MOTIVO DE CONSULTA -->
                    <div style="background: white; padding: 15px; border-radius: 10px; border: 2px solid #fbbf24;">
                        <h3 style="color: #92400e; font-size: 16px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #fbbf24; font-weight: bold; display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 20px;">🏥</span> Motivo de Consulta
                        </h3>
                        <div style="font-size: 12px; color: #475569; padding-left: 10px;">
                            ${p.motivoEmergencia ? '✓ ⚠️ Emergencia<br>' : ''}
                            ${p.motivoRevision ? '✓ 🔍 Revisión<br>' : ''}
                            ${p.motivoLesionCaries ? '✓ 🦷 Lesión Caries<br>' : ''}
                            ${p.motivoOdontoxesis ? '✓ 💥 Odontoxesis<br>' : ''}
                            ${p.motivoEndodoncia ? '✓ 🔬 Endodoncia<br>' : ''}
                            ${p.motivoProstodoncia ? '✓ 🦷 Prostodoncia<br>' : ''}
                            ${p.motivoExtraccion ? '✓ 🪥 Extracción<br>' : ''}
                            ${p.motivoAmalgamas ? '✓ ⚫ Amalgamas<br>' : ''}
                            ${!p.motivoEmergencia && !p.motivoRevision && !p.motivoLesionCaries && !p.motivoOdontoxesis && !p.motivoEndodoncia && !p.motivoProstodoncia && !p.motivoExtraccion && !p.motivoAmalgamas ? '<span style="color: #9ca3af;">Ninguno seleccionado</span>' : ''}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Enfermedades Personales -->
            <div style="background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #ef4444; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <h2 style="color: #991b1b; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #ef4444;">
                    <span style="font-size: 28px;">🏥</span> ENFERMEDADES PERSONALES
                </h2>
                
                <div style="background: white; padding: 15px; border-radius: 10px; border: 2px solid #fca5a5;">
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 15px;">
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfRaiz ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfRaiz ? '☑' : '☐'} Raíz</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfAbscesos ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfAbscesos ? '☑' : '☐'} Abscesos</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfInsercion ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfInsercion ? '☑' : '☐'} Inserción</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfOclusion ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfOclusion ? '☑' : '☐'} Oclusión</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfMareos ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfMareos ? '☑' : '☐'} Mareos</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfOtros ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfOtros ? '☑' : '☐'} Otros</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.embarazada === 'SI' ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.embarazada === 'SI' ? '☑' : '☐'} 🤰 Embarazada ${p.mesesEmbarazo ? '(' + p.mesesEmbarazo + ' meses)' : ''}</div>
                        <div></div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfCardiaca === 'SI' ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfCardiaca === 'SI' ? '☑' : '☐'} ❤️ Cardiovascular</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfNervioso ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfNervioso ? '☑' : '☐'} 🧠 Nervioso</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.asma === 'SI' ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.asma === 'SI' ? '☑' : '☐'} 🫁 Respiratorio</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfHemorrhagica ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfHemorrhagica ? '☑' : '☐'} 🩸 Hemorrágica</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfLaboratorio ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfLaboratorio ? '☑' : '☐'} 🧪 Laboratorio</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfRadiologico ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfRadiologico ? '☑' : '☐'} 📷 Radiológico</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfRenal === 'SI' ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfRenal === 'SI' ? '☑' : '☐'} 🩺 Renal</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfDigestivo ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfDigestivo ? '☐' : '☐'} 🍽️ Digestivo</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.diabetes === 'SI' ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.diabetes === 'SI' ? '☑' : '☐'} 💉 Diabetes</div>
                        <div style="font-size: 12px; padding: 6px; background: ${p.enfArtritis ? '#fee2e2' : 'transparent'}; border-radius: 4px;">${p.enfArtritis ? '☑' : '☐'} 🦴 Artritis</div>
                    </div>

                    ${p.otrasAlergias || p.alimentacion ? `
                        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 15px;">
                            ${p.otrasAlergias ? crearCampoVistaMejorado('Alergias', p.otrasAlergias, '⚠️') : ''}
                            ${p.alimentacion ? crearCampoVistaMejorado('Alimentación', p.alimentacion, '🍽️') : ''}
                        </div>
                    ` : ''}
                </div>
            </div>

            <!-- Riesgos y Alergias Adicionales-->
            ${p.alergiaAnestesia || p.alergiaPenicilina ? `
                <div style="background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #f59e0b; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <h2 style="color: #92400e; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #f59e0b;">
                        <span style="font-size: 28px;">⚠️</span> RIESGOS Y ALERGIAS IMPORTANTES
                    </h2>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                        ${crearCampoRespuestaMejorado('¿Es alérgico a la anestesia dental?', p.alergiaAnestesia, '💉')}
                        ${crearCampoRespuestaMejorado('¿Es alérgico a la penicilina?', p.alergiaPenicilina, '💊')}
                    </div>
                </div>
            ` : ''}

            
            <!-- Historial de Tratamientos -->
            ${tratamientosPaciente.length > 0 ? `
                <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #10b981; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <h2 style="color: #059669; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #10b981;">
                        <span style="font-size: 28px;">📋</span> HISTORIAL DE TRATAMIENTOS (${tratamientosPaciente.length})
                    </h2>
                    ${tratamientosPaciente.sort((a,b) => new Date(b.fecha) - new Date(a.fecha)).map((t, index) => `
                        <div style="background: white; padding: 18px; border-radius: 10px; margin-bottom: 15px; border-left: 5px solid #10b981;">
                            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
                                <div>
                                    <h3 style="color: #065f46; margin: 0 0 5px 0; font-size: 16px;">Tratamiento #${tratamientosPaciente.length - index}</h3>
                                    <p style="color: #6b7280; margin: 0; font-size: 12px;">📅 ${new Date(t.fecha).toLocaleDateString('es-ES', {day: '2-digit', month: 'long', year: 'numeric'})}</p>
                                </div>
                                <span class="badge badge-info" style="font-size: 12px; padding: 6px 12px;">${t.tipo}</span>
                            </div>
                            <div style="display: grid; gap: 10px;">
                                <div>
                                    <strong style="color: #059669;">📋 Diagnóstico:</strong>
                                    <p style="margin: 5px 0 0 20px; color: #1e293b;">${t.diagnostico}</p>
                                </div>
                                <div>
                                    <strong style="color: #059669;">💊 Tratamiento Realizado:</strong>
                                    <p style="margin: 5px 0 0 20px; color: #1e293b;">${t.descripcion}</p>
                                </div>
                                ${t.notas ? `
                                    <div>
                                        <strong style="color: #059669;">📝 Notas Adicionales:</strong>
                                        <p style="margin: 5px 0 0 20px; color: #1e293b;">${t.notas}</p>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            <!-- Historial de Facturación -->
            ${facturasPaciente.length > 0 ? `
                <div style="background: linear-gradient(135deg, #fefce8 0%, #fef3c7 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #eab308; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <h2 style="color: #854d0e; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #eab308;">
                        <span style="font-size: 28px;">💰</span> HISTORIAL DE FACTURACIÓN
                    </h2>
                    <table style="width: 100%; border-collapse: collapse; border: 2px solid #fde047; background: white; border-radius: 8px; overflow: hidden;">
                        <thead>
                            <tr style="background: #eab308; color: white;">
                                <th style="padding: 12px; text-align: left; font-size: 13px;">Fecha</th>
                                <th style="padding: 12px; text-align: left; font-size: 13px;">Concepto</th>
                                <th style="padding: 12px; text-align: right; font-size: 13px;">Monto</th>
                                <th style="padding: 12px; text-align: center; font-size: 13px;">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${facturasPaciente.sort((a,b) => new Date(b.fecha) - new Date(a.fecha)).map(f => `
                                <tr style="border-bottom: 1px solid #fef3c7;">
                                    <td style="padding: 10px;">${new Date(f.fecha).toLocaleDateString('es-ES')}</td>
                                    <td style="padding: 10px;">${f.concepto}</td>
                                    <td style="padding: 10px; text-align: right; font-weight: bold; color: #059669;">$${parseFloat(f.monto).toFixed(2)}</td>
                                    <td style="padding: 10px; text-align: center;">
                                        <span class="badge badge-${f.estado === 'pagado' ? 'success' : 'warning'}" style="font-size: 11px;">
                                            ${f.estado === 'pagado' ? '✓ PAGADO' : '⏱ PENDIENTE'}
                                        </span>
                                    </td>
                                </tr>
                            `).join('')}
                            <tr style="background: #fef3c7; font-weight: bold;">
                                <td colspan="2" style="padding: 12px; text-align: right;">TOTAL:</td>
                                <td style="padding: 12px; text-align: right; color: #059669; font-size: 16px;">
                                    $${facturasPaciente.reduce((sum, f) => sum + parseFloat(f.monto || 0), 0).toFixed(2)}
                                </td>
                                <td></td>
                            </tr>
                        </tbody>
                    </table>
                    <div style="margin-top: 15px; padding: 12px; background: white; border-radius: 8px; border-left: 4px solid #eab308;">
                        <strong style="color: #854d0e;">💰 Resumen Financiero:</strong>
                        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 8px;">
                            <div>
                                <span style="color: #6b7280; font-size: 12px;">Total Facturado:</span>
                                <div style="color: #1e293b; font-weight: bold;">$${facturasPaciente.reduce((sum, f) => sum + parseFloat(f.monto || 0), 0).toFixed(2)}</div>
                            </div>
                            <div>
                                <span style="color: #6b7280; font-size: 12px;">Total Pagado:</span>
                                <div style="color: #059669; font-weight: bold;">$${facturasPaciente.filter(f => f.estado === 'pagado').reduce((sum, f) => sum + parseFloat(f.monto || 0), 0).toFixed(2)}</div>
                            </div>
                            <div>
                                <span style="color: #6b7280; font-size: 12px;">Saldo Pendiente:</span>
                                <div style="color: #dc2626; font-weight: bold;">$${facturasPaciente.filter(f => f.estado === 'pendiente').reduce((sum, f) => sum + parseFloat(f.monto || 0), 0).toFixed(2)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            ` : ''}

            <!-- Odontograma -->
            ${tieneOdontograma ? `
                <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #0ea5e9; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <h2 style="color: #0369a1; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #0ea5e9;">
                        <span style="font-size: 28px;">🦷</span> ODONTOGRAMA DENTAL
                    </h2>
                    <div style="text-align: center; padding: 20px; background: white; border-radius: 10px; border: 2px solid #7dd3fc;">
                        <p style="color: #0369a1; font-size: 14px; margin-bottom: 15px;">El odontograma digital del paciente se encuentra registrado en el sistema.</p>
                        <p style="color: #6b7280; font-size: 12px;">Para ver el odontograma completo, acceda al módulo de Odontograma desde la aplicación.</p>
                        <div style="margin-top: 15px; padding: 15px; background: #e0f2fe; border-radius: 8px;">
                            <strong style="color: #0369a1;">📊 Estado del Odontograma:</strong>
                            <p style="margin: 5px 0 0 0; color: #0c4a6e;">✓ Registrado y disponible en el sistema</p>
                        </div>
                    </div>
                </div>
            ` : ''}

            <!-- Observaciones Generales -->
            ${p.notas ? `
                <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #64748b; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <h2 style="color: #475569; margin: 0 0 18px 0; padding-bottom: 10px; font-size: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 3px solid #94a3b8;">
                        <span style="font-size: 28px;">📝</span> OBSERVACIONES GENERALES
                    </h2>
                    <div style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #94a3b8;">
                        <p style="color: #1e293b; line-height: 1.8; white-space: pre-wrap;">${p.notas}</p>
                    </div>
                </div>
            ` : ''}

        </div>
    `;
}

/**
 * Crear campo de vista MEJORADO con iconos
 */
function crearCampoVistaMejorado(label, valor, icono = '📌', fullWidth = false) {
    if (!valor || valor === 'undefined' || valor === 'N/A') valor = '<span style="color: #9ca3af;">No especificado</span>';
    return `
        <div style="${fullWidth ? 'grid-column: 1 / -1;' : ''} background: white; padding: 12px; border-radius: 8px; border-left: 3px solid #3b82f6;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <span style="font-size: 16px;">${icono}</span>
                <strong style="color: #475569; font-size: 13px;">${label}:</strong>
            </div>
            <span style="color: #1e293b; font-size: 14px; padding-left: 24px; display: block;">${valor}</span>
        </div>
    `;
}

/**
 * Crear campo de respuesta SI/NO MEJORADO
 */
function crearCampoRespuestaMejorado(pregunta, respuesta, icono = '❓') {
    const color = respuesta === 'SI' ? '#dc2626' : respuesta === 'NO' ? '#059669' : '#6b7280';
    const bgColor = respuesta === 'SI' ? '#fee2e2' : respuesta === 'NO' ? '#d1fae5' : '#f3f4f6';
    const badge = respuesta === 'SI' ? 'badge-danger' : respuesta === 'NO' ? 'badge-success' : 'badge-secondary';
    return `
        <div style="background: white; padding: 12px; border-radius: 8px; border-left: 3px solid ${color};">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <span style="font-size: 16px;">${icono}</span>
                <strong style="color: #475569; font-size: 13px;">${pregunta}</strong>
            </div>
            <div style="padding-left: 24px;">
                <span class="badge ${badge}" style="font-size: 13px; padding: 6px 12px; background: ${bgColor}; color: ${color};">${respuesta || 'N/A'}</span>
            </div>
        </div>
    `;
}
/**
 * Crear campo de vista
 */
function crearCampoVista(label, valor, fullWidth = false) {
    if (!valor || valor === 'undefined') valor = 'N/A';
    return `
        <div style="${fullWidth ? 'grid-column: 1 / -1;' : ''}">
            <strong style="color: #475569; display: block; margin-bottom: 4px;">${label}:</strong>
            <span style="color: #1e293b;">${valor}</span>
        </div>
    `;
}

/**
 * Crear campo de respuesta SI/NO
 */
function crearCampoRespuesta(pregunta, respuesta) {
    const color = respuesta === 'SI' ? '#dc2626' : respuesta === 'NO' ? '#059669' : '#6b7280';
    const badge = respuesta === 'SI' ? 'badge-danger' : respuesta === 'NO' ? 'badge-success' : 'badge-secondary';
    return `
        <div>
            <strong style="color: #475569; display: block; margin-bottom: 4px;">${pregunta}</strong>
            <span class="badge ${badge}">${respuesta || 'N/A'}</span>
        </div>
    `;
}

/**
 * Crear fila de vista de antecedente
 */
function crearFilaVistaAntecedente(label, valor) {
    const badge = valor === 'SI' ? 
        '<span class="badge badge-danger">SI</span>' : 
        valor === 'NO' ? 
        '<span class="badge badge-success">NO</span>' : 
        '<span class="badge badge-secondary">N/A</span>';
    
    return `
        <tr style="border-bottom: 1px solid #fca5a5;">
            <td style="padding: 8px;">${label}</td>
            <td style="padding: 8px; text-align: center;">${badge}</td>
        </tr>
    `;
}

/**
 * Exportar Historia Clínica a PDF
 */
function exportarHistoriaClinicaPDF(id) {
    const paciente = obtenerPaciente(id);
    if (!paciente) return;
    
    // Crear contenedor temporal con el HTML
    const contenedor = document.createElement('div');
    contenedor.style.cssText = `
        position: absolute;
        left: -9999px;
        width: 210mm;
        background: white;
        padding: 15mm;
        font-family: Arial, sans-serif;
    `;
    
    // Generar el mismo contenido que imprimirHistoriaClinica pero sin los estilos inline complejos
    contenedor.innerHTML = generarContenidoHistoriaParaPDF(paciente);
    document.body.appendChild(contenedor);
    
    // Configurar html2pdf
    const opciones = {
        margin: 0,
        filename: `Historia_Clinica_${paciente.nombre.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2,
            useCORS: true,
            logging: false,
            letterRendering: true,
            windowWidth: 794,  // A4 width in pixels at 96 DPI
            windowHeight: 1123  // A4 height in pixels at 96 DPI
        },
        jsPDF: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait'
        }
    };
    
    // Mostrar notificación
    mostrarNotificacion('Generando PDF, por favor espere...', 'info');
    
    // Generar PDF
    if (typeof html2pdf !== 'undefined') {
        html2pdf().set(opciones).from(contenedor).save().then(() => {
            document.body.removeChild(contenedor);
            mostrarNotificacion('✅ PDF generado exitosamente', 'success');
        }).catch(error => {
            console.error('Error al generar PDF:', error);
            document.body.removeChild(contenedor);
            mostrarNotificacion('❌ Error al generar PDF', 'error');
        });
    } else {
        document.body.removeChild(contenedor);
        mostrarNotificacion('⚠️ Librería PDF no disponible. Use imprimir.', 'warning');
    }
}

// Nueva función para generar contenido optimizado para PDF
function generarContenidoHistoriaParaPDF(paciente) {
    return `
        <div style="font-family: Arial; font-size: 11px; line-height: 1.4;">
            <div style="text-align: center; font-weight: bold; font-size: 18px; padding: 10px; background: #e0e0e0; border: 2px solid #000; margin-bottom: 10px;">
                HISTORIA CLÍNICA DENTAL
            </div>
            
            <div style="border: 1px solid #000; padding: 8px; margin-bottom: 8px;">
                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 5px; margin-bottom: 5px;">
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">NOMBRE DEL PACIENTE:</strong> ${paciente.nombre || ''}
                    </div>
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">FECHA:</strong> ${new Date().toLocaleDateString('es-PE')}
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 5px; margin-bottom: 5px;">
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">DOMICILIO:</strong> ${paciente.direccion || ''}
                    </div>
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">TÉRMINO TRAT.:</strong> _____________
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 5px;">
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">TEL:</strong> ${paciente.telefono || ''}
                    </div>
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">OCUPACIÓN:</strong> ${paciente.ocupacion || ''}
                    </div>
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">EDAD:</strong> ${paciente.edad || ''}
                    </div>
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">SEXO:</strong> ${paciente.sexo || ''}
                    </div>
                </div>
            </div>
            
            <div style="border: 1px solid #000; padding: 8px; margin-bottom: 8px;">
                <div style="border: 1px solid #000; padding: 4px; margin-bottom: 5px;">
                    <strong style="font-size: 9px;">¿ESTÁ BAJO TRATAMIENTO DENTAL O MÉDICO?</strong> ${paciente.tratamientoMedico || ''}
                </div>
            </div>
            
            <div style="border: 2px solid #000; padding: 8px; margin: 10px 0; text-align: center;">
                <img src="odonto.png" style="width: 100%; height: auto; max-height: 250px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-top: 5px;">
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">COLOR:</strong> _____________
                    </div>
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">DR.:</strong> _____________
                    </div>
                </div>
            </div>
            
            <div style="border: 1px solid #000; padding: 5px; margin-bottom: 8px;">
                <div style="text-align: center; font-weight: bold; font-size: 10px; background: #e0e0e0; padding: 3px; margin-bottom: 5px;">
                    ENFERMEDADES PERSONALES
                </div>
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px; font-size: 9px;">
                    <div>☐ RAÍZ</div>
                    <div>☐ ABSCESOS</div>
                    <div>☐ INSERCIÓN</div>
                    <div>☐ OCLUSIÓN</div>
                    <div>${paciente.embarazada === 'SI' ? '☑' : '☐'} EMBARAZADA</div>
                    <div>☐ MAREOS</div>
                    <div>${paciente.enfCardiaca === 'SI' ? '☑' : '☐'} CARDIOVASCULAR</div>
                    <div>☐ NERVIOSO</div>
                    <div>${paciente.asma === 'SI' ? '☑' : '☐'} RESPIRATORIO</div>
                    <div>☐ HEMORRÁGICA</div>
                    <div>${paciente.enfRenal === 'SI' ? '☑' : '☐'} RENAL</div>
                    <div>☐ DIGESTIVO</div>
                    <div>${paciente.diabetes === 'SI' ? '☑' : '☐'} DIABETES</div>
                    <div>☐ ARTRITIS</div>
                    <div>☐ OTROS</div>
                    <div>☐ LABORATORIO</div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-top: 5px;">
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">ALERGIAS:</strong> ${paciente.otrasAlergias || ''}
                    </div>
                    <div style="border: 1px solid #000; padding: 4px;">
                        <strong style="font-size: 9px;">ALIMENTACIÓN:</strong> _____________
                    </div>
                </div>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #000;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; text-align: center;">
                    <div>
                        <div style="border-top: 2px solid #000; padding-top: 10px; margin: 0 20px;">
                            <strong>Firma del Odontólogo</strong>
                            <div style="margin-top: 10px; font-size: 10px;">
                                <div>Dr(a). _____________________</div>
                                <div style="margin-top: 5px;">Colegiatura: __________</div>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div style="border-top: 2px solid #000; padding-top: 10px; margin: 0 20px;">
                            <strong>Firma del Paciente</strong>
                            <div style="margin-top: 10px; font-size: 10px;">
                                Acepto y autorizo el tratamiento
                            </div>
                        </div>
                    </div>
                </div>
                <div style="text-align: center; margin-top: 20px; padding: 10px; background: #f5f5f5; border: 1px solid #000; font-size: 10px;">
                    <strong>CLÍNICA DENTAL D'JULIACA</strong> • Sistema DentalPro v1.1
                </div>
            </div>
        </div>
    `;
}

/**
 * Mostrar notificación temporal
 */
function mostrarNotificacion(mensaje, tipo = 'info') {
    const notificacion = document.createElement('div');
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${tipo === 'success' ? '#10b981' : tipo === 'error' ? '#ef4444' : tipo === 'warning' ? '#f59e0b' : '#3b82f6'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    notificacion.textContent = mensaje;
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => document.body.removeChild(notificacion), 300);
    }, 3000);
}
function imprimirHistoriaClinica(pacienteId) {
    const paciente = pacientes.find(p => p.id === pacienteId);
    if (!paciente) {
        alert('Paciente no encontrado');
        return;
    }
    
    const ventanaImpresion = window.open('', '_blank');
    ventanaImpresion.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Historia Clínica - ${paciente.nombre}</title>
            <meta charset="UTF-8">
            <style>
                @page {
                    size: A4;
                    margin: 10mm;
                }
                
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                
                body {
                    font-family: Arial, sans-serif;
                    font-size: 10px;
                    line-height: 1.3;
                    color: #000;
                }
                
                .container {
                    width: 100%;
                    border: 2px solid #000;
                    padding: 8px;
                }
                
                .header {
                    text-align: center;
                    font-weight: bold;
                    font-size: 16px;
                    margin-bottom: 8px;
                    padding: 8px;
                    background: #e0e0e0;
                    border: 1px solid #000;
                }
                
                .section {
                    border: 1px solid #000;
                    margin-bottom: 5px;
                    padding: 5px;
                }
                
                .row {
                    display: flex;
                    gap: 5px;
                    margin-bottom: 5px;
                }
                
                .field {
                    flex: 1;
                    border: 1px solid #000;
                    padding: 4px;
                    min-height: 24px;
                    display: flex;
                    align-items: center;
                }
                
                .field-label {
                    font-weight: bold;
                    margin-right: 5px;
                    font-size: 8px;
                    text-transform: uppercase;
                }
                
                .field-value {
                    flex: 1;
                    border-bottom: 1px solid #000;
                    min-height: 16px;
                    font-size: 9px;
                }
                
                .odontogram-section {
                    border: 2px solid #000;
                    padding: 8px;
                    margin: 8px 0;
                }
                
                .odontogram-image {
                    width: 100%;
                    height: auto;
                    max-height: 220px;
                    object-fit: contain;
                }
                
                .exam-title {
                    font-weight: bold;
                    font-size: 10px;
                    margin-bottom: 5px;
                    background: #e0e0e0;
                    padding: 3px;
                    text-align: center;
                }
                
                .checkbox-item {
                    font-size: 8px;
                    margin: 2px 0;
                }
                
                .checkbox {
                    display: inline-block;
                    width: 10px;
                    height: 10px;
                    border: 1px solid #000;
                    margin-right: 4px;
                    vertical-align: middle;
                }
                
                .checkbox.checked::after {
                    content: "✓";
                    font-size: 9px;
                    font-weight: bold;
                    line-height: 10px;
                    display: block;
                    text-align: center;
                }
                
                .enfermedades-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 4px;
                    padding: 5px;
                }
                
                .firma-section {
                    margin-top: 40px;
                    padding-top: 20px;
                    border-top: 2px solid #000;
                    page-break-inside: avoid;
                }
                
                .firmas-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 60px;
                    margin-bottom: 20px;
                }
                
                .firma-line {
                    border-top: 2px solid #000;
                    padding-top: 10px;
                    margin: 0 20px;
                    text-align: center;
                }
                
                .footer-final {
                    text-align: center;
                    padding: 10px;
                    background: #f5f5f5;
                    border: 1px solid #000;
                    font-size: 10px;
                }
                
                @media print {
                    body { margin: 0; padding: 0; }
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">HISTORIA CLÍNICA DENTAL</div>
                
                <div class="section">
                    <div class="row">
                        <div class="field" style="flex: 2;">
                            <span class="field-label">Nombre del Paciente:</span>
                            <span class="field-value">${paciente.nombre || ''}</span>
                        </div>
                        <div class="field">
                            <span class="field-label">Fecha:</span>
                            <span class="field-value">${new Date().toLocaleDateString('es-PE')}</span>
                        </div>
                    </div>
                    
                    <div class="row">
                        <div class="field" style="flex: 2;">
                            <span class="field-label">Domicilio:</span>
                            <span class="field-value">${paciente.direccion || ''}</span>
                        </div>
                        <div class="field">
                            <span class="field-label">Término Trat.:</span>
                            <span class="field-value"></span>
                        </div>
                    </div>
                    
                    <div class="row">
                        <div class="field">
                            <span class="field-label">Tel:</span>
                            <span class="field-value">${paciente.telefono || ''}</span>
                        </div>
                        <div class="field">
                            <span class="field-label">Ocupación:</span>
                            <span class="field-value">${paciente.ocupacion || ''}</span>
                        </div>
                        <div class="field">
                            <span class="field-label">Edad:</span>
                            <span class="field-value">${paciente.edad || ''}</span>
                        </div>
                        <div class="field">
                            <span class="field-label">Sexo:</span>
                            <span class="field-value">${paciente.sexo || ''}</span>
                        </div>
                    </div>
                    
                    <div class="row">
                        <div class="field" style="flex: 2;">
                            <span class="field-label">Referencia:</span>
                            <span class="field-value">${paciente.procedencia || ''}</span>
                        </div>
                        <div class="field">
                            <span class="field-label">DNI:</span>
                            <span class="field-value">${paciente.dni || ''}</span>
                        </div>
                    </div>
                </div>
                
                <div class="section">
                    <div class="field">
                        <span class="field-label">¿Está bajo tratamiento dental o médico?</span>
                        <span class="field-value">${paciente.tratamientoMedico || ''}</span>
                    </div>
                </div>
                
                <div class="odontogram-section">
                    <img src="odonto.png" class="odontogram-image" alt="Odontograma">
                    <div class="row" style="margin-top: 8px;">
                        <div class="field">
                            <span class="field-label">Color:</span>
                            <span class="field-value"></span>
                        </div>
                        <div class="field">
                            <span class="field-label">Dr.:</span>
                            <span class="field-value"></span>
                        </div>
                    </div>
                </div>
                
                <div class="section">
                    <div class="exam-title">ENFERMEDADES PERSONALES</div>
                    <div class="enfermedades-grid">
                        <div class="checkbox-item"><span class="checkbox"></span> RAÍZ</div>
                        <div class="checkbox-item"><span class="checkbox"></span> ABSCESOS</div>
                        <div class="checkbox-item"><span class="checkbox"></span> INSERCIÓN</div>
                        <div class="checkbox-item"><span class="checkbox"></span> OCLUSIÓN</div>
                        <div class="checkbox-item"><span class="checkbox ${paciente.embarazada === 'SI' ? 'checked' : ''}"></span> EMBARAZADA</div>
                        <div class="checkbox-item"><span class="checkbox"></span> MAREOS</div>
                        <div class="checkbox-item"><span class="checkbox ${paciente.enfCardiaca === 'SI' ? 'checked' : ''}"></span> CARDIOVASCULAR</div>
                        <div class="checkbox-item"><span class="checkbox"></span> NERVIOSO</div>
                        <div class="checkbox-item"><span class="checkbox ${paciente.asma === 'SI' ? 'checked' : ''}"></span> RESPIRATORIO</div>
                        <div class="checkbox-item"><span class="checkbox"></span> HEMORRÁGICA</div>
                        <div class="checkbox-item"><span class="checkbox ${paciente.enfRenal === 'SI' ? 'checked' : ''}"></span> RENAL</div>
                        <div class="checkbox-item"><span class="checkbox"></span> DIGESTIVO</div>
                        <div class="checkbox-item"><span class="checkbox ${paciente.diabetes === 'SI' ? 'checked' : ''}"></span> DIABETES</div>
                        <div class="checkbox-item"><span class="checkbox"></span> ARTRITIS</div>
                        <div class="checkbox-item"><span class="checkbox"></span> OTROS</div>
                        <div class="checkbox-item"><span class="checkbox"></span> LABORATORIO</div>
                    </div>
                    <div class="row" style="margin-top: 5px;">
                        <div class="field">
                            <span class="field-label">Alergias:</span>
                            <span class="field-value">${paciente.otrasAlergias || ''}</span>
                        </div>
                        <div class="field">
                            <span class="field-label">Alimentación:</span>
                            <span class="field-value"></span>
                        </div>
                    </div>
                </div>
                
                <div class="firma-section">
                    <div class="firmas-grid">
                        <div>
                            <div class="firma-line">
                                <!-- Espacio para firmar -->
                                <div style="min-height: 60px; margin-bottom: 10px;"></div>
                                <!-- Línea de firma -->
                                <div style="border-top: 2px solid #000; padding-top: 8px;">
                                    <strong style="font-size: 11px;">Firma del Odontólogo</strong>
                                </div>
                                <div style="margin-top: 8px; font-size: 9px;">
                                    <div>Dr(a). _____________________</div>
                                    <div style="margin-top: 5px;">Colegiatura: __________</div>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div class="firma-line">
                                <!-- Espacio para firmar -->
                                <div style="min-height: 60px; margin-bottom: 10px;"></div>
                                <!-- Línea de firma -->
                                <div style="border-top: 2px solid #000; padding-top: 8px;">
                                    <strong style="font-size: 11px;">Firma del Paciente</strong>
                                </div>
                                <div style="margin-top: 8px; font-size: 9px;">
                                    Acepto y autorizo el tratamiento
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="footer-final">
                        <strong>CLÍNICA DENTAL D'JULIACA</strong> • Sistema DentalPro v1.1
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

// Exportar función
window.imprimirHistoriaClinica = imprimirHistoriaClinica;
/**
 * Método alternativo: Imprimir en nueva ventana (backup)
 */
function imprimirHistoriaClinicaAlternativo(id) {
    const paciente = obtenerPaciente(id);
    if (!paciente) return;
    
    const contenido = generarVistaHistoriaClinica(paciente);
    
    // Crear iframe oculto para impresión
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    iframe.style.visibility = 'hidden';
    
    document.body.appendChild(iframe);
    
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Historia Clínica - ${paciente.nombre}</title>
            <meta charset="UTF-8">
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: Arial, sans-serif; 
                    padding: 20px;
                    background: white;
                    color: black;
                }
                h1, h2, h3 { 
                    color: #1e40af; 
                    margin-bottom: 10px;
                }
                .section { 
                    margin-bottom: 20px; 
                    page-break-inside: avoid; 
                }
                table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    margin: 10px 0; 
                }
                th, td { 
                    border: 1px solid #ccc; 
                    padding: 8px; 
                    text-align: left; 
                    font-size: 12px;
                }
                th { 
                    background: #f0f0f0; 
                    font-weight: bold;
                }
                .badge { 
                    padding: 3px 8px; 
                    border-radius: 4px; 
                    font-size: 11px;
                    display: inline-block;
                    font-weight: bold;
                }
                .badge-danger { background: #fee2e2; color: #991b1b; }
                .badge-success { background: #d1fae5; color: #065f46; }
                .badge-warning { background: #fef3c7; color: #92400e; }
                .badge-info { background: #dbeafe; color: #1e40af; }
                .badge-secondary { background: #f3f4f6; color: #6b7280; }
                strong { color: #475569; }
                @media print { 
                    body { padding: 15px; }
                    @page { margin: 1cm; }
                }
            </style>
        </head>
        <body>
            ${contenido}
        </body>
        </html>
    `);
    doc.close();
    
    // Esperar a que cargue y luego imprimir
    iframe.contentWindow.focus();
    setTimeout(() => {
        iframe.contentWindow.print();
        // Remover iframe después de imprimir
        setTimeout(() => {
            document.body.removeChild(iframe);
        }, 1000);
    }, 500);
}

/**
 * Obtener campos del formulario de window.pacientes con Historia Clínica Completa
 */
function obtenerCamposPaciente(item = null) {
    return `
        <div style="max-height: 70vh; overflow-y: auto; padding-right: 10px;">
            <!-- DATOS PERSONALES -->
            <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #3b82f6;">
                <h3 style="color: #1e40af; margin-bottom: 15px; font-size: 18px;">📋 Datos Personales</h3>
                <div class="form-grid">
                    <div class="form-group full-width">
                        <label>Nombre del Paciente <span class="required">*</span></label>
                        <input type="text" name="nombre" value="${item?.nombre || ''}" required placeholder="Apellidos y Nombres completos">
                    </div>
                    <div class="form-group">
                        <label>DNI / N° HCL <span class="required">*</span></label>
                        <input type="text" name="dni" value="${item?.dni || ''}" required placeholder="12345678">
                    </div>
                    <div class="form-group">
                        <label>Fecha de HCL <span class="required">*</span></label>
                        <input type="date" name="fechaHCL" value="${item?.fechaHCL || new Date().toISOString().split('T')[0]}" required>
                    </div>
                    <div class="form-group full-width">
                        <label>Dirección / Domicilio</label>
                        <input type="text" name="direccion" value="${item?.direccion || ''}" placeholder="Calle, número, urbanización...">
                    </div>
                    <div class="form-group">
                        <label>Teléfono / Celular <span class="required">*</span></label>
                        <input type="tel" name="telefono" value="${item?.telefono || ''}" required placeholder="999 888 777">
                    </div>
                    <div class="form-group">
                        <label>Ocupación</label>
                        <input type="text" name="ocupacion" value="${item?.ocupacion || ''}" placeholder="Profesión u oficio">
                    </div>
                    <div class="form-group">
                        <label>Edad <span class="required">*</span></label>
                        <input type="number" name="edad" value="${item?.edad || ''}" min="1" max="120" required>
                    </div>
                    <div class="form-group">
                        <label>Sexo <span class="required">*</span></label>
                        <select name="sexo" required>
                            <option value="">Seleccionar...</option>
                            <option value="M" ${item?.sexo === 'M' ? 'selected' : ''}>Masculino (M)</option>
                            <option value="F" ${item?.sexo === 'F' ? 'selected' : ''}>Femenino (F)</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Referencia / Procedencia</label>
                        <input type="text" name="procedencia" value="${item?.procedencia || ''}" placeholder="Ciudad/Distrito">
                    </div>
                    <div class="form-group">
                        <label>Estado Civil</label>
                        <select name="estadoCivil">
                            <option value="">Seleccionar...</option>
                            <option value="Soltero(a)" ${item?.estadoCivil === 'Soltero(a)' ? 'selected' : ''}>Soltero(a)</option>
                            <option value="Casado(a)" ${item?.estadoCivil === 'Casado(a)' ? 'selected' : ''}>Casado(a)</option>
                            <option value="Divorciado(a)" ${item?.estadoCivil === 'Divorciado(a)' ? 'selected' : ''}>Divorciado(a)</option>
                            <option value="Viudo(a)" ${item?.estadoCivil === 'Viudo(a)' ? 'selected' : ''}>Viudo(a)</option>
                            <option value="Conviviente" ${item?.estadoCivil === 'Conviviente' ? 'selected' : ''}>Conviviente</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" name="email" value="${item?.email || ''}" placeholder="correo@ejemplo.com">
                    </div>
                </div>
            </div>

            <!-- ESTADO DE TRATAMIENTO -->
            <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #10b981;">
                <h3 style="color: #059669; margin-bottom: 15px; font-size: 18px;">💊 Estado de Tratamiento</h3>
                <div class="form-grid">
                    <div class="form-group full-width">
                        <label>¿Está bajo tratamiento dental o médico?</label>
                        <div style="display: flex; gap: 20px;">
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                <input type="radio" name="tratamientoMedico" value="SI" ${item?.tratamientoMedico === 'SI' ? 'checked' : ''}>
                                <span>SI</span>
                            </label>
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                <input type="radio" name="tratamientoMedico" value="NO" ${item?.tratamientoMedico === 'NO' ? 'checked' : ''}>
                                <span>NO</span>
                            </label>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Tipo de Tratamiento</label>
                        <input type="text" name="tipoTratamiento" value="${item?.tipoTratamiento || ''}" placeholder="Especifique el tipo de tratamiento">
                    </div>
                    <div class="form-group">
                        <label>Medicamentos Recetados</label>
                        <input type="text" name="medicamentosRecetados" value="${item?.medicamentosRecetados || ''}" placeholder="Medicamentos que toma actualmente">
                    </div>
                </div>
            </div>

            <!-- EXAMEN, HÁBITOS Y MOTIVO -->
            <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #f59e0b;">
                <h3 style="color: #92400e; margin-bottom: 15px; font-size: 18px;">🔍 Examen, Hábitos y Motivo de Consulta</h3>
                
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 20px;">
                    <!-- EXAMEN DE TEJIDOS -->
                    <div>
                        <h4 style="font-size: 14px; color: #92400e; margin-bottom: 10px; border-bottom: 2px solid #f59e0b; padding-bottom: 5px;">Examen de Tejidos</h4>
                        <div style="font-weight: bold; margin: 8px 0 5px 0; font-size: 12px;">DUROS:</div>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenEsmalte" ${item?.examenEsmalte ? 'checked' : ''}>
                            <span style="font-size: 13px;">Esmalte</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenDentina" ${item?.examenDentina ? 'checked' : ''}>
                            <span style="font-size: 13px;">Dentina</span>
                        </label>
                        
                        <div style="font-weight: bold; margin: 8px 0 5px 0; font-size: 12px;">BLANDOS:</div>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenEncia" ${item?.examenEncia ? 'checked' : ''}>
                            <span style="font-size: 13px;">Encía</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenEpitelial" ${item?.examenEpitelial ? 'checked' : ''}>
                            <span style="font-size: 13px;">Epitelial</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenFrenillos" ${item?.examenFrenillos ? 'checked' : ''}>
                            <span style="font-size: 13px;">Frenillos</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenVeloPaladar" ${item?.examenVeloPaladar ? 'checked' : ''}>
                            <span style="font-size: 13px;">Velo del Paladar</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenCarrillos" ${item?.examenCarrillos ? 'checked' : ''}>
                            <span style="font-size: 13px;">Carrillos</span>
                        </label>
                        
                        <div style="font-weight: bold; margin: 8px 0 5px 0; font-size: 12px;">OCLUSIÓN:</div>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenMordidaVertical" ${item?.examenMordidaVertical ? 'checked' : ''}>
                            <span style="font-size: 13px;">Mordida Vertical</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenDesgaste" ${item?.examenDesgaste ? 'checked' : ''}>
                            <span style="font-size: 13px;">Desgaste</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="examenIntercuspideo" ${item?.examenIntercuspideo ? 'checked' : ''}>
                            <span style="font-size: 13px;">Intercuspídeo</span>
                        </label>
                    </div>

                    <!-- HÁBITOS -->
                    <div>
                        <h4 style="font-size: 14px; color: #92400e; margin-bottom: 10px; border-bottom: 2px solid #f59e0b; padding-bottom: 5px;">Hábitos</h4>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="habitoOnicofagia" ${item?.habitoOnicofagia ? 'checked' : ''}>
                            <span style="font-size: 13px;">Onicofagia</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="habitoContracciones" ${item?.habitoContracciones ? 'checked' : ''}>
                            <span style="font-size: 13px;">Contracciones Musculares</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="habitoHablarDormido" ${item?.habitoHablarDormido ? 'checked' : ''}>
                            <span style="font-size: 13px;">Hablar Dormido</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="habitoRespiracionBucal" ${item?.habitoRespiracionBucal ? 'checked' : ''}>
                            <span style="font-size: 13px;">Respiración Bucal</span>
                        </label>
                        <div style="font-weight: bold; margin: 8px 0 5px 0; font-size: 12px;">CHUPADORES DE:</div>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="habitoLabios" ${item?.habitoLabios ? 'checked' : ''}>
                            <span style="font-size: 13px;">Labios</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="habitoLengua" ${item?.habitoLengua ? 'checked' : ''}>
                            <span style="font-size: 13px;">Lengua</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="habitoDedos" ${item?.habitoDedos ? 'checked' : ''}>
                            <span style="font-size: 13px;">Dedos</span>
                        </label>
                        
                        <div style="margin-top: 12px;">
                            <label style="font-weight: bold; font-size: 12px; margin-bottom: 5px; display: block;">Higiene Bucal:</label>
                            <textarea name="higieneBucal" rows="2" placeholder="Describa la higiene bucal del paciente..." style="width: 100%; padding: 5px; border: 1px solid #ccc; border-radius: 4px; font-size: 12px;">${item?.higieneBucal || ''}</textarea>
                        </div>
                    </div>

                    <!-- MOTIVO DE CONSULTA -->
                    <div>
                        <h4 style="font-size: 14px; color: #92400e; margin-bottom: 10px; border-bottom: 2px solid #f59e0b; padding-bottom: 5px;">Motivo de Consulta</h4>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="motivoEmergencia" ${item?.motivoEmergencia ? 'checked' : ''}>
                            <span style="font-size: 13px;">Emergencia</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="motivoRevision" ${item?.motivoRevision ? 'checked' : ''}>
                            <span style="font-size: 13px;">Revisión</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="motivoLesionCaries" ${item?.motivoLesionCaries ? 'checked' : ''}>
                            <span style="font-size: 13px;">Lesión Caries</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="motivoOdontoxesis" ${item?.motivoOdontoxesis ? 'checked' : ''}>
                            <span style="font-size: 13px;">Odontoxesis</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="motivoEndodoncia" ${item?.motivoEndodoncia ? 'checked' : ''}>
                            <span style="font-size: 13px;">Endodoncia</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="motivoProstodoncia" ${item?.motivoProstodoncia ? 'checked' : ''}>
                            <span style="font-size: 13px;">Prostodoncia</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="motivoExtraccion" ${item?.motivoExtraccion ? 'checked' : ''}>
                            <span style="font-size: 13px;">Extracción</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 6px; margin: 4px 0; cursor: pointer;">
                            <input type="checkbox" name="motivoAmalgamas" ${item?.motivoAmalgamas ? 'checked' : ''}>
                            <span style="font-size: 13px;">Amalgamas</span>
                        </label>
                    </div>
                </div>
            </div>

            <!-- ENFERMEDADES PERSONALES -->
            <div style="background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border-left: 5px solid #ef4444;">
                <h3 style="color: #991b1b; margin-bottom: 15px; font-size: 18px;">🏥 Enfermedades Personales</h3>
                
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 15px;">
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfRaiz" ${item?.enfRaiz ? 'checked' : ''}>
                        <span style="font-size: 13px;">Raíz</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfAbscesos" ${item?.enfAbscesos ? 'checked' : ''}>
                        <span style="font-size: 13px;">Abscesos</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfInsercion" ${item?.enfInsercion ? 'checked' : ''}>
                        <span style="font-size: 13px;">Inserción</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfOclusion" ${item?.enfOclusion ? 'checked' : ''}>
                        <span style="font-size: 13px;">Oclusión</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfMareos" ${item?.enfMareos ? 'checked' : ''}>
                        <span style="font-size: 13px;">Mareos</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfOtros" ${item?.enfOtros ? 'checked' : ''}>
                        <span style="font-size: 13px;">Otros</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="embarazada" ${item?.embarazada === 'SI' ? 'checked' : ''}>
                        <span style="font-size: 13px;">Embarazada</span>
                    </label>
                    <div class="form-group" style="margin: 0;">
                        <input type="text" name="mesesEmbarazo" value="${item?.mesesEmbarazo || ''}" placeholder="Meses" style="width: 100%; padding: 4px; font-size: 12px;">
                    </div>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfCardiaca" ${item?.enfCardiaca === 'SI' ? 'checked' : ''}>
                        <span style="font-size: 13px;">Cardiovascular</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfNervioso" ${item?.enfNervioso ? 'checked' : ''}>
                        <span style="font-size: 13px;">Nervioso</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="asma" ${item?.asma === 'SI' ? 'checked' : ''}>
                        <span style="font-size: 13px;">Respiratorio</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfHemorrhagica" ${item?.enfHemorrhagica ? 'checked' : ''}>
                        <span style="font-size: 13px;">Hemorrágica</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfLaboratorio" ${item?.enfLaboratorio ? 'checked' : ''}>
                        <span style="font-size: 13px;">Laboratorio</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfRadiologico" ${item?.enfRadiologico ? 'checked' : ''}>
                        <span style="font-size: 13px;">Radiológico</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfRenal" ${item?.enfRenal === 'SI' ? 'checked' : ''}>
                        <span style="font-size: 13px;">Renal</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfDigestivo" ${item?.enfDigestivo ? 'checked' : ''}>
                        <span style="font-size: 13px;">Digestivo</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="diabetes" ${item?.diabetes === 'SI' ? 'checked' : ''}>
                        <span style="font-size: 13px;">Diabetes</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" name="enfArtritis" ${item?.enfArtritis ? 'checked' : ''}>
                        <span style="font-size: 13px;">Artritis</span>
                    </label>
                </div>

                <div class="form-grid" style="margin-top: 15px;">
                    <div class="form-group">
                        <label>Alergias</label>
                        <textarea name="otrasAlergias" rows="2" placeholder="Especifique alergias...">${item?.otrasAlergias || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Alimentación</label>
                        <textarea name="alimentacion" rows="2" placeholder="Describa la alimentación...">${item?.alimentacion || ''}</textarea>
                    </div>
                </div>
            </div>

            <!-- NOTAS ADICIONALES -->
            <div style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 20px; border-radius: 12px; border-left: 5px solid #6b7280;">
                <h3 style="color: #374151; margin-bottom: 15px; font-size: 18px;">📝 Notas Adicionales</h3>
                <div class="form-group full-width">
                    <label>Observaciones Generales</label>
                    <textarea name="notas" rows="3" placeholder="Cualquier información adicional relevante...">${item?.notas || ''}</textarea>
                </div>
            </div>
        </div>
    `;
}

/**
 * Crear fila de antecedente patológico
 */
function crearFilaAntecedente(label, name, item) {
    return `
        <tr style="border-bottom: 1px solid #fca5a5;">
            <td style="padding: 8px; font-size: 13px;">${label}</td>
            <td style="padding: 8px; text-align: center;">
                <input type="radio" name="${name}" value="SI" ${item?.[name] === 'SI' ? 'checked' : ''}>
            </td>
            <td style="padding: 8px; text-align: center;">
                <input type="radio" name="${name}" value="NO" ${item?.[name] === 'NO' ? 'checked' : ''}>
            </td>
        </tr>
    `;
}

// Mostrar pacientes al cargar la página
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        cargarPacientes();
        mostrarPacientes();
    });
} else {
    cargarPacientes();
    mostrarPacientes();
}