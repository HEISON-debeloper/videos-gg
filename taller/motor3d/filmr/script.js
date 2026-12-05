/* Guion: clutch y caja de cambios (motor Nitro 151 R). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Si bajas de cambio sin acelerar, la moto da un tirón y la llanta trasera puede patinar. {x}Los que saben dan un toque de acelerador. {y}Mira por qué, por dentro del motor.' },
    { id: 's01', text: '{a}La caja tiene parejas de piñones de distinto tamaño. {b}En un cambio alto, el motor gira despacio para la velocidad que lleva la rueda. {c}En un cambio más bajo, a esa misma velocidad, el motor tiene que girar mucho más rápido.' },
    { id: 's02', text: '{a}Cuando bajas el cambio y sueltas el clutch, los discos tienen que unir dos cosas que giran a velocidades distintas. {b}La rueda obliga al motor a subir de vueltas de golpe, {c}y ese golpe es el tirón que sientes. Si es muy fuerte, la llanta de atrás se bloquea un instante.' },
    { id: 's03', text: '{a}El toque de acelerador sube las vueltas del motor antes de soltar el clutch. {b}Si coinciden con la velocidad de la rueda, los discos se juntan suave, sin golpe.' },
    { id: 's04', text: '{a}Así cuidas el clutch, la cadena y la caja, {b}y la moto no se desacomoda cuando frenas o entras a una curva.' },
    { id: 's05', text: '{a}Clutch, baja el cambio, un toque de acelerador y suelta suave. {b}Mira la caja por dentro en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
