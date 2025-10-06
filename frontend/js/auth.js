// Funciones de autenticación - Actualizado para nuevo diseño

document.addEventListener('DOMContentLoaded', function() {
    // Verificar si estamos en la página de login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            loginUser(email, password);
        });
    }

    // Verificar si estamos en la página de registro
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const nombre = document.getElementById('nombre').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            registerUser(nombre, email, password);
        });
    }

    // Verificar si estamos en el dashboard
    if (window.location.pathname.includes('dashboard.html') || 
        window.location.pathname.endsWith('/') || 
        window.location.pathname.endsWith('/dashboard')) {
        
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            window.location.href = 'login.html';
            return;
        }
        initializeDashboard(user);
    }

    // Cerrar sesión
    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    }
});

function loginUser(email, password) {
    const loginBtn = document.querySelector('#loginForm button[type="submit"]');
    const originalText = loginBtn.innerHTML;
    
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Iniciando sesión...';
    loginBtn.disabled = true;

    fetch('/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }
        
        showNotification('¡Inicio de sesión exitoso!', 'success');
        localStorage.setItem('user', JSON.stringify(data.usuario));
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al iniciar sesión', 'error');
    })
    .finally(() => {
        loginBtn.innerHTML = originalText;
        loginBtn.disabled = false;
    });
}

function registerUser(nombre, email, password) {
    const registerBtn = document.querySelector('#registerForm button[type="submit"]');
    const originalText = registerBtn.innerHTML;
    
    registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registrando...';
    registerBtn.disabled = true;

    fetch('/api/auth/registrar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nombre, email, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }
        
        showNotification('¡Registro exitoso! Redirigiendo...', 'success');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al registrar usuario', 'error');
    })
    .finally(() => {
        registerBtn.innerHTML = originalText;
        registerBtn.disabled = false;
    });
}

function initializeDashboard(user) {
    // Mostrar información del usuario
    document.getElementById('userName').textContent = user.nombre;
    document.getElementById('userRole').textContent = `Rol: ${user.rol}`;
    document.getElementById('welcomeMessage').textContent = `Bienvenido ${user.nombre}, has iniciado sesión como ${user.rol}.`;

    // Mostrar opciones según el rol
    if (user.rol === 'paciente') {
        document.getElementById('paciente-options').style.display = 'block';
        document.getElementById('paciente-citas-option').style.display = 'block';
        
        // Inicializar funcionalidades específicas del paciente
        if (typeof initializePacienteDashboard === 'function') {
            initializePacienteDashboard(user);
        }
    } else if (user.rol === 'medico') {
        document.getElementById('medico-options').style.display = 'block';
        
        // Inicializar funcionalidades específicas del médico
        if (typeof initializeMedicoDashboard === 'function') {
            initializeMedicoDashboard(user);
        }
    } else if (user.rol === 'admin') {
        document.getElementById('admin-medicos-option').style.display = 'block';
        document.getElementById('admin-pacientes-option').style.display = 'block';
        document.getElementById('admin-citas-option').style.display = 'block';
        
        // Inicializar funcionalidades específicas del administrador
        if (typeof initializeAdminDashboard === 'function') {
            initializeAdminDashboard(user);
        }
    }

    // Manejar navegación del sidebar
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover clase active de todos los enlaces
            document.querySelectorAll('.sidebar-nav a').forEach(a => {
                a.classList.remove('active');
            });
            
            // Agregar clase active al enlace clickeado
            this.classList.add('active');
            
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });

    // Configurar modal para agregar médico (solo para admin)
    if (user.rol === 'admin') {
        const addMedicoBtn = document.getElementById('addMedicoBtn');
        const medicoModal = document.getElementById('medicoModal');
        const closeModal = document.querySelector('.close');
        const medicoForm = document.getElementById('medicoForm');

        if (addMedicoBtn && medicoModal) {
            addMedicoBtn.addEventListener('click', function() {
                medicoModal.style.display = 'flex';
            });
        }

        if (closeModal) {
            closeModal.addEventListener('click', function() {
                medicoModal.style.display = 'none';
            });
        }

        if (medicoForm) {
            medicoForm.addEventListener('submit', function(e) {
                e.preventDefault();
                if (typeof crearMedico === 'function') {
                    crearMedico();
                } else {
                    console.warn('Función crearMedico no está disponible');
                    showNotification('Funcionalidad no disponible en este momento', 'error');
                }
            });
        }

        // Cerrar modal al hacer clic fuera
        if (medicoModal) {
            window.addEventListener('click', function(e) {
                if (e.target === medicoModal) {
                    medicoModal.style.display = 'none';
                }
            });
        }
    }

    // Cargar datos iniciales según el rol
    setTimeout(() => {
        if (user.rol === 'paciente' && typeof loadCitasPendientes === 'function') {
            loadCitasPendientes(user.id);
        } else if (user.rol === 'medico' && typeof loadCitasMedico === 'function') {
            loadCitasMedico(user.id);
        } else if (user.rol === 'admin') {
            if (typeof loadMedicos === 'function') {
                loadMedicos();
            }
            if (typeof loadPacientes === 'function') {
                loadPacientes();
            }
            if (typeof loadCitasAdmin === 'function') {
                loadCitasAdmin();
            }
        }
    }, 500);
}

