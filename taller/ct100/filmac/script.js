/* Guion: ¿aceite mineral o sintético? Qué cambia en la moto. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¡Qué más, parceros! {x}¿Aceite mineral… {y}o sintético? {z}Hoy les muestro por dentro del motor qué cambia… {w}y cuál le conviene a su moto.' },
    { id: 's01', text: '{a}Primero, ¿qué hace el aceite? {b}Entre el cigüeñal, la biela y el pistón queda una capa delgadita de aceite. {c}Esa capa no deja que el metal toque el metal. {d}Y además se lleva el calor… {e}y la mugre.' },
    { id: 's02', text: '{a}¿Y cuál es la diferencia? {b}El mineral sale del petróleo refinado… y sus moléculas son de muchos tamaños. {c}El sintético se fabrica… {d}y sus moléculas son más parejitas. {e}Por eso aguanta mejor el calor… {f}sin perder espesor ni dañarse tan rápido.' },
    { id: 's03', text: '{a}Pero ojo, parceros… que la moto tiene algo que el carro no tiene. {b}El clutch va bañado en el MISMO aceite del motor. {c}Por eso el aceite de moto lleva el sello JASO MA. {d}Si le echan aceite de carro… {e}el clutch puede patinar.' },
    { id: 's04', text: '{a}Entonces, ventajas y desventajas. {b}El mineral es más barato… {c}y en un motor sencillo, como el de la Bóxer, cumple bien si se cambia a tiempo. {d}El sintético cuesta más… {e}pero protege mejor con calor, trancones y carga. {f}Y hay un punto medio: el semisintético.' },
    { id: 's05', text: '{a}¿Cuál le echo yo? {b}Si la usa para ir al trabajo, en ciudad y sin afanes… {c}mineral o semisintético. {d}Si trabaja en ella todo el día, con pasajero, con carga o en carretera caliente… {e}semisintético o sintético. {f}Y sea cual sea: el grado y el sello que pide el manual, y revisar el nivel seguido. {g}¿Y ustedes cuál le echan a la suya? Cuéntenme en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
