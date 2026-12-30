/* Guion: ¿bujía normal o de iridio? Qué cambia en la moto. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¡Qué más, parceros! {x}¿Bujía normal… {y}o de iridio? {z}La de iridio cuesta bastante más… {w}¿pero sí vale la pena? Hoy lo vemos por dentro, en 3D.' },
    { id: 's01', text: '{a}Primero, qué hace la bujía. {b}Va enroscada en la culata, con la punta dentro del cilindro. {c}La bobina le manda un voltaje altísimo… {d}y salta una chispa entre el electrodo del centro y el de tierra. {e}Esa chispa prende la mezcla de aire y gasolina… y el pistón baja.' },
    { id: 's02', text: '{a}¿Y qué cambia entre las dos? {b}La punta. {c}La normal tiene el electrodo del centro de níquel, gruesito: unos dos milímetros y medio. {d}La de iridio tiene una puntica de solo seis décimas de milímetro. {e}Entre más delgada la punta, más fácil salta la chispa… {f}y la bobina tiene que hacer menos fuerza.' },
    { id: 's03', text: '{a}Lo segundo: el desgaste. {b}Con cada chispa, la punta se va gastando. {c}En la normal, el níquel se redondea… {d}la luz entre los electrodos crece, y a la chispa le cuesta más saltar. {e}El iridio es muy duro y aguanta muchísimo calor: se derrite a unos dos mil cuatrocientos cincuenta grados. {f}Por eso la de iridio dura bastante más.' },
    { id: 's04', text: '{a}Entonces, ventajas y desventajas. {b}La normal es barata y en una moto sana funciona bien… {c}pero hay que cambiarla más seguido. {d}La de iridio falla menos y dura más… {e}pero cuesta bastante más. {f}Y no espere un cambio grande: en una prueba de NGK con una moto, el consumo bajó apenas un poquito. {g}De cinco coma sesenta y cuatro… a cinco coma cincuenta y cinco litros por cada cien kilómetros.' },
    { id: 's05', text: '{a}¿Cuál le conviene? {b}Si anda en ciudad y cambia la bujía cuando dice el manual… {c}la normal le cumple. {d}Si anda mucho, sale a carretera o quiere cambiarla menos seguido… {e}la de iridio vale la pena. {f}Eso sí: compre la que tenga la rosca y el grado térmico que pide el manual de su moto. Y si la moto falla, una bujía de iridio no arregla una bobina ni un CDI malos. {g}¿Y usted cuál usa? Cuéntenme en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
