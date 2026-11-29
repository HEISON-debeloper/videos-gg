/* Guion: así funciona el motor de cuatro tiempos de la Boxer CT100. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Este es el motor de la Bóxer C T cien. {x}Vamos a sacarlo de la moto {y}y a verlo por dentro, para entender cómo convierte gasolina en movimiento.' },
    { id: 's01', text: 'Todo gira alrededor de tres piezas. {a}El pistón sube y baja dentro del cilindro. {b}La biela lo une al cigüeñal, {c}y el cigüeñal convierte ese sube y baja en giro. Cada carrera del pistón son cuarenta y cinco milímetros.' },
    { id: 's02', text: '{a}Primer tiempo: admisión. El pistón baja, la válvula de admisión se abre {b}y entra la mezcla de aire y gasolina que viene del carburador.' },
    { id: 's03', text: '{a}Segundo tiempo: compresión. Las dos válvulas se cierran y el pistón sube, apretando la mezcla en un espacio nueve veces y media más pequeño.' },
    { id: 's04', text: '{a}Tercer tiempo: explosión. La bujía salta la chispa, {b}la mezcla se quema y empuja el pistón hacia abajo con fuerza. Es el único tiempo que produce trabajo.' },
    { id: 's05', text: '{a}Cuarto tiempo: escape. Se abre la válvula de escape {b}y el pistón sube empujando los gases quemados hacia el silenciador. Y el ciclo vuelve a empezar.' },
    { id: 's06', text: '{a}Cuatro tiempos son dos vueltas del cigüeñal. Por eso el eje de levas gira a la mitad: {b}su piñón tiene veintiocho dientes y el del cigüeñal, catorce, unidos por la cadenilla. {c}Las levas empujan los balancines, y los balancines abren las válvulas.' },
    { id: 's07', text: '{a}La fuerza sale por el lado derecho: el piñón del cigüeñal, de veintiún dientes, mueve la corona del clutch, de setenta y cinco. {b}De ahí pasa a la caja de cuatro cambios {c}y sale por el piñón de catorce dientes hacia la cadena.' },
    { id: 's08', text: '{a}Y todo esto pasa hasta siete mil quinientas veces por minuto. {b}Así funciona por dentro el motor de la Bóxer. Ármalo y míralo girar tú mismo en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
