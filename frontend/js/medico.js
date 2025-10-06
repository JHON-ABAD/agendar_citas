// Funciones específicas para médicos

function initializeMedicoDashboard(user) {
    console.log('Inicializando dashboard médico para:', user);
    
    // Configurar título de la sección de citas
    document.getElementById('misCitasTitle').textContent = 'Mis Citas Programadas';
    
    // Cargar citas al mostrar la sección
    document.querySelector('[data-section="mis-citas"]').addEventListener('click', function() {
        loadCitasMedico(user.id);
    });

    // Configurar eventos para gestionar citas
    setupEventListenersMedico(user);
}

function setupEventListenersMedico(user) {
    // Aquí puedes agregar más event listeners específicos para médicos
    console.log('Configurando event listeners para médico:', user.id);
}

// Función para cargar citas del médico
function loadCitasMedico(usuarioId) {
    console.log('Cargando citas para médico con usuario_id:', usuarioId);
    
    const citasList = document.getElementById('citasList');
    citasList.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Cargando citas...</p>
        </div>
    `;

    fetch(`/api/medicos/${usuarioId}/citas`)
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }

        console.log('Citas del médico recibidas:', data.citas);

        if (data.citas.length === 0) {
            citasList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <h3>No tienes citas programadas</h3>
                    <p>Cuando los pacientes agenden citas contigo, aparecerán aquí.</p>
                </div>
            `;
            return;
        }

        let html = `
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Hora</th>
                            <th>Paciente</th>
                            <th>Contacto</th>
                            <th>Estado</th>
                            <th>Motivo Cancelación</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        data.citas.forEach(cita => {
            const fechaFormateada = new Date(cita.fecha + 'T00:00:00').toLocaleDateString('es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            const horaFormateada = cita.hora.substring(0, 5);
            
            let accionesHTML = '';
            
            if (cita.estado === 'pendiente') {
                accionesHTML = `
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        <button class="btn btn-success btn-sm" onclick="confirmarCita(${cita.id})">
                            <i class="fas fa-check"></i> Confirmar
                        </button>
                    </div>
                `;
            } else if (cita.estado === 'solicitud_cancelacion') {
                accionesHTML = `
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        <button class="btn btn-success btn-sm" onclick="confirmarCancelacion(${cita.id})">
                            <i class="fas fa-check"></i> Confirmar Cancelación
                        </button>
                        <button class="btn btn-warning btn-sm" onclick="rechazarCancelacion(${cita.id})">
                            <i class="fas fa-times"></i> Rechazar Cancelación
                        </button>
                    </div>
                `;
            } else if (cita.estado === 'confirmada') {
                accionesHTML = `<span class="badge badge-confirmada">Confirmada</span>`;
            }
            
            html += `
                <tr data-cita-id="${cita.id}">
                    <td><strong>${fechaFormateada}</strong></td>
                    <td><span class="badge" style="background: #4361ee; color: white;">${horaFormateada}</span></td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-user" style="color: #7209b7;"></i>
                            <div>
                                <strong>${cita.paciente_nombre}</strong>
                                ${cita.paciente_email ? `<br><small>${cita.paciente_email}</small>` : ''}
                            </div>
                        </div>
                    </td>
                    <td>
                        ${cita.paciente_telefono ? 
                            `<i class="fas fa-phone"></i> ${cita.paciente_telefono}` : 
                            '<small>Sin teléfono</small>'
                        }
                    </td>
                    <td>
                        <span class="badge badge-${cita.estado === 'solicitud_cancelacion' ? 'pendiente' : cita.estado}">
                            ${cita.estado === 'solicitud_cancelacion' ? 'Cancelación Pendiente' : 
                              cita.estado.charAt(0).toUpperCase() + cita.estado.slice(1)}
                        </span>
                    </td>
                    <td>
                        ${cita.motivo_cancelacion ? 
                            `<div style="max-width: 200px; word-wrap: break-word;">
                                <small><strong>Motivo:</strong> ${cita.motivo_cancelacion}</small>
                            </div>` : 
                            '<span style="color: var(--gray);">-</span>'
                        }
                    </td>
                    <td>
                        ${accionesHTML}
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table></div>';
        citasList.innerHTML = html;
    })
    .catch(error => {
        console.error('Error:', error);
        citasList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle" style="color: #f72585;"></i>
                <h3>Error al cargar las citas</h3>
                <p>${error.message}</p>
                <button onclick="loadCitasMedico(${usuarioId})" class="btn btn-primary" style="margin-top: 1rem;">
                    <i class="fas fa-redo"></i> Reintentar
                </button>
            </div>
        `;
    });
}

// Función para que el médico confirme una cita
function confirmarCita(citaId) {
    if (!confirm('¿Confirmar esta cita?')) {
        return;
    }

    const confirmBtn = document.querySelector(`button[onclick="confirmarCita(${citaId})"]`);
    const originalText = confirmBtn.innerHTML;
    
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    confirmBtn.disabled = true;

    fetch(`/api/citas/${citaId}/confirmar`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        showNotification('Cita confirmada exitosamente', 'success');
        
        // Recargar las citas del médico
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            loadCitasMedico(user.id);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al confirmar cita', 'error');
    })
    .finally(() => {
        confirmBtn.innerHTML = originalText;
        confirmBtn.disabled = false;
    });
}

// NUEVO: Médico confirma cancelación solicitada por paciente
function confirmarCancelacion(citaId) {
    if (!confirm('¿Confirmar la cancelación de esta cita?')) {
        return;
    }

    const confirmBtn = document.querySelector(`button[onclick="confirmarCancelacion(${citaId})"]`);
    const originalText = confirmBtn.innerHTML;
    
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    confirmBtn.disabled = true;

    fetch(`/api/citas/${citaId}/confirmar-cancelacion`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        showNotification('Cancelación confirmada exitosamente', 'success');
        
        // Recargar las citas del médico
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            loadCitasMedico(user.id);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al confirmar cancelación', 'error');
    })
    .finally(() => {
        confirmBtn.innerHTML = originalText;
        confirmBtn.disabled = false;
    });
}

// NUEVO: Médico rechaza cancelación solicitada por paciente
function rechazarCancelacion(citaId) {
    if (!confirm('¿Rechazar la solicitud de cancelación? La cita volverá a estar confirmada.')) {
        return;
    }

    const rejectBtn = document.querySelector(`button[onclick="rechazarCancelacion(${citaId})"]`);
    const originalText = rejectBtn.innerHTML;
    
    rejectBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    rejectBtn.disabled = true;

    fetch(`/api/citas/${citaId}/rechazar-cancelacion`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        showNotification('Solicitud de cancelación rechazada', 'success');
        
        // Recargar las citas del médico
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            loadCitasMedico(user.id);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al rechazar cancelación', 'error');
    })
    .finally(() => {
        rejectBtn.innerHTML = originalText;
        rejectBtn.disabled = false;
    });
}

// Función para mostrar notificaciones (si no está definida en auth.js)
if (typeof showNotification === 'undefined') {
    function showNotification(message, type = 'info') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div style="position: fixed; top: 20px; right: 20px; background: ${type === 'error' ? '#f72585' : type === 'success' ? '#4cc9f0' : '#4361ee'}; color: white; padding: 1rem 1.5rem; border-radius: var(--border-radius); box-shadow: var(--box-shadow); z-index: 3000; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                ${message}
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Remover después de 5 segundos
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Función auxiliar para mostrar secciones (si no está definida en auth.js)
if (typeof showSection === 'undefined') {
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
        } else {
            console.error('Sección no encontrada:', sectionName);
        }
    }
}