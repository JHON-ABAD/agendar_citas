// Funciones específicas para pacientes

function initializePacienteDashboard(user) {
    console.log('Inicializando dashboard paciente para:', user);
    
    // Configurar título de la sección de citas
    document.getElementById('misCitasTitle').textContent = 'Mis Citas Programadas';
    
    // Cargar citas al mostrar la sección
    document.querySelector('[data-section="mis-citas"]').addEventListener('click', function() {
        loadCitasPendientes(user.id);
    });

    // Configurar formulario de cita
    const citaForm = document.getElementById('citaForm');
    if (citaForm) {
        citaForm.addEventListener('submit', function(e) {
            e.preventDefault();
            crearCita(user.id);
        });
    }

    // Cargar médicos cuando se selecciona especialidad
    const especialidadSelect = document.getElementById('especialidad');
    if (especialidadSelect) {
        especialidadSelect.addEventListener('change', function() {
            if (this.value) {
                loadMedicosPorEspecialidad(this.value);
            } else {
                document.getElementById('medico').innerHTML = '<option value="">Seleccione un médico</option>';
                document.getElementById('hora').innerHTML = '<option value="">Seleccione una hora</option>';
            }
        });
    }

    // Cargar horarios cuando se selecciona médico y fecha
    const fechaInput = document.getElementById('fecha');
    const medicoSelect = document.getElementById('medico');
    
    if (fechaInput && medicoSelect) {
        fechaInput.addEventListener('change', function() {
            if (medicoSelect.value && this.value) {
                loadHorariosDisponibles(medicoSelect.value, this.value);
            }
        });

        medicoSelect.addEventListener('change', function() {
            if (fechaInput.value && this.value) {
                loadHorariosDisponibles(this.value, fechaInput.value);
            }
        });
    }
}

function loadCitasPendientes(pacienteId) {
    console.log('Cargando citas para paciente:', pacienteId);
    
    // Mostrar estado de carga
    const citasList = document.getElementById('citasList');
    citasList.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Cargando citas...</p>
        </div>
    `;

    fetch(`/api/pacientes/${pacienteId}/citas`)
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }

        console.log('Citas recibidas:', data.citas);

        if (data.citas.length === 0) {
            citasList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <h3>No tienes citas programadas</h3>
                    <p>¡Programa tu primera cita médica!</p>
                    <button onclick="showSection('registrar-cita')" class="btn btn-primary" style="margin-top: 1rem;">
                        <i class="fas fa-calendar-plus"></i> Programar Mi Primera Cita
                    </button>
                </div>
            `;
            return;
        }

        let html = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Médico</th>
                        <th>Especialidad</th>
                        <th>Estado</th>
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
            
            if (cita.estado === 'pendiente' || cita.estado === 'confirmada') {
                accionesHTML = `
                    <button class="btn btn-danger btn-sm" onclick="solicitarCancelacionCita(${cita.id})">
                        <i class="fas fa-times"></i> Solicitar Cancelación
                    </button>
                `;
            } else if (cita.estado === 'solicitud_cancelacion') {
                accionesHTML = `
                    <span class="badge" style="background: #f8961e; color: white;">
                        <i class="fas fa-clock"></i> Esperando confirmación médico
                    </span>
                `;
            } else if (cita.estado === 'cancelada') {
                accionesHTML = `
                    <small>${cita.motivo_cancelacion ? `Motivo: ${cita.motivo_cancelacion}` : 'Cancelada'}</small>
                `;
            }
            
            html += `
                <tr>
                    <td><strong>${fechaFormateada}</strong></td>
                    <td><span class="badge" style="background: #4361ee; color: white;">${horaFormateada}</span></td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-user-md" style="color: #7209b7;"></i>
                            ${cita.medico_nombre}
                        </div>
                    </td>
                    <td>
                        <span class="badge" style="background: rgba(67, 97, 238, 0.1); color: #4361ee; border: 1px solid #4361ee;">
                            ${cita.especialidad}
                        </span>
                    </td>
                    <td>
                        <span class="badge badge-${cita.estado === 'solicitud_cancelacion' ? 'pendiente' : cita.estado}">
                            ${cita.estado === 'solicitud_cancelacion' ? 'Cancelación Pendiente' : 
                              cita.estado.charAt(0).toUpperCase() + cita.estado.slice(1)}
                        </span>
                    </td>
                    <td>
                        ${accionesHTML}
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        citasList.innerHTML = html;
    })
    .catch(error => {
        console.error('Error:', error);
        citasList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle" style="color: #f72585;"></i>
                <h3>Error al cargar las citas</h3>
                <p>${error.message}</p>
                <button onclick="loadCitasPendientes(${pacienteId})" class="btn btn-primary" style="margin-top: 1rem;">
                    <i class="fas fa-redo"></i> Reintentar
                </button>
            </div>
        `;
    });
}

