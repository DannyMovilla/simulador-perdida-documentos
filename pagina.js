const formulario = document.getElementById("formulario");
const comprobante = document.getElementById("comprobante");
const avisoVacio = document.getElementById("vacio");
const listaTramites = document.getElementById("lista-tramites");
const listaPasos = document.getElementById("lista-pasos");
const botonImprimir = document.getElementById("imprimir");

const campos = {
  objeto: formulario.querySelector("[name=objeto]"),
  nombre: document.getElementById("nombre"),
  dinero: document.getElementById("dinero")
};

const errores = {
  objeto: document.getElementById("error-objetos"),
  nombre: document.getElementById("error-nombre"),
  dinero: document.getElementById("error-dinero")
};


function leerPerdidos() {
  const perdidos = [];

  for (const casilla of formulario.querySelectorAll("[name=objeto]:checked")) {
    perdidos.push(casilla.value);
  }

  return perdidos;
}

function leerDatos() {
  return {
    perdidos: leerPerdidos(),
    fueRobo: formulario.motivo.value === "robo",
    nombre: campos.nombre.value.trim(),
    dinero: campos.dinero.value.trim()
  };
}


function mostrarError(nombreCampo, mensaje) {
  errores[nombreCampo].textContent = mensaje;
  campos[nombreCampo].setAttribute("aria-invalid", "true");
  campos[nombreCampo].setAttribute("aria-describedby", errores[nombreCampo].id);
}

function quitarError(nombreCampo) {
  errores[nombreCampo].textContent = "";
  campos[nombreCampo].removeAttribute("aria-invalid");
  campos[nombreCampo].removeAttribute("aria-describedby");
}

function validarDatos(datos) {
  const camposConError = [];

  if (datos.perdidos.length === 0) {
    mostrarError("objeto", "Error: marca al menos un documento perdido.");
    camposConError.push("objeto");
  }
  if (datos.nombre === "") {
    mostrarError("nombre", "Error: escribe tu nombre.");
    camposConError.push("nombre");
  }
  if (!esDineroValido(datos.dinero)) {
    mostrarError("dinero", "Error: escribe solo números, sin puntos. Ejemplo: 50000");
    camposConError.push("dinero");
  }

  return camposConError;
}


function escribir(id, texto) {
  document.getElementById(id).textContent = texto;
}

function mostrarResumen(datos) {
  escribir("r-nombre", datos.nombre);
  escribir("r-motivo", datos.motivo);
  escribir("r-urgencia", datos.urgencia);
  escribir("r-dias", datos.dias === 1 ? "1 día" : datos.dias + " días");
  escribir("r-total", formatearPesos(datos.costo));
  escribir("r-mensaje", datos.mensaje);

  document.getElementById("r-urgencia").dataset.nivel = datos.urgencia;
  document.getElementById("r-mensaje").dataset.alcanza = datos.alcanza;
}

function mostrarTramites(tramites) {
  listaTramites.replaceChildren();

  for (const tramite of tramites) {
    const fila = document.createElement("li");
    const nombre = document.createElement("span");
    const costo = document.createElement("span");

    nombre.textContent = DOCUMENTOS[tramite].nombre;
    costo.textContent = formatearPesos(DOCUMENTOS[tramite].costo);

    fila.append(nombre, costo);
    listaTramites.append(fila);
  }
}

function mostrarPasos(pasos) {
  listaPasos.replaceChildren();

  for (const paso of pasos) {
    const fila = document.createElement("li");
    const etiqueta = document.createElement("label");
    const casilla = document.createElement("input");

    casilla.type = "checkbox";

    etiqueta.append(casilla, paso);
    fila.append(etiqueta);
    listaPasos.append(fila);
  }
}

function contarPasos() {
  const casillas = listaPasos.querySelectorAll("input");
  let hechos = 0;

  for (const casilla of casillas) {
    if (casilla.checked) {
      hechos = hechos + 1;
    }
  }

  escribir("r-avance", hechos + " de " + casillas.length + " hechos");
}

function mostrarComprobante(datos) {
  mostrarResumen(datos);
  mostrarTramites(datos.tramites);
  mostrarPasos(datos.pasos);
  contarPasos();

  avisoVacio.hidden = true;
  comprobante.hidden = false;
  comprobante.focus();
}

function ocultarComprobante() {
  comprobante.hidden = true;
  avisoVacio.hidden = false;
}


function alEnviar(evento) {
  evento.preventDefault();

  const datos = leerDatos();
  const camposConError = validarDatos(datos);

  if (camposConError.length > 0) {
    ocultarComprobante();
    campos[camposConError[0]].focus();
  } else {
    const resultado = generarComprobante(
      datos.nombre, datos.perdidos, datos.fueRobo, Number(datos.dinero)
    );
    mostrarComprobante(resultado);
  }
}

function alCambiarDato(evento) {
  const nombreCampo = evento.target.name;

  ocultarComprobante();
  if (nombreCampo in campos) {
    quitarError(nombreCampo);
  }
}

function alImprimir() {
  window.print();
}


formulario.addEventListener("submit", alEnviar);
formulario.addEventListener("input", alCambiarDato);
listaPasos.addEventListener("change", contarPasos);
botonImprimir.addEventListener("click", alImprimir);