function showSection(sectionName) {
    console.log('Mostrando sección:', sectionName);
    
    // Ocultar todas las secciones
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });

    // Mostrar la sección seleccionada
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.style.display = 'block';
        
        // Cargar datos específicos cuando se muestra una sección
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            switch(sectionName) {
                case 'mis-citas':
                    if (user.rol === 'paciente' && typeof loadCitasPendientes === 'function') {
                        loadCitasPendientes(user.id);
                    } else if (user.rol === 'medico' && typeof loadCitasMedico === 'function') {
                        loadCitasMedico(user.id);
                    }
                    break;
                case 'medicos':
                    if (user.rol === 'admin' && typeof loadMedicos === 'function') {
                        loadMedicos();
                    }
                    break;
                case 'pacientes':
                    if (user.rol === 'admin' && typeof loadPacientes === 'function') {
                        loadPacientes();
                    }
                    break;
                case 'citas':
                    if (user.rol === 'admin' && typeof loadCitasAdmin === 'function') {
                        loadCitasAdmin();
                    }
                    break;
            }
        }
    } else {
        console.error('Sección no encontrada:', sectionName);
    }
}

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    // Remover notificaciones existentes
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; background: ${type === 'error' ? '#f72585' : type === 'success' ? '#4cc9f0' : '#4361ee'}; color: white; padding: 1rem 1.5rem; border-radius: var(--border-radius); box-shadow: var(--box-shadow); z-index: 3000; display: flex; align-items: center; gap: 0.5rem; min-width: 300px; max-width: 500px;">
            <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer; margin-left: auto;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remover después de 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Función para verificar autenticación en páginas protegidas
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user && (window.location.pathname.includes('dashboard.html') || 
                  window.location.pathname.includes('paciente') || 
                  window.location.pathname.includes('medico') || 
                  window.location.pathname.includes('admin'))) {
        window.location.href = 'login.html';
        return false;
    }
    return user;
}

// Función para obtener el token de autenticación (si se implementa JWT en el futuro)
function getAuthToken() {
    const user = JSON.parse(localStorage.getItem('user'));
    return user ? user.token : null;
}

// Función para hacer fetch con autenticación
function authFetch(url, options = {}) {
    const token = getAuthToken();
    const authOptions = {
        ...options,
        headers: {
            ...options.headers,
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json'
        }
    };
    
    return fetch(url, authOptions);
}

// Función para formatear fechas
function formatFecha(fecha) {
    if (!fecha) return '';
    
    try {
        const fechaObj = new Date(fecha + 'T00:00:00');
        return fechaObj.toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (error) {
        console.error('Error formateando fecha:', error);
        return fecha;
    }
}

// Función para formatear hora
function formatHora(hora) {
    if (!hora) return '';
    return hora.substring(0, 5);
}

// Función para mostrar loading state
function setLoadingState(element, isLoading, loadingText = 'Cargando...') {
    if (isLoading) {
        element.setAttribute('data-original-text', element.innerHTML);
        element.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${loadingText}`;
        element.disabled = true;
    } else {
        const originalText = element.getAttribute('data-original-text');
        if (originalText) {
            element.innerHTML = originalText;
        }
        element.disabled = false;
    }
}

// Inicializar verificación de autenticación en todas las páginas
document.addEventListener('DOMContentLoaded', function() {
    // Solo verificar autenticación en páginas que no sean login/register/index
    if (!window.location.pathname.includes('login.html') && 
        !window.location.pathname.includes('register.html') && 
        !window.location.pathname.includes('index.html')) {
        checkAuth();
    }
});