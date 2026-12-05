/* Guion: así enciende la Boxer CT100 (volante, CDI, bobina y bujía). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Así se daña un motor sin aceite. {x}Pero primero mira por dónde viaja el aceite dentro de la Bóxer C T cien. {y}' },
    { id: 's01', text: '{a}El aceite espera en el fondo del cárter. {b}Antes de salir, pasa por una rejilla que atrapa los pedazos grandes. {c}La bomba, movida por un piñón del cigüeñal, lo chupa y lo empuja con presión.' },
    { id: 's02', text: '{a}Luego llega al filtro centrífugo, pegado al cigüeñal. {b}Como gira con el motor, la mugre pesada sale disparada hacia afuera y se queda en la tapa.' },
    { id: 's03', text: '{a}El aceite limpio lubrica el cigüeñal y la biela. {b}Por el conducto sube hasta la culata, al eje de levas y los balancines, {c}y por gravedad vuelve a caer al cárter. Esto pasa todo el tiempo mientras el motor gira.' },
    { id: 's04', text: '{a}Sin aceite, el metal roza contra el metal. {b}La fricción lo calienta todo en segundos, el pistón raya el cilindro {c}y la biela se puede pegar al cigüeñal. Ahí el motor se bloquea.' },
    { id: 's05', text: '{a}Por eso revisa el nivel seguido y cambia el aceite cuando lo pide el manual. {b}Mira la Bóxer por dentro en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
