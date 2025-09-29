const inputPeso = document.querySelector("#pesoChileno");
const selector = document.querySelector("#seleccionar");
const btnVerificar = document.querySelector("#buscar");
const spanCantidad = document.querySelector("#cantidad");
let chart; 


async function getMonedas() {
    try {
        const res = await fetch("https://mindicador.cl/api/");
        if (!res.ok) throw new Error("No se pudo obtener respuesta del servidor");
        const monedas = await res.json();
        return monedas;
    } catch (e) {
        alert("Error al obtener los datos: " + e.message);
        return null;
    }
}


async function getHistorial(moneda) {
    try {
        const res = await fetch(`https://mindicador.cl/api/${moneda}`);
        if (!res.ok) throw new Error("No se pudo obtener el historial");
        const data = await res.json();
        const ultimos10 = data.serie.slice(0, 10).reverse();
        return ultimos10;
    } catch (error) {
        alert("Error al obtener historial: " + error.message);
        return null;
    }
}


function renderGrafico(historial, moneda) {
    const labels = historial.map((item) => {
        const fecha = new Date(item.fecha);
        return fecha.toLocaleDateString("es-CL");
    });

    const valores = historial.map((item) => item.valor);

    const config = {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: `Valor de ${moneda.toUpperCase()} en los últimos 10 días`,
                borderColor: "rgb(255, 99, 132)",
                data: valores,
                fill: false,
                tension: 0.1
            }]
        },
        options: {
            responsive: true
        }
    };

    const chartDOM = document.getElementById("myChart");

    if (chart) chart.destroy(); 
    chart = new Chart(chartDOM, config);
}

// Evento del botón
btnVerificar.addEventListener("click", async () => {
    const valorIngresado = parseFloat(inputPeso.value);

    if (isNaN(valorIngresado)) {
        spanCantidad.innerHTML = "Por favor ingresa un número válido.";
        return;
    }

    const monedaSeleccionada = selector.value;
    const monedas = await getMonedas();
    if (!monedas) return;

    const tasaCambio = monedas[monedaSeleccionada].valor;
    const resultado = tasaCambio * valorIngresado;
    spanCantidad.innerHTML = `El valor es: ${resultado.toFixed(2)} ${monedaSeleccionada.toUpperCase()}`;

    const historial = await getHistorial(monedaSeleccionada);
    if (historial) {
        renderGrafico(historial, monedaSeleccionada);
    }
});
