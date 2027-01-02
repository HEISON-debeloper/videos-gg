/* Guion: ¿llanta original o más ancha? Qué cambia en la moto. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¡Qué más, parceros! {x}¿Llanta original… {y}o una más ancha? {z}A MUCHOS nos ha tentado ponerle atrás una llanta más gruesa… {w}¿pero sí agarra más? Hoy lo vemos en 3D.' },
    { id: 's01', text: '{a}Primero, la medida. {b}La Boxer CT100 trae de fábrica una dos setenta y cinco adelante… {c}y una tres cero cero atrás, las dos en rin diecisiete. {d}El primer número es el ancho de la llanta, en pulgadas. {e}Y lo que muchos hacen es ponerle atrás una más ancha.' },
    { id: 's02', text: '{a}Ahora, lo que casi nadie sabe. {b}El pedacito de llanta que toca el piso se llama la huella. {c}Y su tamaño depende sobre todo del peso que carga la moto… {d}y de la presión del aire. {e}Por eso, con el mismo peso y la misma presión, la llanta ancha no pisa mucho más. {f}La huella sale más corta y más ancha… {g}pero casi del mismo tamaño.' },
    { id: 's03', text: '{a}¿Entonces no sirve? {b}En seco y en curva, esa huella más ancha puede ayudar un poco. {c}Pero con agua es al revés: {d}la llanta angosta corta mejor el charco… {e}y la ancha flota más fácil.' },
    { id: 's04', text: '{a}Y hay tres cosas que casi nadie revisa. {b}Una: la llanta ancha pesa más, y a la moto le cuesta un poquito más acelerar, frenar y tumbarse en la curva. {c}Dos: cada llanta necesita un ancho de rin. {d}Si le mete una muy ancha a un rin angosto, queda apretada y la moto se siente rara. {e}Y tres: el espacio. {f}Atrás puede rozar la cadena, el brazo o el guardabarro.' },
    { id: 's05', text: '{a}¿Cuál le conviene? {b}Si anda en ciudad, trabaja con la moto o lleva pasajero… {c}la medida original le cumple, con la presión que dice el manual. {d}Si la quiere un poquito más ancha por gusto… {e}escoja una que el fabricante apruebe para el ancho de su rin, y que no roce: pregunte en la llantería. {f}Lo que sí da agarre es una llanta en buen estado y bien inflada. {g}¿Y usted qué llanta le tiene? Cuéntenme en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
