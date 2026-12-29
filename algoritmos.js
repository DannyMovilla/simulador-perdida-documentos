const DOCUMENTOS = {
  tarjeta: { nombre: "Tarjeta de transporte", costo: 8000, dias: 1, prioridad: 1 },
  cedula: { nombre: "Cédula", costo: 76100, dias: 15, prioridad: 2 },
  carne: { nombre: "Carné estudiantil", costo: 15000, dias: 5, prioridad: 3 }
};


function obtenerPasos(perdidos, fueRobo) {
  const pasos = [];

  if (fueRobo && perdidos.length > 0) {
    pasos.push("Denunciar el robo");
  }
  if (perdidos.includes("tarjeta")) {
    pasos.push("Bloquear la tarjeta de transporte");
    pasos.push("Comprar una tarjeta nueva");
  }
  if (perdidos.includes("cedula")) {
    pasos.push("Solicitar el duplicado de la cédula en la Registraduría");
  }
  if (perdidos.includes("carne")) {
    pasos.push("Avisar a la universidad");
    pasos.push("Pedir la reexpedición del carné");
  }

  return pasos;
}

function calcularCosto(perdidos) {
  let total = 0;

  for (const documento of perdidos) {
    total = total + DOCUMENTOS[documento].costo;
  }

  return total;
}


function esDineroValido(texto) {
  if (texto.length === 0 || texto.length > 9) {
    return false;
  }

  for (const caracter of texto) {
    if (caracter < "0" || caracter > "9") {
      return false;
    }
  }

  return true;
}


function clasificarUrgencia(perdidos, fueRobo) {
  if (perdidos.length === 0) {
    return "Ninguna";
  } else if (fueRobo || perdidos.includes("cedula")) {
    return "Alta";
  } else if (perdidos.includes("tarjeta")) {
    return "Media";
  } else {
    return "Baja";
  }
}


function calcularFaltante(costo, dinero) {
  if (dinero >= costo) {
    return 0;
  } else {
    return costo - dinero;
  }
}


function ordenarTramites(perdidos) {
  const pendientes = perdidos.slice();
  const ordenados = [];

  while (pendientes.length > 0) {
    let posicionMenor = 0;

    for (let i = 1; i < pendientes.length; i++) {
      const actual = DOCUMENTOS[pendientes[i]].prioridad;
      const menor = DOCUMENTOS[pendientes[posicionMenor]].prioridad;

      if (actual < menor) {
        posicionMenor = i;
      }
    }

    ordenados.push(pendientes[posicionMenor]);
    pendientes.splice(posicionMenor, 1);
  }

  return ordenados;
}


function estimarDias(perdidos) {
  let mayor = 0;

  for (const documento of perdidos) {
    if (DOCUMENTOS[documento].dias > mayor) {
      mayor = DOCUMENTOS[documento].dias;
    }
  }

  return mayor;
}


function formatearPesos(valor) {
  const cifras = String(valor);
  let texto = "";

  for (let i = 0; i < cifras.length; i++) {
    const cifrasRestantes = cifras.length - i;

    if (i > 0 && cifrasRestantes % 3 === 0) {
      texto = texto + ".";
    }
    texto = texto + cifras[i];
  }

  return "$" + texto;
}

function crearMensajeDinero(costo, dinero) {
  const faltante = calcularFaltante(costo, dinero);

  if (faltante > 0) {
    return "Tu dinero no alcanza. Te faltan " + formatearPesos(faltante) + ".";
  } else {
    return "Tu dinero alcanza. Te sobran " + formatearPesos(dinero - costo) + ".";
  }
}

function generarComprobante(nombre, perdidos, fueRobo, dinero) {
  const costo = calcularCosto(perdidos);

  return {
    nombre: nombre,
    motivo: fueRobo ? "Robo" : "Pérdida",
    urgencia: clasificarUrgencia(perdidos, fueRobo),
    dias: estimarDias(perdidos),
    tramites: ordenarTramites(perdidos),
    costo: costo,
    alcanza: calcularFaltante(costo, dinero) === 0,
    mensaje: crearMensajeDinero(costo, dinero),
    pasos: obtenerPasos(perdidos, fueRobo)
  };
}
