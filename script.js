const TOTAL = 96;

const svg = document.getElementById("mapa-cajones");

let cajones = [];
let simulacionActiva = true;
let filtro = "todos";
let seleccionado = null;
let intervaloSensores = null;

// DISTRIBUCIÓN DE LOS CAJONES

const bloques = [
    {
        nombre: "A",
        x: 119,
        y: 269,
        filaX: 9.5,
        filaY: 19.5,
        colX: 24,
        colY: -12
    },
    {
        nombre: "B",
        x: 222,
        y: 225,
        filaX: 9.5,
        filaY: 19.5,
        colX: 24,
        colY: -12
    },
    {
        nombre: "C",
        x: 405,
        y: 138,
        filaX: 9.5,
        filaY: 19.5,
        colX: 24,
        colY: -12
    },
    {
        nombre: "D",
        x: 498,
        y: 78,
        filaX: 9.5,
        filaY: 18.5,
        colX: 24,
        colY: -12
    }
];

const ANCHO = 20;
const ALTO = 12.2;
const ANGULO = -28;

// CONVERSIÓN DE COORDENADAS

function convertirCoordenadas(x, y) {
    return {
        x: 0.87376 * x + 0.00016 * y + 2.966,
        y: 0.00019 * x + 0.87330 * y + 6.610
    };
}

// CREAR LOS CAJONES

function crearCajones() {

    svg.innerHTML = "";
    cajones = [];

    bloques.forEach(bloque => {

        for (let fila = 0; fila < 12; fila++) {

            for (let columna = 0; columna < 2; columna++) {

                const xOriginal =
                    bloque.x +
                    fila * bloque.filaX +
                    columna * bloque.colX;

                const yOriginal =
                    bloque.y +
                    fila * bloque.filaY +
                    columna * bloque.colY;

                const posicion = convertirCoordenadas(
                    xOriginal,
                    yOriginal
                );

                const cajon = {
                    id: cajones.length + 1,
                    zona: bloque.nombre,
                    x: posicion.x,
                    y: posicion.y,
                    ocupado: Math.random() < 0.5
                };

                cajones.push(cajon);

                dibujarCajon(cajon);
            }
        }
    });

    actualizarDashboard();

    console.log("Estacionamiento iniciado.");

}

// DIBUJAR CADA CAJÓN

function dibujarCajon(cajon) {

    const rect = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "rect"
    );

    rect.setAttribute("x", cajon.x - ANCHO / 2);
    rect.setAttribute("y", cajon.y - ALTO / 2);
    rect.setAttribute("width", ANCHO);
    rect.setAttribute("height", ALTO);
    rect.setAttribute("rx", 1.3);

    rect.setAttribute(
        "transform",
        `rotate(${ANGULO} ${cajon.x} ${cajon.y})`
    );

    rect.classList.add("espacio");
    rect.dataset.id = cajon.id;

    rect.addEventListener("click", () => {

        cajon.ocupado = !cajon.ocupado;

        seleccionado = cajon.id;

        const estado = cajon.ocupado
            ? "OCUPADO"
            : "DISPONIBLE";

        document.getElementById("mensaje").textContent =
            `Cajón ${cajon.id} | Zona ${cajon.zona} | ${estado}`;

        actualizarDashboard();

    });

    svg.appendChild(rect);

}

// ACTUALIZAR COLORES Y FILTROS

function actualizarColores() {

    document.querySelectorAll(".espacio").forEach(rect => {

        const id = Number(rect.dataset.id);

        const cajon = cajones.find(
            c => c.id === id
        );

        if (!cajon) return;

        rect.classList.remove(
            "disponible",
            "ocupado",
            "seleccionado"
        );

        if (cajon.ocupado) {
            rect.classList.add("ocupado");
        } else {
            rect.classList.add("disponible");
        }

        if (seleccionado === cajon.id) {
            rect.classList.add("seleccionado");
        }

        const visible =
            filtro === "todos" ||
            (filtro === "ocupados" && cajon.ocupado) ||
            (filtro === "disponibles" && !cajon.ocupado);

        rect.style.opacity = visible ? "1" : "0.12";

        rect.style.pointerEvents = visible ? "auto" : "none";

    });

}

