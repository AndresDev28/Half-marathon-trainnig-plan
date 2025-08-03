document.addEventListener('DOMContentLoaded', () => {

    // --- DATOS DE LA APLICACIÓN ---
    const planEntrenamiento = [
      {
        id: 'dia1',
        nombre: 'Día 1: Fuerza de Tren Inferior y Core',
        ejercicios: [
          { nombre: 'Goblet Squat', series: 4, reps: '8-10', notas: 'Usa la kettlebell de 22 kg. Espalda recta.' },
          { nombre: 'Peso Muerto Rumano a una pierna', series: 3, reps: '10-12 por pierna', notas: 'Usa la kettlebell de 8 o 22 kg.' },
          { nombre: 'Zancadas con Chaleco', series: 3, reps: '12-15 por pierna', notas: 'Usa el chaleco lastrado de 10 kg.' },
          { nombre: 'Hip Thrust', series: 4, reps: '12-15', notas: 'Banda de resistencia + kettlebell de 22 kg.' },
          { nombre: 'Press Pallof', series: 3, reps: '30 seg. por lado', notas: 'Usa banda de resistencia de 15 o 35 kg.' }
        ]
      },
      {
        id: 'dia2',
        nombre: 'Día 2: Fuerza de Tren Superior',
        ejercicios: [
          { nombre: 'Dominadas con Lastre', series: 4, reps: '6-8', notas: 'Usa el chaleco lastrado de 10 kg.' },
          { nombre: 'Flexiones en Anillas', series: 4, reps: '10-15', notas: 'Añaden inestabilidad. Alternativa: en suelo con chaleco.' },
          { nombre: 'Remo en Anillas', series: 4, reps: '10-12', notas: 'Inclínate más para aumentar la dificultad.' },
          { nombre: 'Fondos en Anillas', series: 3, reps: '8-12', notas: 'Puedes asistir con los pies si es necesario.' },
          { nombre: 'Elevación de rodillas colgado', series: 3, reps: '15-20', notas: 'Controla el movimiento, sin balanceo.' }
        ]
      },
      {
        id: 'dia3',
        nombre: 'Día 3: Potencia de Cuerpo Completo',
        ejercicios: [
          { nombre: 'Kettlebell Swing', series: 5, reps: '20', notas: 'Usa la kettlebell de 22 kg. Movimiento explosivo de cadera.' },
          { nombre: 'Burpee con Dominada', series: 4, reps: '8-10', notas: 'Ejercicio metabólico total.' },
          { nombre: 'Zancadas con Salto', series: 3, reps: '10-12 por pierna', notas: 'Opcional: usar chaleco de 10 kg.' },
          { nombre: 'Paseo del granjero (a una mano)', series: 3, reps: '30 metros por brazo', notas: 'Usa la kettlebell de 22 kg.' },
          { nombre: 'Plancha Lateral con Elevación de Pierna', series: 3, reps: '15 por lado', notas: 'Fortalece oblicuos y glúteo medio.' }
        ]
      }
    ];

    const distribucionSemanal = {
      lunes: 'dia1', martes: 'descanso', miercoles: 'dia2', jueves: 'carrera', viernes: 'dia3', sabado: 'descanso', domingo: 'carrera'
    };
    
    const diasOrdenados = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

    // --- REFERENCIAS AL DOM ---
    const vistaSemanalEl = document.getElementById('vista-semanal');
    const calendarioSemanalEl = document.getElementById('calendario-semanal');
    const vistaEntrenamientoEl = document.getElementById('vista-entrenamiento');
    const nombreEntrenamientoEl = document.getElementById('nombre-entrenamiento');
    const listaEjerciciosEl = document.getElementById('lista-ejercicios');
    const cerrarEntrenamientoBtn = document.getElementById('cerrar-entrenamiento');
    const finalizarEntrenamientoBtn = document.getElementById('finalizar-entrenamiento');
    const timerDisplayEl = document.getElementById('timer-display');

    // --- ESTADO DE LA APLICACIÓN ---
    let progreso = {};
    let timerInterval = null;
    let diaIdActual = null;

    // --- LÓGICA DE PERSISTENCIA (localStorage) ---
    function guardarProgreso() {
        localStorage.setItem('progresoEntrenamiento', JSON.stringify(progreso));
    }

    function cargarProgreso() {
        const progresoGuardado = localStorage.getItem('progresoEntrenamiento');
        if (progresoGuardado) {
            progreso = JSON.parse(progresoGuardado);
        }
    }

    // --- LÓGICA DE RENDERIZADO ---
    function renderizarVistaSemanal() {
        calendarioSemanalEl.innerHTML = '';
        const hoy = new Date().getDay(); // Domingo: 0, Lunes: 1, ..., Sábado: 6
        const diaActualKey = diasOrdenados[(hoy + 6) % 7]; // Ajustar para que Lunes sea el primero

        diasOrdenados.forEach(dia => {
            const diaId = distribucionSemanal[dia];
            const diaDiv = document.createElement('div');
            diaDiv.classList.add('dia-semana');
            
            let contenidoDia = `<p>${diaId.replace('dia', 'Día ')}</p>`;
            if (diaId.startsWith('dia')) {
                const entrenamiento = planEntrenamiento.find(p => p.id === diaId);
                contenidoDia = `<p>${entrenamiento.nombre.split(':')[1].trim()}</p>`;
                diaDiv.classList.add('entrenamiento');
                diaDiv.dataset.diaId = diaId;
            }

            diaDiv.innerHTML = `<h3>${dia}</h3>${contenidoDia}`;

            if (dia === diaActualKey) {
                diaDiv.classList.add('dia-actual');
            }
            if (progreso[diaId] && progreso[diaId].completado) {
                diaDiv.classList.add('completado');
            }

            calendarioSemanalEl.appendChild(diaDiv);
        });
    }

    function renderizarVistaEntrenamiento(diaId) {
        diaIdActual = diaId;
        const entrenamiento = planEntrenamiento.find(p => p.id === diaId);
        if (!entrenamiento) return;

        nombreEntrenamientoEl.textContent = entrenamiento.nombre;
        listaEjerciciosEl.innerHTML = '';

        entrenamiento.ejercicios.forEach((ejercicio, index) => {
            const ejercicioCard = document.createElement('div');
            ejercicioCard.classList.add('ejercicio-card');
            ejercicioCard.dataset.ejercicioIndex = index;

            let seriesHtml = '';
            for (let i = 1; i <= ejercicio.series; i++) {
                seriesHtml += `
                    <div class="serie-item">
                        <input type="checkbox" id="serie-${index}-${i}" data-serie-index="${i}">
                        <label for="serie-${index}-${i}">Serie ${i}</label>
                        <input type="text" placeholder="${ejercicio.reps}" data-serie-input-index="${i}">
                    </div>
                `;
            }

            ejercicioCard.innerHTML = `
                <h4>${ejercicio.nombre} (${ejercicio.series} series)</h4>
                <p class="notas">${ejercicio.notas}</p>
                <div class="series-container">${seriesHtml}</div>
                <button class="btn btn-descanso">Descanso (90s)</button>
            `;
            listaEjerciciosEl.appendChild(ejercicioCard);
        });

        vistaSemanalEl.classList.add('hidden');
        vistaEntrenamientoEl.classList.remove('hidden');
    }

    // --- LÓGICA DEL TEMPORIZADOR ---
    function iniciarTimer(duracion, display) {
        if (timerInterval) clearInterval(timerInterval);

        let timer = duracion;
        let minutos, segundos;

        const botonesDescanso = document.querySelectorAll('.btn-descanso');
        botonesDescanso.forEach(btn => btn.disabled = true);

        timerInterval = setInterval(() => {
            minutos = parseInt(timer / 60, 10);
            segundos = parseInt(timer % 60, 10);

            minutos = minutos < 10 ? "0" + minutos : minutos;
            segundos = segundos < 10 ? "0" + segundos : segundos;

            display.textContent = minutos + ":" + segundos;

            if (--timer < 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                display.textContent = "¡A entrenar!";
                botonesDescanso.forEach(btn => btn.disabled = false);
                // Opcional: reproducir un sonido
                // new Audio('path/to/sound.mp3').play();
            }
        }, 1000);
    }

    // --- MANEJADORES DE EVENTOS ---
    calendarioSemanalEl.addEventListener('click', (e) => {
        const diaCard = e.target.closest('.entrenamiento');
        if (diaCard) {
            renderizarVistaEntrenamiento(diaCard.dataset.diaId);
        }
    });

    cerrarEntrenamientoBtn.addEventListener('click', () => {
        if (timerInterval) clearInterval(timerInterval);
        timerDisplayEl.textContent = '';
        vistaEntrenamientoEl.classList.add('hidden');
        vistaSemanalEl.classList.remove('hidden');
    });

    finalizarEntrenamientoBtn.addEventListener('click', () => {
        const datosSesion = [];
        const ejercicioCards = listaEjerciciosEl.querySelectorAll('.ejercicio-card');
        
        ejercicioCards.forEach(card => {
            const ejercicioIndex = card.dataset.ejercicioIndex;
            const nombreEjercicio = planEntrenamiento.find(p => p.id === diaIdActual).ejercicios[ejercicioIndex].nombre;
            const seriesData = [];

            card.querySelectorAll('.serie-item').forEach(item => {
                const checkbox = item.querySelector('input[type="checkbox"]');
                const input = item.querySelector('input[type="text"]');
                seriesData.push({
                    completada: checkbox.checked,
                    registro: input.value
                });
            });
            datosSesion.push({ nombre: nombreEjercicio, series: seriesData });
        });

        progreso[diaIdActual] = {
            completado: true,
            fecha: new Date().toISOString(),
            datos: datosSesion
        };

        guardarProgreso();
        cerrarEntrenamientoBtn.click(); // Simula el cierre
        renderizarVistaSemanal(); // Actualiza la vista principal
    });

    listaEjerciciosEl.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-descanso')) {
            iniciarTimer(90, timerDisplayEl);
        }
    });

    // --- INICIALIZACIÓN ---
    function init() {
        cargarProgreso();
        renderizarVistaSemanal();
    }

    init();
});
