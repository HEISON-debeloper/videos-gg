/* Guion: qué significa el color del humo (Boxer CT100). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu moto bota humo? {x}El color te dice qué le pasa por dentro. {y}Azul, negro o blanco: mira qué significa cada uno.' },
    { id: 's01', text: '{a}Humo azul o gris, con olor a aceite quemado: {b}el motor está quemando aceite. {c}Suele entrar por los anillos del pistón gastados o por los retenes de las válvulas.' },
    { id: 's02', text: '{a}Los anillos sellan el pistón contra el cilindro. {b}Si se gastan, el aceite sube a la cámara y se quema con la mezcla. {c}Además, el motor pierde compresión y fuerza.' },
    { id: 's03', text: '{a}Humo negro es gasolina que no se quema completa: la mezcla va muy rica. {b}Revisa si el filtro de aire está tapado {c}y la calibración del carburador.' },
    { id: 's04', text: '{a}Un poco de humo blanco en una mañana fría casi siempre es vapor de agua, {b}y se quita cuando el motor calienta. {c}Si es mucho y no se quita, lleva la moto a revisar.' },
    { id: 's05', text: '{a}Azul es aceite, negro es gasolina y blanco suele ser vapor. {b}Mira la Bóxer por dentro en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
