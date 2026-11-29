/* Guion del video. Las marcas {x} señalan el instante en que arranca una acción en pantalla; no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Este es el motor de la Victory Nitro 151 R: un monocilíndrico de cuatro tiempos, con eje de levas en la culata, caja de cinco cambios y arranque eléctrico. {x}Así trabaja por dentro. {y}En este video lo vamos a desarmar por completo y después lo vamos a armar de nuevo, paso a paso y con sus aprietes.' },

    { id: 's01', text: 'Antes de soltar el primer tornillo, drena el aceite y lava el motor por fuera. {a}Quita los dos tapones de la cubierta de la volante {b}y gira el cigüeñal hasta el punto muerto superior de compresión, con la T de la volante en su marca. {c}Y ten a la mano bandejas marcadas: cada tornillo vuelve al sitio de donde salió.' },
    { id: 's02', text: 'Empezamos por arriba. {a}Sale la bujía, {b}el múltiple de admisión {c}y la tapa de la culata. {d}Después se retira el tensor de la cadenilla {e}y se suelta el piñón del eje de levas. Amarra la cadenilla con un alambre, para que no se caiga dentro del motor.' },
    { id: 's03', text: 'Ahora la culata. {a}Primero salen los dos tornillos largos del lado de la cadenilla. {b}Después las cuatro tuercas, que se aflojan en cruz y de a poco, para no torcer la culata. {c}Sale el soporte de balancines, {d}el eje de levas {e}y, por último, la culata con sus válvulas.' },
    { id: 's04', text: '{a}El cilindro sube derecho, sin girarlo. Apenas salga, tapa la boca del cárter con un trapo limpio: si se suelta un seguro del pasador, no cae adentro. {b}Retira un seguro, empuja el pasador {c}y libera el pistón.' },
    { id: 's05', text: 'Pasamos al lado izquierdo. {a}Salen la cubierta de la cadena y el piñón de salida. {b}Luego la cubierta de la volante, que trae por dentro el plato de bobinas, {c}y el motor de arranque. {d}La volante va montada en un cono: se saca con su extractor, nunca a golpes. {e}Detrás quedan los piñones de arranque {f}y la cadenilla con su guía.' },
    { id: 's06', text: 'En el lado derecho, {a}retiramos la cubierta del clutch. {b}Se aflojan en cruz los cuatro tornillos de los resortes. {c}Con la tuerca central afuera, salen los discos, la corona interna y la corona. {d}El filtro centrífugo se suelta por su tuerca ranurada, con la copa torre, y con él sale el piñón primario. {e}Siguen los piñones del balanceador, {f}la bomba de aceite {g}y el mecanismo de cambios: eje, leva y estrella.' },
    { id: 's07', text: 'Solo falta abrir el cárter. {a}Retira el sensor de cambios y los demás accesorios, {b}y saca todos los tornillos de las carcasas: si queda uno solo, no abre. {c}La carcasa derecha se separa con golpes suaves de un mazo de goma, sin meter destornilladores entre las caras.' },
    { id: 's08', text: 'Con el motor abierto salen {a}las horquillas y sus ejes, {b}el tambor selector, {c}los dos ejes de la caja, que salen juntos, {d}el eje balanceador {e}y el cigüeñal. {f}Ya está todo en el banco. Antes de armar, limpia cada pieza, mide lo que tiene desgaste y cambia por nuevos los empaques, los retenes y los seguros.' },

    { id: 's09', text: '{a}El armado empieza por la carcasa izquierda, {b}con sus rodamientos y un retén nuevo. {c}Entra el cigüeñal, bien aceitado, {d}y el eje balanceador. {e}Los dos ejes de la caja se arman aparte y entran juntos, ya engranados. {f}Luego el tambor selector {g}y las horquillas con sus ejes. Gira el tambor a mano: deben entrar las cinco marchas.' },
    { id: 's10', text: 'Para cerrar, las caras deben estar limpias y los dos pines guía en su sitio. {a}La carcasa derecha, con sus rodamientos, entra derecha y sin forzarla. {b}Los tornillos se aprietan en cruz y en dos pasadas, a 10 newton metro. {c}Antes de seguir, comprueba que todo gira libre y que entran los cambios. Después van el tapón de drenaje, a 20 newton metro, y el sensor de cambios.' },
    { id: 's11', text: 'En el lado derecho va primero el mecanismo de cambios: {a}la estrella, {b}la leva de tope con su resorte {c}y el eje de cambios. {d}Luego la bomba de aceite, cebada, con su cedazo limpio. {e}Los piñones del balanceador se montan marca con marca: con un solo diente corrido, el motor vibra. {f}Después, el piñón primario y el filtro centrífugo. Su tuerca ranurada se aprieta a 50 newton metro. {g}Y encima, la tapa del filtro.' },
    { id: 's12', text: 'Ahora el clutch. {a}Entra la corona, engranando con el piñón primario, {b}y la corona interna con los discos mojados en aceite: cinco de fricción y cuatro separadores, alternados. {c}La tuerca central va a 50 newton metro. {d}Los cuatro tornillos de los resortes se aprietan en cruz, a 10. {e}Rodamiento, empujador {f}y la cubierta del clutch, con empaque nuevo.' },
    { id: 's13', text: 'En el lado izquierdo se monta {a}la cadenilla con su guía {b}y los piñones de arranque. {c}La volante entra con el cono limpio y seco, y su cuña en la ranura. La tuerca, a 50 newton metro. {d}Siguen el motor de arranque, {e}la cubierta con el plato de bobinas {f}y el piñón de salida.' },
    { id: 's14', text: '{a}El pistón tiene una sola posición: respeta la marca de su cabeza, y deja las puntas de los anillos desfasadas. {b}Pasador aceitado y seguros nuevos, bien asentados en su ranura. {c}Con el empaque nuevo y los pines guía puestos, {d}el cilindro baja comprimiendo cada anillo con los dedos, mientras la cadenilla sube por su túnel.' },
    { id: 's15', text: '{a}La culata se arma aparte, con sus válvulas, resortes y retenes nuevos, y baja sobre un empaque nuevo. {b}Entran el eje de levas {c}y el soporte de balancines. {d}Las cuatro tuercas se aprietan en cruz y en dos pasadas, hasta 40 newton metro. {e}Al final, los dos tornillos largos, a 10.' },
    { id: 's16', text: '{a}Llega el paso más delicado: poner el motor en tiempo. {b}Gira el cigüeñal en sentido antihorario, hasta que la T de la volante quede en su marca. {c}Monta el piñón del eje de levas en la cadenilla, con sus dos rayas alineadas, y aprieta sus tornillos a 10 newton metro. {d}Instala el tensor, {e}da dos vueltas completas a mano y revisa otra vez las marcas.' },
    { id: 's17', text: '{a}Con el motor frío y en punto muerto superior de compresión, se calibran las válvulas: admisión, entre 5 y 8 centésimas de milímetro; escape, entre 8 y 12. {b}Cerramos con la tapa de la culata, {c}el múltiple de admisión {d}y la bujía, a 15 newton metro. {e}Por último, los tapones de la cubierta de la volante {f}y la cubierta de la cadena.' },
    { id: 's18', text: '{a}Llena con aceite veinte doble u cincuenta: un litro y doscientos mililitros, por venir de un desarme. Antes del primer arranque, dale varias vueltas al motor para que suba el aceite. {b}Después, enciéndelo y revisa fugas, ralentí y nivel. {c}Un último consejo: confirma siempre los aprietes con el manual de servicio de tu moto. Si este video te sirvió, compártelo.' }
  ];
  /* texto que se manda a la voz y posición de cada marca (fracción de caracteres hablados) */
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
