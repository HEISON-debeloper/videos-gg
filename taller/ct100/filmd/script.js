/* Guion del video de desarme de la Boxer CT100. Las marcas {x} señalan el instante en que arranca una acción; no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', ks: [], text: 'Esta es la Bajaj Bóxer C T cien completa. {x}Hoy la desarmamos entera, de afuera hacia adentro, hasta dejar el motor en piezas. {y}Antes de empezar: moto fría, gasolina cerrada y una bandeja marcada para cada grupo de tornillos.' },
    { id: 's01', ks: [66, 65, 64, 63], text: '{a}Primero salen los espejos y las calcomanías. {b}Luego la parrilla, el sillín y las tapas laterales. {c}Cierra el grifo, suelta la manguera y levanta el tanque. {d}Al final, los guardabarros.' },
    { id: 's02', ks: [62, 61, 60, 59], text: 'La parte eléctrica. {a}Atrás, el stop, las direccionales y el porta placa. {b}Al frente, la farola, el velocímetro y el pito. {c}Desconecta la bobina, el C D I y el regulador, {d}y por último los comandos del manubrio. Marca cada conector antes de soltarlo.' },
    { id: 's03', ks: [58, 57, 56, 55, 54], text: '{a}Salen los cables {b}y el manubrio. {c}El escape: primero las tuercas de la culata y luego el soporte de atrás. {d}La caja del filtro de aire {e}y el carburador, que se guarda tapado para que no le entre mugre.' },
    { id: 's04', ks: [53, 52, 51, 50], text: '{a}Suelta la varilla del freno trasero. {b}Abre la unión de la cadena y retírala. {c}Sale la rueda trasera, con su campana y su sprocket, {d}y luego la delantera, con el cable del velocímetro desconectado.' },
    { id: 's05', ks: [49], text: '{a}El motor sale del chasis entre dos personas. Primero se quitan los tornillos de arriba y luego los de adelante, sosteniéndolo desde abajo.' },
    { id: 's06', ks: [48, 47, 46, 45, 44, 43, 42], text: '{a}Del chasis salen los gatos y los reposapiés, {b}los amortiguadores {c}y el brazo oscilante. {d}Adelante, los telescópicos, {e}la espiga {f}y las cunas de dirección. {g}El chasis queda limpio.' },
    { id: 's07', ks: [40, 39, 38, 37, 35, 34], text: 'Ahora el motor, en el banco. {a}La cubierta de la cadena, {b}la bujía {c}y el múltiple de admisión. {d}La tapa de culata. {e}Afloja el tensor de la cadenilla {f}y suelta el piñón del eje de levas. Amarra la cadenilla con un alambre para que no caiga.' },
    { id: 's08', ks: [33, 32, 31, 30], text: '{a}Los tornillos de culata se aflojan en cruz y de a poco. {b}Salen los balancines y el eje de levas, {c}y la culata sube derecha. {d}En el banco se le sacan las válvulas, con su resorte y sus cuñas.' },
    { id: 's09', ks: [29, 28, 27], text: '{a}El cilindro sube derecho, sin girarlo. Tapa la boca del cárter con un trapo. {b}Sale la junta con los pines guía, {c}y el pistón, retirando un seguro y empujando el pasador.' },
    { id: 's10', ks: [26, 25, 24, 23, 22], text: 'Lado izquierdo. {a}El pedal de cambios {b}y la cubierta del volante. {c}El piñón de salida. {d}El volante se saca con extractor, nunca a golpes. {e}Y el plato de bobinas.' },
    { id: 's11', ks: [21, 20, 19, 18, 17, 16, 15, 14, 13, 12], text: 'Lado derecho. {a}El conducto de aceite {b}y el pedal crank. {c}La cubierta del clutch. {d}La leva del clutch y la estrella del selector. {e}Los seis tornillos de los resortes se aflojan en cruz. {f}Salen los discos, {g}la corona, {h}el filtro centrífugo, que se limpia por dentro, {i}los piñones del cigüeñal {j}y la bomba de aceite.' },
    { id: 's12', ks: [11, 10, 9], text: '{a}Drena el aceite si no lo hiciste antes. {b}Saca todos los tornillos de las carcasas: si queda uno, no abre. {c}La carcasa derecha se separa con golpes suaves de mazo de goma, nunca metiendo un destornillador entre las caras.' },
    { id: 's13', ks: [8, 7, 6, 5, 4, 3, 2, 1, 0], text: 'Con el motor abierto salen {a}el eje crank, {b}el eje de cambios, {c}el tambor con sus horquillas {d}y los dos ejes de la caja, juntos. {e}Luego el cigüeñal con su biela {f}y la cadenilla. {g}Por último los retenes, {h}la balinera {i}y la carcasa izquierda queda vacía. Ármala tú mismo en 3D: el enlace está en la descripción.' }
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
