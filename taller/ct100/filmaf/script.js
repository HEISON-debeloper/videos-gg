/* Guion: ¿cadena con retenes o sin retenes? Qué cambia en la moto. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¡Qué más, parceros! {x}¿Cadena con retenes… {y}o sin retenes? {z}Hoy les muestro por dentro, en 3D, qué cambia… {w}y cuál le conviene a su moto.' },
    { id: 's01', text: '{a}Primero, ¿dónde se gasta una cadena? {b}No es por fuera… {c}es aquí adentro: entre el pasador y el buje de cada eslabón. {d}Cada vez que la cadena dobla en el piñón y en el sprocket, esas dos piezas se rozan. {e}Y cuando se gastan… la cadena se estira.' },
    { id: 's02', text: '{a}En la cadena SIN retenes, la grasa de fábrica se va saliendo. {b}Y por la ranura entre las platinas… {c}se meten el agua, el polvo y la arena. {d}Eso hace una pasta que lija el pasador por dentro. {e}Por eso hay que lubricarla muy seguido.' },
    { id: 's03', text: '{a}La cadena CON retenes lleva unos anillos de caucho entre las platinas. {b}Esos retenes encierran la grasa adentro… {c}y no dejan entrar el agua ni la mugre. {d}Por eso el pasador se gasta mucho más despacio… {e}y la cadena dura bastante más.' },
    { id: 's04', text: '{a}Entonces, ventajas y desventajas. {b}La sin retenes es más barata… {c}y tiene un poquito menos de roce. Pero hay que lubricarla muy seguido. {d}La de retenes cuesta más… {e}pero dura más y pide menos mantenimiento. {f}Eso sí: nada de gasolina ni hidrolavadora de cerca, porque dañan los retenes. Límpiela con un desengrasante para cadenas.' },
    { id: 's05', text: '{a}¿Cuál le pongo yo? {b}Si la moto anda poco, en ciudad, y usted la lubrica seguido… {c}la sin retenes le sirve. {d}Si trabaja en ella todos los días, con lluvia, polvo, pasajero o carga… {e}vale la pena la de retenes. {f}Y sea cual sea: la misma medida y los eslabones que dice el manual… y si el piñón y el sprocket ya están gastados, cambie el kit completo. {g}¿Y ustedes cuál usan? Cuéntenme en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
