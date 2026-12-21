/* Guion: ¿carburador o inyección? Qué cambia en la moto. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¡Qué más, parceros! {x}¿Carburador… {y}o inyección? {z}Les muestro por dentro qué cambia en la moto… {w}y cuál les conviene.' },
    { id: 's01', text: '{a}El carburador es pura mecánica. {b}El motor chupa aire… {c}y ese aire, al pasar, va subiendo la gasolina de la cuba. {d}Sin computador y sin sensores. {e}La mezcla se cuadra a mano, con tornillos y boquereles.' },
    { id: 's02', text: '{a}La inyección es otro cuento. {b}Una bomba empuja la gasolina a presión. {c}Unos sensores miden el aire, la temperatura y el acelerador. {d}Y un computador decide, en cada momento, {e}cuánta gasolina suelta el inyector.' },
    { id: 's03', text: '{a}¿Y en qué se nota? {b}Primero, en el consumo. {c}En pruebas de Honda con un motor pequeño, de cincuenta centímetros cúbicos, {d}la inyección rindió cerca de un diez por ciento MÁS en ciudad. {e}Y segundo, en frío prende más fácil… {f}sin pelear con el choke.' },
    { id: 's04', text: '{a}¿Por qué una moto se siente ahogada cuando sube a Bogotá? {b}A dos mil seiscientos metros hay casi una cuarta parte MENOS de aire. {c}El carburador no se entera… {d}y echa gasolina de más. {e}La inyección mide ese aire, {f}y baja la gasolina solita.' },
    { id: 's05', text: '{a}Pero ojo, parceros… que la inyección también tiene lo suyo. {b}Depende de la corriente: {c}con la batería muerta, la bomba no trabaja y la moto puede no prender. {d}Y si falla, toca con escáner y alguien que sepa. {e}El carburador, en cambio, se limpia con herramienta básica… {f}y el arreglo suele salir más barato.' },
    { id: 's06', text: '{a}Entonces, ¿cuál les conviene? {b}Si la quieren sencilla y fácil de arreglar en cualquier pueblo… {c}carburador. {d}Si es para ciudad todos los días, viajes y cambios de altura… {e}inyección. {f}¿Con pasajero o con carga? Ahí manda el motor, no el sistema. {g}¿Y la suya cuál es? Cuéntenme en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
