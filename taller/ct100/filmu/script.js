/* Guion: moto usada 2022 con 46.000 km, ¿vale la pena? Qué revisar antes de pagar (pregunta de @Or.c1nus). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Una moto 2022 con 46.000 kilómetros? {x}Puede ser buena compra, si pasa estas revisiones. {y}Me lo preguntaron en los comentarios, y aquí va la respuesta.' },
    { id: 's01', text: '{a}46.000 kilómetros en cuatro años es un uso alto, pero normal. {b}Más que el número, importa cómo la cuidaron: {c}pide las facturas de los cambios de aceite y de los mantenimientos.' },
    { id: 's02', text: '{a}Pide que no la prendan antes de que llegues. {b}En frío debe arrancar con pocos intentos. {c}Y fíjate en el humo: azul es aceite quemándose, {d}negro es gasolina de más.' },
    { id: 's03', text: '{a}Escucha el motor. {b}Un tic tic arriba suele ser la holgura de las válvulas, y eso se calibra. {c}Un traqueteo como de cadena suelta es la cadenilla o su tensor. {d}Pero un golpe seco que viene de abajo es mala señal: puede ser la biela.' },
    { id: 's04', text: '{a}Pruébala andando. {b}En tercera o cuarta, acelera fuerte: {c}si el motor sube de vueltas pero la moto no avanza igual, el clutch está patinando.' },
    { id: 's05', text: '{a}Mira el kit de arrastre. {b}Si los dientes del sprocket están afilados como ganchos, {c}o la cadena se despega del sprocket cuando la jalas hacia atrás, {d}el kit ya está gastado.' },
    { id: 's06', text: '{a}Revisa la suspensión: {b}las barras no deben tener aceite {c}y atrás no debe rebotar. {d}Mira el labrado y las grietas de las llantas, {e}y que los frenos agarren antes de llegar al tope.' },
    { id: 's07', text: '{a}Y los papeles. {b}SOAT y técnico-mecánica al día. {c}En el RUNT, que no tenga prenda ni limitaciones, {d}y en el SIMIT, que el vendedor no tenga multas pendientes. {e}Los números de motor y chasis deben coincidir con la tarjeta de propiedad.' },
    { id: 's08', text: '{a}Si pasa todo esto, 46.000 kilómetros no son problema. {b}Y si algo falla, úsalo para negociar el precio. {c}¿Tienes una pregunta? Déjala en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
