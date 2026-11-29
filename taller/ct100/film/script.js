/* Guion del video de la Boxer CT100. Las marcas {x} señalan el instante en que arranca una acción en pantalla; no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', ks: [], text: 'Esta es la Bajaj Bóxer C T cien, una de las motos más vendidas de Colombia. {x}Su motor es un monocilíndrico de cien centímetros cúbicos, con caja de cuatro cambios. {y}En este video la armamos completa, pieza por pieza, con las referencias del catálogo de Auteco.' },
    { id: 's01', ks: [0, 1, 2, 3, 4, 5, 6, 7, 8], text: '{a}El motor se arma sobre la carcasa izquierda, limpia y soplada. {b}Primero la balinera, los retenes nuevos y el switch de neutro. {c}Entra el cigüeñal con su biela, bien aceitado, {d}y la cadenilla, amarrada arriba para que no caiga. {e}El eje de salida se arma aparte, con sus piñones de treinta y seis, treinta y dos y veintisiete dientes. {f}Lo mismo el eje primario. Los dos entran juntos, ya engranados. {g}Luego el tambor y las horquillas: gíralo a mano y deben entrar los cuatro cambios. {h}El eje de cambios {i}y el eje crank cierran esta etapa.' },
    { id: 's02', ks: [9, 10, 11], text: '{a}Con los pines guía en su sitio, la carcasa derecha baja derecha, con golpes suaves de mazo de goma, nunca haciendo palanca. {b}Los tornillos se aprietan en cruz y de a poco. {c}Abajo, la rejilla del aceite limpia y el tornillo de drenaje con arandela nueva.' },
    { id: 's03', ks: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21], text: 'Seguimos por el lado derecho. {a}La bomba de aceite entra cebada. {b}Luego los piñones del cigüeñal: el de veintiún dientes mueve la corona del clutch. {c}El filtro centrífugo, limpio por dentro. {d}La corona del clutch, de setenta y cinco dientes. {e}La manzana y los discos, alternados y mojados en aceite. {f}Los seis tornillos de los resortes, en cruz. {g}La leva del clutch y la estrella del selector. {h}Cubierta con junta nueva, {i}el pedal crank {j}y el conducto de aceite.' },
    { id: 's04', ks: [22, 23, 24, 25, 26], text: 'Ahora el lado izquierdo. {a}El plato de bobinas, con su junta. {b}El volante entra con el cono limpio y seco, y la cuña en su ranura. {c}El piñón de salida de catorce dientes, {d}la cubierta del volante {e}y el pedal de cambios.' },
    { id: 's05', ks: [27, 28, 29], text: '{a}El pistón lleva la flecha hacia el escape y las puntas de los anillos desfasadas. Seguros nuevos. {b}Junta nueva y pines guía, {c}y el cilindro baja comprimiendo cada anillo con los dedos, sin girarlo.' },
    { id: 's06', ks: [30, 31, 32, 33], text: '{a}La culata se arma aparte, con válvulas, resortes y retenes nuevos. {b}Baja sobre su junta, con la cadenilla por el túnel. {c}Entran el eje de levas y los balancines, {d}y los tornillos de culata se aprietan en cruz y en dos pasadas.' },
    { id: 's07', ks: [34, 35, 36, 37, 38, 39, 40, 41], text: '{a}Llega el paso más delicado: poner el motor en tiempo. La T del volante en su marca y la marca del piñón de veintiocho dientes alineada con la de la culata. {b}Entra el tensor, y se dan dos vueltas a mano para revisar. {c}Con el motor frío se calibran las válvulas, según el manual de servicio. {d}Tapa de culata y tapas de válvulas, {e}múltiple de admisión con junta nueva {f}y la bujía. {g}La cubierta de la cadena va al final, {h}y el motor queda listo para su aceite.' },
    { id: 's08', ks: [42, 43, 44, 45, 46, 47, 48], text: '{a}Segunda parte: la moto. El chasis va al banco, {b}con las cunas de dirección {c}y la espiga, que debe girar suave y sin juego. {d}Los telescópicos se arman con su resorte y su aceite. {e}Atrás, el brazo oscilante {f}y los dos amortiguadores, en la misma posición. {g}Con el gato central, la moto queda parada.' },
    { id: 's09', ks: [49], text: '{a}El motor entra al chasis entre dos personas. Primero los soportes delanteros, luego los de arriba, con todos los tornillos puestos antes de apretar.' },
    { id: 's10', ks: [50, 51, 52, 53], text: '{a}La rueda delantera, con su campana, bandas y el piñón del velocímetro. {b}La trasera, con el sprocket de cuarenta y siete dientes. {c}La cadena de ciento catorce eslabones: el clip de la unión, con la abertura hacia atrás. {d}Y el freno trasero, con juego en el pedal antes de frenar.' },
    { id: 's11', ks: [54, 55, 56], text: '{a}El carburador PB dieciséis va sobre un insulador nuevo. {b}La caja del filtro, con el elemento limpio y seco. {c}Y el escape, con junta nueva en la culata.' },
    { id: 's12', ks: [57, 58], text: '{a}El manubrio, con sus antivibrantes, manillares y levas. {b}Los cables bajan sin dobleces fuertes: al girar el manubrio, el ralentí no debe subir.' },
    { id: 's13', ks: [59, 60, 61, 62], text: '{a}La parte eléctrica: comandos y swiches. {b}La bobina de alta, el C D I y el regulador. {c}Al frente, la farola de treinta y cinco watts, el velocímetro y el pito. {d}Atrás, el stop y las direccionales. Prueba todas las luces antes de cerrar.' },
    { id: 's14', ks: [63, 64, 65, 66], text: '{a}Para terminar, los guardabarros, {b}el tanque sobre sus cauchos, con el grifo y la manguera, {c}las tapas laterales, el sillín y la parrilla, {d}y los espejos. {e}Así queda la Bóxer C T cien completa. Ármala tú mismo en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = '';
    s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => {
      const m = seg.match(/^\{([a-z])\}$/);
      if (m) s.marks[m[1]] = plain.length; else plain += seg;
    });
    s.plain = plain.replace(/\s+/g, ' ').trim();
    s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
