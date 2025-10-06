// Funciones específicas para administradores

function initializeAdminDashboard(user) {
    // Cargar médicos al mostrar la sección
    document.querySelector('[data-section="medicos"]').addEventListener('click', function() {
        loadMedicos();
    });

    // Cargar pacientes al mostrar la sección
    document.querySelector('[data-section="pacientes"]').addEventListener('click', function() {
        loadPacientes();
    });

    // Cargar citas al mostrar la sección
    document.querySelector('[data-section="citas"]').addEventListener('click', function() {
        loadCitasAdmin();
    });

    // Configurar modal para agregar médico
    const addMedicoBtn = document.getElementById('addMedicoBtn');
    const medicoModal = document.getElementById('medicoModal');
    const closeModal = document.querySelector('.close');
    const medicoForm = document.getElementById('medicoForm');

    if (addMedicoBtn) {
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
            crearMedico();
        });
    }

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', function(e) {
        if (e.target === medicoModal) {
            medicoModal.style.display = 'none';
        }
    });
}

function loadMedicos() {
    fetch('/api/admin/medicos')
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        const medicosList = document.getElementById('medicosList');
        if (data.medicos.length === 0) {
            medicosList.innerHTML = '<div class="empty-state"><i class="fas fa-user-md"></i><p>No hay médicos registrados.</p></div>';
            return;
        }

        let html = '<div class="table-container"><table class="table"><thead><tr><th>Nombre</th><th>Especialidad</th><th>Horarios</th><th>Acciones</th></tr></thead><tbody>';
        
        data.medicos.forEach(medico => {
            html += `
                <tr>
                    <td>${medico.nombre}</td>
                    <td>${medico.especialidad}</td>
                    <td>${medico.horarios}</td>
                    <td>
                        <button class="btn btn-danger btn-sm" onclick="eliminarMedico(${medico.id})">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table></div>';
        medicosList.innerHTML = html;
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al cargar médicos', 'error');
    });
}

function loadPacientes() {
    fetch('/api/admin/pacientes')
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        const pacientesList = document.getElementById('pacientesList');
        if (data.pacientes.length === 0) {
            pacientesList.innerHTML = '<div class="empty-state"><i class="fas fa-users"></i><p>No hay pacientes registrados.</p></div>';
            return;
        }

        let html = '<div class="table-container"><table class="table"><thead><tr><th>Nombre</th><th>Email</th><th>Fecha de Registro</th></tr></thead><tbody>';
        
        data.pacientes.forEach(paciente => {
            html += `
                <tr>
                    <td>${paciente.nombre}</td>
                    <td>${paciente.email}</td>
                    <td>${new Date(paciente.fecha_creacion).toLocaleDateString()}</td>
                </tr>
            `;
        });
        
        html += '</tbody></table></div>';
        pacientesList.innerHTML = html;
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al cargar pacientes', 'error');
    });
}

function loadCitasAdmin() {
    fetch('/api/admin/citas')
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        const citasAdminList = document.getElementById('citasAdminList');
        if (data.citas.length === 0) {
            citasAdminList.innerHTML = '<div class="empty-state"><i class="fas fa-calendar-times"></i><p>No hay citas registradas.</p></div>';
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
                            <th>Médico</th>
                            <th>Especialidad</th>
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
            
            html += `
                <tr data-cita-id="${cita.id}">
                    <td><strong>${fechaFormateada}</strong></td>
                    <td><span class="badge" style="background: #4361ee; color: white;">${horaFormateada}</span></td>
                    <td>${cita.paciente_nombre}</td>
                    <td>${cita.medico_nombre}</td>
                    <td>${cita.especialidad}</td>
                    <td><span class="badge badge-${cita.estado}">${cita.estado}</span></td>
                    <td>
                        ${cita.motivo_cancelacion ? 
                            `<div style="max-width: 200px; word-wrap: break-word;">
                                <small><strong>Motivo:</strong> ${cita.motivo_cancelacion}</small>
                            </div>` : 
                            '<span style="color: var(--gray);">-</span>'
                        }
                    </td>
                    <td>
                        <button class="btn btn-danger btn-sm" onclick="eliminarCita(${cita.id})">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table></div>';
        citasAdminList.innerHTML = html;
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al cargar citas', 'error');
    });
}

function crearMedico() {
    const nombre = document.getElementById('medicoNombre').value;
    const email = document.getElementById('medicoEmail').value;
    const password = document.getElementById('medicoPassword').value;
    const especialidad = document.getElementById('medicoEspecialidad').value;
    const horarios = document.getElementById('medicoHorarios').value;

    if (!nombre || !email || !password || !especialidad || !horarios) {
        showNotification('Por favor complete todos los campos', 'error');
        return;
    }

    const submitBtn = document.querySelector('#medicoForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creando médico...';
    submitBtn.disabled = true;

    fetch('/api/admin/medicos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            nombre,
            email,
            password,
            especialidad,
            horarios
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        showNotification('Médico creado exitosamente', 'success');
        document.getElementById('medicoForm').reset();
        document.getElementById('medicoModal').style.display = 'none';
        loadMedicos(); // Recargar la lista
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al crear médico', 'error');
    })
    .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

function eliminarMedico(id) {
    if (!confirm('¿Está seguro de que desea eliminar este médico? También se eliminarán todas sus citas programadas. Esta acción no se puede deshacer.')) {
        return;
    }

    fetch(`/api/admin/medicos/${id}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        showNotification(`Médico eliminado exitosamente. Se eliminaron ${data.citasEliminadas} citas asociadas.`, 'success');
        loadMedicos(); // Recargar la lista
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al eliminar médico', 'error');
    });
}

function eliminarCita(id) {
    if (!confirm('¿Está seguro de que desea eliminar esta cita? Esta acción no se puede deshacer.')) {
        return;
    }

    fetch(`/api/admin/citas/${id}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        showNotification('Cita eliminada exitosamente', 'success');
        
        // Eliminar la fila de la tabla visualmente
        const fila = document.querySelector(`tr[data-cita-id="${id}"]`);
        if (fila) {
            fila.remove();
        }
        
        // Recargar la lista si no encontramos la fila
        setTimeout(() => {
            if (!document.querySelector(`tr[data-cita-id="${id}"]`)) {
                loadCitasAdmin();
            }
        }, 1000);
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al eliminar cita', 'error');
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