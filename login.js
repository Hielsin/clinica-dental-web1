// ================================================
// SISTEMA DE LOGIN SIMPLIFICADO - UN SOLO USUARIO
// ================================================

// CONFIGURACIÓN DEL ODONTÓLOGO
const DOCTOR_CONFIG = {
    id: "doctor001", // ✅ ID ÚNICO DEL DOCTOR
    nombre: "Dr. Alexander Quispe",
    especialidad: "Odontólogo",
    foto: "assets/logo1.png",
    iniciales: "AQ",
    password: "admin123"
};

let usuarioActual = null;

function inicializarLogin() {
    console.log('🔐 Inicializando sistema de login simplificado...');
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', configurarEventListeners);
    } else {
        configurarEventListeners();
    }
}

function configurarEventListeners() {
    console.log('⚙️ Configurando event listeners...');

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', iniciarSesion);
        console.log('✅ Login form configurado');
    }

    const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');
    if (btnCerrarSesion) {
        btnCerrarSesion.addEventListener('click', function(e) {
            e.preventDefault();
            cerrarSesion();
        });
    }
}

function iniciarSesion(e) {
    e.preventDefault();
    console.log('🔑 Iniciando sesión...');

    const password = document.getElementById('login-password').value;

    if (!password) {
        mostrarAlerta('Por favor ingresa la contraseña', 'error');
        return;
    }

    // Verificar contraseña
    if (password === DOCTOR_CONFIG.password) {
        usuarioActual = {
            id: DOCTOR_CONFIG.id, // ✅ INCLUIR ID
            nombre: DOCTOR_CONFIG.nombre,
            especialidad: DOCTOR_CONFIG.especialidad,
            foto: DOCTOR_CONFIG.foto,
            iniciales: DOCTOR_CONFIG.iniciales,
            role: 'odontólogo'
        };

        // ✅ GUARDAR EN AMBOS: sessionStorage Y localStorage
        sessionStorage.setItem('usuarioActual', JSON.stringify(usuarioActual));
        localStorage.setItem('currentUser', JSON.stringify(usuarioActual));
        window.usuarioActual = usuarioActual;

        console.log('✅ Login exitoso:', usuarioActual);
        console.log('   ID del usuario:', usuarioActual.id);
        mostrarAlerta('¡Bienvenido!', 'success');

        setTimeout(() => {
            mostrarAplicacion();
        }, 500);
    } else {
        mostrarAlerta('Contraseña incorrecta', 'error');
    }
}

function verificarSesion() {
    console.log('🔍 Verificando sesión...');
    
    // Intentar obtener de sessionStorage primero
    let sesionGuardada = sessionStorage.getItem('usuarioActual');
    
    // Si no está en sessionStorage, intentar localStorage
    if (!sesionGuardada) {
        sesionGuardada = localStorage.getItem('currentUser');
    }

    if (sesionGuardada) {
        try {
            usuarioActual = JSON.parse(sesionGuardada);
            
            // Asegurar que tenga ID
            if (!usuarioActual.id) {
                usuarioActual.id = DOCTOR_CONFIG.id;
            }
            
            window.usuarioActual = usuarioActual;
            sessionStorage.setItem('usuarioActual', JSON.stringify(usuarioActual));
            localStorage.setItem('currentUser', JSON.stringify(usuarioActual));
            
            console.log('✅ Sesión restaurada');
            console.log('   Usuario:', usuarioActual.nombre);
            console.log('   ID:', usuarioActual.id);
            
            mostrarAplicacion();
        } catch (error) {
            console.error('Error restaurando sesión:', error);
            mostrarLogin();
        }
    } else {
        console.log('ℹ️ No hay sesión guardada');
        mostrarLogin();
    }
}

function mostrarAplicacion() {
    console.log('🚀 Mostrando aplicación...');

    document.getElementById('login-screen').classList.add('hidden');
    if (document.getElementById('register-screen')) {
        document.getElementById('register-screen').classList.add('hidden');
    }
    document.getElementById('app-container').classList.remove('hidden');
    document.body.classList.add('app-active');

    // Actualizar información del doctor en el header
    actualizarHeaderDoctor();

    setTimeout(() => {
        if (typeof cargarDatos === 'function') {
            console.log('📂 Cargando datos del usuario...');
            cargarDatos();
        }
        if (typeof actualizarDashboard === 'function') actualizarDashboard();
        if (typeof mostrarPacientes === 'function') mostrarPacientes();
    }, 100);
}

function actualizarHeaderDoctor() {
    // Actualizar nombre
    const displayName = document.getElementById('user-display-name');
    if (displayName) displayName.textContent = usuarioActual.nombre;

    // Actualizar especialidad
    const displayRole = document.getElementById('user-display-role');
    if (displayRole) displayRole.textContent = usuarioActual.especialidad;

    // Configurar avatar
    configurarAvatar();
}

function configurarAvatar() {
    const avatarImg = document.getElementById('doctor-foto');
    const avatarIniciales = document.getElementById('doctor-iniciales');
    
    if (!avatarImg || !avatarIniciales) return;
    
    if (usuarioActual.foto && usuarioActual.foto.trim() !== '') {
        avatarImg.src = usuarioActual.foto;
        avatarImg.style.display = 'block';
        avatarIniciales.style.display = 'none';
        
        avatarImg.onerror = () => {
            avatarImg.style.display = 'none';
            avatarIniciales.style.display = 'flex';
            avatarIniciales.textContent = usuarioActual.iniciales;
        };
    } else {
        avatarImg.style.display = 'none';
        avatarIniciales.style.display = 'flex';
        avatarIniciales.textContent = usuarioActual.iniciales;
    }
}

function mostrarLogin() {
    document.getElementById('login-screen').classList.remove('hidden');
    if (document.getElementById('register-screen')) {
        document.getElementById('register-screen').classList.add('hidden');
    }
    document.getElementById('app-container').classList.add('hidden');
    document.body.classList.remove('app-active');
    
    const form = document.getElementById('login-form');
    if (form) form.reset();
}

function cerrarSesion() {
    if (!confirm('¿Cerrar sesión?')) return;

    // Guardar datos antes de cerrar sesión
    if (typeof guardarDatos === 'function') {
        console.log('💾 Guardando datos antes de cerrar sesión...');
        guardarDatos();
    }

    // Limpiar sesión
    sessionStorage.removeItem('usuarioActual');
    localStorage.removeItem('currentUser');
    usuarioActual = null;
    window.usuarioActual = null;

    console.log('👋 Sesión cerrada');
    mostrarLogin();
}

function mostrarAlerta(mensaje, tipo = 'error') {
    const alertContainer = document.getElementById('alert-container');

    if (!alertContainer) {
        alert(mensaje);
        return;
    }

    const color = tipo === 'success' ? '#10b981' : '#ef4444';

    alertContainer.innerHTML = `
        <div style="
            background: ${color};
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            margin-bottom: 15px;
            font-weight: 500;
            animation: slideIn 0.3s ease-out;
        ">
            ${mensaje}
        </div>
    `;

    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 5000);
}

// Inicializar automáticamente
window.inicializarLogin = inicializarLogin;
window.verificarSesion = verificarSesion;
window.mostrarLogin = mostrarLogin;
window.cerrarSesion = cerrarSesion;
window.usuarioActual = usuarioActual;

console.log('✅ Sistema de login simplificado cargado');