// ACTUALIZAR DASHBOARD Y BARRA

function actualizarDashboard() {

    const ocupados = cajones.filter(
        cajon => cajon.ocupado
    ).length;

    const disponibles = TOTAL - ocupados;

    const porcentaje = Math.round(
        (ocupados / TOTAL) * 100
    );

    document.getElementById("total").textContent =
        TOTAL;

    document.getElementById("ocupados").textContent =
        ocupados;

    document.getElementById("disponibles").textContent =
        disponibles;

    document.getElementById("porcentaje").textContent =
        porcentaje + "%";

    // Actualizar barra

    const barra = document.getElementById(
        "barra-ocupacion"
    );

    barra.style.width = porcentaje + "%";

    document.getElementById("texto-ocupacion").textContent =
        "Ocupación: " + porcentaje + "%";

    // Cambiar color de la barra

    if (porcentaje >= 80) {
        barra.style.backgroundColor = "#cf5151";
    } else if (porcentaje >= 50) {
        barra.style.backgroundColor = "#d49a35";
    } else {
        barra.style.backgroundColor = "#258653";
    }

    actualizarColores();

    document.getElementById("actualizacion").textContent =
        new Date().toLocaleTimeString();

}

// FILTROS

document.getElementById("todos").onclick = () => {

    filtro = "todos";
    actualizarDashboard();

};

document.getElementById("disponiblesBtn").onclick = () => {

    filtro = "disponibles";
    actualizarDashboard();

};

document.getElementById("ocupadosBtn").onclick = () => {

    filtro = "ocupados";
    actualizarDashboard();

};

// SIMULACIÓN AUTOMÁTICA

function simularSensores() {

    if (!simulacionActiva) return;

    const cantidad = Math.floor(
        Math.random() * 3
    ) + 1;

    const posiciones = new Set();

    while (posiciones.size < cantidad) {

        posiciones.add(
            Math.floor(Math.random() * TOTAL)
        );

    }

    posiciones.forEach(posicion => {

        const cajon = cajones[posicion];

        cajon.ocupado = !cajon.ocupado;

    });

    document.getElementById("mensaje").textContent =
        "Disponibilidad actualizada automáticamente.";

    actualizarDashboard();

}

// INICIAR SIMULACIÓN

function iniciarSensores() {

    clearInterval(intervaloSensores);

    intervaloSensores = setInterval(
        simularSensores,
        5000
    );

}

// PAUSAR Y REANUDAR

document.getElementById("pausar").onclick = function() {

    simulacionActiva = !simulacionActiva;

    if (simulacionActiva) {

        this.textContent = "Pausar simulación";

        iniciarSensores();

        document.getElementById("mensaje").textContent =
            "Simulación reanudada.";

    } else {

        this.textContent = "Reanudar simulación";

        clearInterval(intervaloSensores);

        document.getElementById("mensaje").textContent =
            "Simulación pausada.";

    }

};

// SIMULAR ENTRADA O SALIDA

document.getElementById("cambiar").onclick = () => {

    const posicion = Math.floor(
        Math.random() * TOTAL
    );

    const cajon = cajones[posicion];

    cajon.ocupado = !cajon.ocupado;

    seleccionado = cajon.id;

    document.getElementById("mensaje").textContent =
        `Movimiento simulado en cajón ${cajon.id}.`;

    actualizarDashboard();

};

// REINICIAR ESTACIONAMIENTO

document.getElementById("reiniciar").onclick = () => {

    cajones.forEach(cajon => {
        cajon.ocupado = false;
    });

    seleccionado = null;
    filtro = "todos";

    document.getElementById("mensaje").textContent =
        "Todos los cajones están disponibles.";

    actualizarDashboard();

};
// INICIAR APLICACIÓN


crearCajones();

iniciarSensores();
