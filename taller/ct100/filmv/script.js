/* Guion: ¿la batería amanece descargada? Tres medidas con multímetro (batería, regulador, plato de bobinas). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿La batería de tu moto amanece descargada? {x}No la cambies todavía. {y}Con un multímetro y tres medidas {z}sabes si el problema es la batería, {r}el regulador {p}o el plato de bobinas.' },
    { id: 's01', text: '{a}Así se carga. {b}El volante gira con sus imanes {c}y el plato de bobinas genera corriente alterna. {d}El regulador la convierte en continua y le pone un límite. {e}De ahí va a la batería.' },
    { id: 's02', text: '{a}Primera medida: con la moto apagada. {b}Multímetro en voltios de corriente continua, puntas en los bornes de la batería. {c}Cerca de 12,6 voltios, está cargada. {d}12 o menos, está muy baja.' },
    { id: 's03', text: '{a}Segunda medida: prende la moto y acelera. {b}El voltaje tiene que subir, más o menos {c}entre 13 y medio y 14 y medio. {d}Si sube, la moto sí está cargando. {e}Entonces sospecha de la batería, o de algo que quedó conectado.' },
    { id: 's04', text: '{a}¿Aceleras y no sube? {b}Entonces la batería no está recibiendo carga. {c}Revisa primero lo barato: {d}el fusible, los bornes y los conectores sulfatados. {e}Después, el regulador {f}y el plato de bobinas.' },
    { id: 's05', text: '{a}¿Y si pasa de 15 voltios? {b}El regulador ya no está limitando. {c}Eso quema los bombillos y daña la batería.' },
    { id: 's06', text: '{a}Tercera medida: ¿plato de bobinas o regulador? {b}Cambia el multímetro a corriente alterna {c}y mide los cables que salen del plato, con el motor prendido. {d}Si al acelerar ese voltaje no sube, el daño está en el plato. {e}Si sube bien y la batería no carga, sospecha del regulador. {f}Compara siempre con el manual de tu moto.' },
    { id: 's07', text: '{a}Apagada, acelerando y en el plato: {b}tres medidas antes de gastar en una batería nueva. {c}¿A cuántos voltios carga la tuya? Escríbelo en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
