/* Guion: moto sin chispa: bujía, bobina, plato o CDI. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu moto no prende porque no hay chispa? {x}El culpable suele ser uno de estos: la bujía, la bobina de alta, el C D I o el plato de bobinas. {y}Mira cómo descartarlos en orden.' },
    { id: 's01', text: '{a}Empieza por lo más fácil: la bujía. {b}Si está mojada, negra o con el electrodo gastado, cámbiala. Es lo más barato y lo que más falla.' },
    { id: 's02', text: '{a}Luego revisa el capuchón y el cable de alta. {b}Si están rotos o flojos, la chispa se escapa. {c}La bobina de alta se mide con multímetro y se compara con el valor del manual.' },
    { id: 's03', text: '{a}Si eso está bien, mira el plato de bobinas. {b}La bobina pulsora le avisa al C D I cuándo disparar. Si se daña, no hay señal y no hay chispa. {c}También se mide con multímetro.' },
    { id: 's04', text: '{a}El C D I casi siempre se deja de último. {b}No se mide fácil, así que se prueba cambiándolo por uno bueno. {c}Y antes de culparlo, revisa los conectores sulfatados y el interruptor de apagado.' },
    { id: 's05', text: '{a}En resumen: bujía, cable, bobina, plato y al final el C D I. {b}Mira el encendido de la Bóxer en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
