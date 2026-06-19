const niveles = {
  "🟢 Fácil": {
    min: 1,
    max: 20,
    tiempo: 60,
    operaciones: ["suma", "resta"]
  },
  "🟡 Medio": {
    min: 5,
    max: 50,
    tiempo: 50,
    operaciones: ["suma", "resta", "multiplicacion"]
  },
  "🔴 Difícil": {
    min: 10,
    max: 100,
    tiempo: 40,
    operaciones: ["suma", "resta", "multiplicacion", "division"]
  },
  "💀 Extremo": {
    min: 10,
    max: 200,
    tiempo: 30,
    operaciones: ["suma", "resta", "multiplicacion", "division", "cuadrado", "raiz"]
  }
};

const rangos = [
  { nombre: "BRONCE", limite: 0, color: "#CD7F32" },
  { nombre: "PLATA", limite: 10, color: "#C0C0C0" },
  { nombre: "ORO", limite: 25, color: "#FFD700" },
  { nombre: "DIAMANTE", limite: 45, color: "#B9F2FF" },
  { nombre: "MASTER", limite: 70, color: "#9B59B6" },
  { nombre: "LEYENDA", limite: 90, color: "#FF6B35" }
];

const nombreInput = document.getElementById("nombreInput");
const nivelSelect = document.getElementById("nivelSelect");
const rangoLabel = document.getElementById("rangoLabel");
const puntosLabel = document.getElementById("puntosLabel");
const xpBar = document.getElementById("xpBar");
const timeBar = document.getElementById("timeBar");
const mensaje = document.getElementById("mensaje");
const operacionDiv = document.getElementById("operacion");
const respuestaInput = document.getElementById("respuestaInput");
const btnIniciar = document.getElementById("btnIniciar");
const btnPausar = document.getElementById("btnPausar");
const btnVerificar = document.getElementById("btnVerificar");

let activo = false;
let pausado = false;
let aciertos = 0;
let resultadoActual = 0;
let tiempoRestante = 60;
let temporizador = null;
const puntosPorAcierto = 10;
const metaVictoria = 5;

function aleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function obtenerConfig() {
  return niveles[nivelSelect.value];
}

function generarOperacion() {
  const config = obtenerConfig();
  const tipo = config.operaciones[aleatorio(0, config.operaciones.length - 1)];

  let a, b, resultado, texto;

  if (tipo === "suma") {
    a = aleatorio(config.min, config.max);
    b = aleatorio(config.min, config.max);
    resultado = a + b;
    texto = `${a} + ${b}`;
  }

  if (tipo === "resta") {
    a = aleatorio(config.min, config.max);
    b = aleatorio(config.min, a);
    resultado = a - b;
    texto = `${a} - ${b}`;
  }

  if (tipo === "multiplicacion") {
    a = aleatorio(2, 12);
    b = aleatorio(2, 12);
    resultado = a * b;
    texto = `${a} × ${b}`;
  }

  if (tipo === "division") {
    b = aleatorio(2, 12);
    resultado = aleatorio(2, 12);
    a = b * resultado;
    texto = `${a} ÷ ${b}`;
  }

  if (tipo === "cuadrado") {
    a = aleatorio(2, 20);
    resultado = a ** 2;
    texto = `${a}²`;
  }

  if (tipo === "raiz") {
    resultado = aleatorio(2, 15);
    a = resultado ** 2;
    texto = `√${a}`;
  }

  resultadoActual = resultado;
  operacionDiv.textContent = texto;
  respuestaInput.value = "";
  respuestaInput.focus();
}

function obtenerRango(xp) {
  let rangoActual = rangos[0];

  for (const rango of rangos) {
    if (xp >= rango.limite) {
      rangoActual = rango;
    }
  }

  return rangoActual;
}

function actualizarProgreso() {
  const xp = Math.min(aciertos * puntosPorAcierto, 100);
  const rango = obtenerRango(xp);

  puntosLabel.textContent = `PUNTOS: ${xp}`;
  rangoLabel.textContent = `RANGO: ${rango.nombre}`;
  rangoLabel.style.color = rango.color;
  xpBar.style.width = `${xp}%`;
}

