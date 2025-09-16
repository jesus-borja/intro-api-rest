// URL de la API
const API_URL = 'https://68bb0de684055bce63f1050f.mockapi.io/api/v1/dispositivos_IoT';

// Variables globales
let refreshInterval;
let allRecords = [];

// Elementos del DOM
const recordsTable = document.getElementById('recordsTable');
const registrosCount = document.getElementById('registrosCount');
const lastUpdate = document.getElementById('lastUpdate');

// Obtener los últimos 10 registros
async function fetchLastRecords() {
    try {
        const response = await fetch(API_URL);
        if (response.ok) {
            const records = await response.json();
            
            // Ordenar por fecha (más recientes primero) y tomar los últimos 10
            const sortedRecords = records.sort((a, b) => new Date(b.date) - new Date(a.date)).reverse();
            const lastTenRecords = sortedRecords.slice(0, 10);
            
            allRecords = records; // Guardar todos los registros
            
            displayRecords(lastTenRecords);
            updateLastUpdateTime();
        } else {
            console.error('Error al obtener registros:', response.status);
            recordsTable.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-4">Error al cargar los datos</td></tr>';
        }
    } catch (error) {
        console.error('Error:', error);
        recordsTable.innerHTML = '<tr><td colspan="5" class="text-center text-danger py-4">Error de conexión</td></tr>';
    }
}

// Mostrar los registros en la tabla
function displayRecords(records) {
    if (records.length === 0) {
        recordsTable.innerHTML = '<tr><td colspan="5" class="text-center py-4">No hay registros</td></tr>';
        registrosCount.textContent = '0 registros';
        return;
    }
    
    let tableContent = '';
    records.forEach(record => {
        // Determinar la clase CSS según el estado
        let statusClass = 'status-' + record.status.replace(/°| /g, '_');
        
        tableContent += `
            <tr>
                <td>${record.id}</td>
                <td>${record.name}</td>
                <td><span class="badge status-badge ${statusClass}">${record.status}</span></td>
                <td>${record.ip}</td>
                <td>${record.date}</td>
            </tr>
        `;
    });
    
    recordsTable.innerHTML = tableContent;
    registrosCount.textContent = `${records.length} registros`;
}

// Actualizar la hora de la última actualización
function updateLastUpdateTime() {
    const now = new Date();
    const options = {
        timeZone: 'America/Mexico_City',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    const timeString = now.toLocaleTimeString('es-MX', options);
    lastUpdate.textContent = `Última actualización: ${timeString}`;
}

// Iniciar la actualización automática
function startAutoRefresh() {
    // Cargar datos inmediatamente
    fetchLastRecords();
    
    // Establecer intervalo de actualización cada 2 segundos
    refreshInterval = setInterval(fetchLastRecords, 2000);
}

// Detener la actualización automática
function stopAutoRefresh() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
}

// Cargar los registros al iniciar la página y comenzar la actualización automática
document.addEventListener('DOMContentLoaded', () => {
    startAutoRefresh();
});

// Detener la actualización automática cuando la página no está visible
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        stopAutoRefresh();
    } else {
        startAutoRefresh();
    }
});