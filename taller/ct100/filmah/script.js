/* Guion: ¿freno de tambor o de disco? Qué cambia en la moto. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¡Qué más, parceros! {x}¿Freno de tambor… {y}o de disco? {z}Hoy les muestro por dentro, en 3D, qué cambia… {w}y cuál le conviene a su moto.' },
    { id: 's01', text: '{a}Empecemos por el de tambor, el que trae la Boxer adelante y atrás. {b}Por dentro lleva dos bandas. {c}Al frenar, una leva las abre… {d}y las aprieta contra la campana, que gira con la rueda. {e}Ese roce vuelve el movimiento calor… y la moto frena.' },
    { id: 's02', text: '{a}Ahora el de disco. {b}Aquí el disco va pegado a la rueda… {c}y la mordaza lo agarra por los dos lados. {d}Usted aprieta la manigueta, la bomba empuja el líquido de frenos… {e}el líquido empuja el pistón… {f}y las pastillas aprietan el disco.' },
    { id: 's03', text: '{a}¿Y qué cambia de verdad? {b}El calor. {c}El tambor va cerrado: en una bajada larga se calienta… {d}y frena cada vez menos. {e}El disco va al aire: bota el calor más rápido… {f}y aguanta mejor. {g}Y con agua: el disco la bota girando… {h}pero si se mete agua al tambor, frena menos hasta que se seque.' },
    { id: 's04', text: '{a}Entonces, ventajas y desventajas. {b}El tambor es más barato… {c}dura bastante y va protegido del barro. {d}Pero hay que irlo ajustando a medida que se gastan las bandas. {e}El disco frena más fuerte, se dosifica mejor y se ajusta solo… {f}pero cuesta más, y el líquido de frenos se cambia cuando dice el manual, porque con el tiempo coge humedad.' },
    { id: 's05', text: '{a}¿Cuál le conviene? {b}Si anda en ciudad, despacio y sin carga… {c}el tambor le cumple, sobre todo atrás. {d}Si sale a carretera, baja montañas o lleva pasajero… {e}vale la pena una moto con disco adelante. {f}Ojo: pasar una moto de tambor a disco no es solo cambiar la pieza. Necesita la rueda, la barra y el kit hechos para eso. Pregúntele a un mecánico de confianza. {g}¿Y la suya qué freno tiene? Cuéntenme en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