function actualizarTiempoVisual() {
  const maxTiempo = obtenerConfig().tiempo;
  const porcentaje = (tiempoRestante / maxTiempo) * 100;
  timeBar.style.width = `${porcentaje}%`;

  if (porcentaje < 30) {
    timeBar.style.background = "#991B1B";
  } else if (porcentaje < 60) {
    timeBar.style.background = "#DC2626";
  } else {
    timeBar.style.background = "#EF4444";
  }
}

function iniciarJuego() {
  activo = true;
  pausado = false;
  aciertos = 0;

  const config = obtenerConfig();
  tiempoRestante = config.tiempo;

  respuestaInput.disabled = false;
  btnVerificar.disabled = false;
  btnPausar.textContent = "DETENER";
  mensaje.textContent = "🎮 JUEGO INICIADO 🎮";

  actualizarProgreso();
  actualizarTiempoVisual();
  generarOperacion();

  clearInterval(temporizador);
  temporizador = setInterval(actualizarTiempo, 1000);
}

function pausarReanudar() {
  if (!activo && !pausado) return;

  if (pausado) {
    activo = true;
    pausado = false;
    btnPausar.textContent = "DETENER";
    mensaje.textContent = "▶️ JUEGO REANUDADO";
    respuestaInput.disabled = false;
    btnVerificar.disabled = false;
    temporizador = setInterval(actualizarTiempo, 1000);
  } else {
    activo = false;
    pausado = true;
    btnPausar.textContent = "CONTINUAR";
    mensaje.textContent = "⏸️ JUEGO PAUSADO";
    respuestaInput.disabled = true;
    btnVerificar.disabled = true;
    clearInterval(temporizador);
  }
}

function actualizarTiempo() {
  if (!activo) return;

  tiempoRestante--;
  actualizarTiempoVisual();

  if (tiempoRestante <= 0) {
    finalizarJuego("⏰ GAME OVER", `🏆 PUNTAJE FINAL: ${aciertos * puntosPorAcierto}`);
  }
}

function verificarRespuesta() {
  if (!activo) return;

  const respuesta = Number(respuestaInput.value);

  if (respuestaInput.value.trim() === "" || Number.isNaN(respuesta)) {
    mensaje.textContent = "❌ INTRODUCE UN NÚMERO VÁLIDO";
    return;
  }

  if (respuesta === resultadoActual) {
    aciertos++;
    actualizarProgreso();
    mensaje.textContent = "✅ ¡RESPUESTA CORRECTA! +10 XP";

    if (aciertos >= metaVictoria) {
      const nombre = nombreInput.value.trim() || "Jugador";
      finalizarJuego("🏆 ¡VICTORIA! 🏆", `✨ ${nombre} ES UN GENIO ✨`);
      return;
    }

    generarOperacion();
  } else {
    mensaje.textContent = `❌ INCORRECTO · ${operacionDiv.textContent} = ${resultadoActual}`;
    respuestaInput.value = "";
    respuestaInput.focus();
  }
}

function finalizarJuego(textoOperacion, textoMensaje) {
  activo = false;
  pausado = false;
  clearInterval(temporizador);

  operacionDiv.textContent = textoOperacion;
  mensaje.textContent = textoMensaje;
  respuestaInput.disabled = true;
  btnVerificar.disabled = true;
  btnPausar.textContent = "DETENER";
}

function reiniciarTiempoPorNivel() {
  if (activo || pausado) return;

  tiempoRestante = obtenerConfig().tiempo;
  actualizarTiempoVisual();
}

btnIniciar.addEventListener("click", iniciarJuego);
btnPausar.addEventListener("click", pausarReanudar);
btnVerificar.addEventListener("click", verificarRespuesta);

respuestaInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    verificarRespuesta();
  }
});

nivelSelect.addEventListener("change", reiniciarTiempoPorNivel);

reiniciarTiempoPorNivel();
actualizarProgreso();
