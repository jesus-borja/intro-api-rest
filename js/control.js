// URL de la API
const API_URL =
    "https://68bb0de684055bce63f1050f.mockapi.io/api/v1/dispositivos_IoT";

// Elementos del DOM
const deviceForm = document.getElementById("deviceForm");
const deviceName = document.getElementById("deviceName");
const deviceStatus = document.getElementById("deviceStatus");
const recordsTable = document.getElementById("recordsTable");
const lastStatus = document.getElementById("lastStatus");

// Obtener la IP pública del usuario
async function getPublicIP() {
    try {
        const response = await fetch("https://api.ipify.org?format=json");
        const data = await response.json();
        return data.ip;
    } catch (error) {
        console.error("Error al obtener la IP:", error);
        return "127.0.0.1"; // IP por defecto en caso de error
    }
}

// Obtener la fecha y hora actual en la zona horaria de CDMX
function getCurrentDateTime() {
    const options = {
        timeZone: "America/Mexico_City",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    };
    return new Date().toLocaleString("es-MX", options);
}

// Agregar un nuevo registro
async function addRecord(name, status) {
    try {
        const ip = await getPublicIP();
        const date = getCurrentDateTime();

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: name,
                status: status,
                ip: ip,
                date: date,
            }),
        });

        if (response.ok) {
            const newRecord = await response.json();
            console.log("Registro agregado:", newRecord);
            fetchLastRecords(); // Actualizar la tabla
            updateLastStatus(status); // Actualizar el último estado
            return true;
        } else {
            console.error("Error al agregar registro:", response.status);
            return false;
        }
    } catch (error) {
        console.error("Error:", error);
        return false;
    }
}

// Obtener los últimos 5 registros
async function fetchLastRecords() {
    try {
        const response = await fetch(API_URL);
        if (response.ok) {
            const records = await response.json();

            // Ordenar por fecha (más recientes primero) y tomar los últimos 5
            const sortedRecords = records
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .reverse();
            const lastFiveRecords = sortedRecords.slice(0, 5);

            displayRecords(lastFiveRecords);

            // Actualizar el último estado si hay registros
            if (lastFiveRecords.length > 0) {
                updateLastStatus(lastFiveRecords[0].status);
            }
        } else {
            console.error("Error al obtener registros:", response.status);
            recordsTable.innerHTML =
                '<tr><td colspan="3" class="text-center text-danger">Error al cargar los datos</td></tr>';
        }
    } catch (error) {
        console.error("Error:", error);
        recordsTable.innerHTML =
            '<tr><td colspan="3" class="text-center text-danger">Error de conexión</td></tr>';
    }
}

// Mostrar los registros en la tabla
function displayRecords(records) {
    if (records.length === 0) {
        recordsTable.innerHTML =
            '<tr><td colspan="3" class="text-center">No hay registros</td></tr>';
        return;
    }

    let tableContent = "";
    records.forEach((record) => {
        // Determinar la clase CSS según el estado
        let statusClass = "status-" + record.status.replace(/°| /g, "_");

        tableContent += `
            <tr>
                <td>${record.name}</td>
                <td><span class="badge ${statusClass}">${record.status}</span></td>
                <td>${record.date}</td>
            </tr>
        `;
    });

    recordsTable.innerHTML = tableContent;
}

// Actualizar el último estado mostrado
function updateLastStatus(status) {
    lastStatus.textContent = status;

    // Aplicar estilo según el estado
    if (status.includes("ADELANTE")) {
        lastStatus.className = "display-6 text-success";
    } else if (status.includes("ATRAS")) {
        lastStatus.className = "display-6 text-primary";
    } else if (status === "DETENER") {
        lastStatus.className = "display-6 text-secondary";
    } else if (status.includes("GIRO")) {
        lastStatus.className = "display-6 text-warning";
    } else {
        lastStatus.className = "display-6";
    }
}

// Manejar el envío del formulario
deviceForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = deviceName.value.trim();
    const status = deviceStatus.value;

    if (!name || !status) {
        alert("Por favor, completa todos los campos");
        return;
    }

    // Deshabilitar el botón para evitar múltiples envíos
    const submitButton = deviceForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Enviando...";

    const success = await addRecord(name, status);

    if (success) {
        deviceForm.reset();
        alert("Comando enviado correctamente");
    } else {
        alert("Error al enviar el comando. Intenta nuevamente.");
    }

    // Restaurar el botón
    submitButton.disabled = false;
    submitButton.textContent = "Enviar Comando";
});

// Cargar los registros al iniciar la página
document.addEventListener("DOMContentLoaded", () => {
    fetchLastRecords();
});