function loadMedicosPorEspecialidad(especialidad) {
    console.log('Cargando médicos para especialidad:', especialidad);
    
    // Mostrar estado de carga
    const medicoSelect = document.getElementById('medico');
    medicoSelect.innerHTML = '<option value="">Cargando médicos...</option>';
    medicoSelect.disabled = true;

    fetch(`/api/medicos/especialidad/${especialidad}`)
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }

        medicoSelect.innerHTML = '<option value="">Seleccione un médico</option>';
        
        if (data.medicos.length === 0) {
            medicoSelect.innerHTML = '<option value="">No hay médicos disponibles para esta especialidad</option>';
            return;
        }
        
        data.medicos.forEach(medico => {
            const option = document.createElement('option');
            option.value = medico.id;
            option.textContent = `${medico.nombre} - ${medico.especialidad}`;
            option.setAttribute('data-horarios', medico.horarios);
            medicoSelect.appendChild(option);
        });

        medicoSelect.disabled = false;
        
        // Mostrar información de horarios si hay médicos
        if (data.medicos.length > 0) {
            mostrarInformacionHorarios(data.medicos[0].horarios);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        medicoSelect.innerHTML = '<option value="">Error al cargar médicos</option>';
        medicoSelect.disabled = false;
    });
}

function loadHorariosDisponibles(medicoId, fecha) {
    console.log('Cargando horarios para médico:', medicoId, 'fecha:', fecha);
    
    // Validar que la fecha no sea en el pasado
    const hoy = new Date().toISOString().split('T')[0];
    if (fecha < hoy) {
        const horaSelect = document.getElementById('hora');
        horaSelect.innerHTML = '<option value="">Seleccione una fecha futura</option>';
        horaSelect.disabled = true;
        return;
    }

    const horaSelect = document.getElementById('hora');
    horaSelect.innerHTML = '<option value="">Cargando horarios...</option>';
    horaSelect.disabled = true;

    fetch(`/api/citas/horarios/${medicoId}/${fecha}`)
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }

        horaSelect.innerHTML = '<option value="">Seleccione una hora</option>';
        
        if (data.horariosDisponibles.length === 0) {
            horaSelect.innerHTML = '<option value="">No hay horarios disponibles para esta fecha</option>';
            return;
        }
        
        data.horariosDisponibles.forEach(hora => {
            const option = document.createElement('option');
            option.value = hora;
            const horaFormateada = hora.substring(0, 5);
            option.textContent = horaFormateada;
            horaSelect.appendChild(option);
        });

        horaSelect.disabled = false;
    })
    .catch(error => {
        console.error('Error:', error);
        horaSelect.innerHTML = '<option value="">Error al cargar horarios</option>';
        horaSelect.disabled = false;
    });
}

function crearCita(pacienteId) {
    const medicoId = document.getElementById('medico').value;
    const fecha = document.getElementById('fecha').value;
    const hora = document.getElementById('hora').value;

    if (!medicoId || !fecha || !hora) {
        showNotification('Por favor complete todos los campos', 'error');
        return;
    }

    // Validar que la fecha no sea en el pasado
    const hoy = new Date().toISOString().split('T')[0];
    if (fecha < hoy) {
        showNotification('No puede agendar citas en fechas pasadas', 'error');
        return;
    }

    const submitBtn = document.querySelector('#citaForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Agendando...';
    submitBtn.disabled = true;

    fetch('/api/citas', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            fecha,
            hora,
            paciente_id: pacienteId,
            medico_id: medicoId
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        showNotification('¡Cita agendada exitosamente!', 'success');
        
        // Limpiar formulario
        document.getElementById('citaForm').reset();
        document.getElementById('medico').innerHTML = '<option value="">Seleccione un médico</option>';
        document.getElementById('hora').innerHTML = '<option value="">Seleccione una hora</option>';
        
        // Recargar la lista de citas
        setTimeout(() => {
            loadCitasPendientes(pacienteId);
            showSection('mis-citas');
        }, 1500);
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al agendar cita', 'error');
    })
    .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

function mostrarInformacionHorarios(horarios) {
    // Buscar o crear contenedor de información de horarios
    let infoContainer = document.getElementById('horarios-info');
    if (!infoContainer) {
        infoContainer = document.createElement('div');
        infoContainer.id = 'horarios-info';
        infoContainer.style.marginTop = '1rem';
        infoContainer.style.padding = '1rem';
        infoContainer.style.background = 'rgba(67, 97, 238, 0.1)';
        infoContainer.style.borderRadius = 'var(--border-radius)';
        infoContainer.style.border = '1px solid rgba(67, 97, 238, 0.2)';
        
        const formGroup = document.querySelector('#medico').closest('.form-group');
        formGroup.parentNode.insertBefore(infoContainer, formGroup.nextSibling);
    }
    
    infoContainer.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 0.5rem;">
            <i class="fas fa-info-circle" style="color: #4361ee; margin-top: 0.2rem;"></i>
            <div>
                <strong style="color: #4361ee;">Horarios del médico:</strong>
                <p style="margin: 0.5rem 0 0 0; color: #555;">${horarios}</p>
            </div>
        </div>
    `;
}

// MODIFICADO: Ahora solo solicita cancelación
function solicitarCancelacionCita(citaId) {
    const motivo = prompt('Por favor ingrese el motivo de la cancelación:');
    
    if (!motivo) {
        showNotification('Debe ingresar un motivo para solicitar la cancelación', 'error');
        return;
    }

    if (!confirm('¿Está seguro de que desea solicitar la cancelación de esta cita?')) {
        return;
    }

    fetch(`/api/citas/${citaId}/solicitar-cancelacion`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ motivo })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            showNotification('Error: ' + data.error, 'error');
            return;
        }

        showNotification('Solicitud de cancelación enviada al médico. Esperando confirmación.', 'success');
        
        // Recargar las citas del paciente
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.rol === 'paciente') {
            loadCitasPendientes(user.id);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error al solicitar cancelación', 'error');
    });
}

// Función para formatear fechas
function formatFecha(fecha) {
    return new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}