import { fetchAPI } from './api.js';

document.addEventListener("DOMContentLoaded", async () => {
    const radioTypes = document.querySelectorAll('input[name="reportType"]');
    const groupArea = document.getElementById("groupArea");
    const groupColaborador = document.getElementById("groupColaborador");

    const selectArea = document.getElementById("selectArea");
    const selectColaborador = document.getElementById("selectColaborador");

    const ctx = document.getElementById("eppChart").getContext("2d");
    const btnDownload = document.getElementById("btnDownload");
    const noDataMsg = document.getElementById("no-data-msg");

    let chartInstance = null;
    let listaAreas = [];
    let listaColaboradores = [];

    // Inicializar data base
    try {
        [listaAreas, listaColaboradores] = await Promise.all([
            fetchAPI("/areas"),
            fetchAPI("/empleados")
        ]);

        selectArea.innerHTML = '<option value="" disabled selected>Seleccione un área...</option>';
        listaAreas.forEach(a => {
            const opt = document.createElement("option");
            opt.value = a.id_area;
            opt.textContent = a.nombre_area;
            selectArea.appendChild(opt);
        });

        selectColaborador.innerHTML = '<option value="" disabled selected>Seleccione un colaborador...</option>';
        listaColaboradores.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.id_colaborador;
            opt.textContent = `${c.nombre_colaborador} (${c.area})`;
            selectColaborador.appendChild(opt);
        });

        // Cargar por defecto general
        loadGeneralReport();

    } catch (err) {
        console.error("Error inicializando reportes:", err);
    }

    // Cambios en los radio buttons
    radioTypes.forEach(radio => {
        radio.addEventListener("change", (e) => {
            const type = e.target.value;

            if (type === "general") {
                groupArea.style.display = "none";
                groupColaborador.style.display = "none";
                loadGeneralReport();
            } else if (type === "area") {
                groupArea.style.display = "block";
                groupColaborador.style.display = "none";
                if (selectArea.value) {
                    loadAreaReport(selectArea.value);
                } else {
                    clearChart();
                }
            } else if (type === "colaborador") {
                groupArea.style.display = "none";
                groupColaborador.style.display = "block";
                if (selectColaborador.value) {
                    loadColaboradorReport(selectColaborador.value);
                } else {
                    clearChart();
                }
            }
        });
    });

    selectArea.addEventListener("change", (e) => {
        loadAreaReport(e.target.value);
    });

    selectColaborador.addEventListener("change", (e) => {
        loadColaboradorReport(e.target.value);
    });

    async function loadGeneralReport() {
        try {
            const data = await fetchAPI('/areas/stats/general');
            renderChart(data.stats, "nombre_area", "Áreas");
        } catch (err) {
            console.error(err);
        }
    }

    async function loadAreaReport(areaId) {
        try {
            const data = await fetchAPI(`/areas/${areaId}/stats`);
            renderChart(data.stats, "nombre_epp", "Equipos (EPP)");
        } catch (err) {
            console.error(err);
        }
    }

    async function loadColaboradorReport(colId) {
        try {
            const data = await fetchAPI(`/areas/stats/colaborador/${colId}`);
            renderChart(data.stats, "nombre_epp", "Equipos (EPP)");
        } catch (err) {
            console.error(err);
            clearChart();
            noDataMsg.textContent = "El colaborador no pertenece a un área válida o no tiene EPPs asignados.";
            noDataMsg.style.display = "block";
        }
    }

    function clearChart() {
        if (chartInstance) {
            chartInstance.destroy();
        }
        noDataMsg.style.display = "block";
        btnDownload.disabled = true;
    }

    function renderChart(stats, labelKey, xAxisTitle) {
        if (chartInstance) {
            chartInstance.destroy();
        }

        if (!stats || stats.length === 0) {
            noDataMsg.textContent = "No hay datos para mostrar en este reporte.";
            noDataMsg.style.display = "block";
            btnDownload.disabled = true;
            return;
        }

        noDataMsg.style.display = "none";
        btnDownload.disabled = false;

        const labels = stats.map(s => s[labelKey]);
        const dataPorcentajes = stats.map(s => s.porcentaje);

        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Porcentaje de Cumplimiento (%)',
                    data: dataPorcentajes,
                    backgroundColor: 'rgba(139, 92, 246, 0.6)',
                    borderColor: 'rgba(139, 92, 246, 1)',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Porcentaje %',
                            color: '#e4e4e7'
                        },
                        ticks: { color: '#a1a1aa' },
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    },
                    x: {
                        title: { display: true, text: xAxisTitle, color: '#e4e4e7' },
                        ticks: { color: '#e4e4e7' },
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#e4e4e7' }
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += context.parsed.y + '%';
                                    
                                    const rawData = stats[context.dataIndex];
                                    if (rawData && rawData.requeridos !== undefined) {
                                        label += ` (${rawData.entregados} entregados de ${rawData.requeridos} requeridos)`;
                                    }
                                }
                                return label;
                            }
                        }
                    }
                }
            }
        });
    }

    // Descargar gráfica
    btnDownload.addEventListener("click", () => {
        if (!chartInstance) return;

        const link = document.createElement('a');
        link.download = `reporte-${new Date().getTime()}.png`;
        link.href = document.getElementById("eppChart").toDataURL('image/png');
        link.click();
    });
});
