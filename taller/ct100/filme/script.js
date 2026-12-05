/* Guion: así enciende la Boxer CT100 (volante, CDI, bobina y bujía). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Esta es la Bóxer C T cien. {x}Hoy vamos a ver cómo hace la chispa que enciende el motor, {y}desde el volante hasta la bujía.' },
    { id: 's01', text: '{a}Todo empieza en el volante. Va pegado al cigüeñal y por dentro tiene imanes. {b}Al girar, esos imanes pasan frente a las bobinas del plato {c}y generan corriente alterna. Es un pequeño generador.' },
    { id: 's02', text: '{a}En el mismo plato hay una bobina pequeña: la bobina pulsora. {b}Cada vez que una saliente del volante pasa frente a ella, le manda una señal al C D I. Así el C D I sabe en qué posición va el pistón.' },
    { id: 's03', text: '{a}El C D I guarda energía en un condensador. {b}Cuando llega la señal, la descarga de golpe en la bobina de alta.' },
    { id: 's04', text: '{a}La bobina de alta sube ese voltaje a miles de voltios {b}y lo manda por el cable hasta la bujía. {c}Salta la chispa justo antes de que el pistón llegue arriba, al final de la compresión.' },
    { id: 's05', text: '{a}La corriente que sobra va al regulador, {b}que la controla para alimentar las luces, el pito y las direccionales sin dañarlos.' },
    { id: 's06', text: '{a}Y todo esto pasa miles de veces por minuto. {b}Así enciende la Bóxer. Ármala y mírala por dentro en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
