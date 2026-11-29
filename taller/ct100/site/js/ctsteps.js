/* ctsteps.js: sistemas del motor Boxer CT100 y guía de armado */
(function () {
  'use strict';
  const M = window.M3D;
  M.SYS = [
    ['tapa', 'Tapa de culata'], ['culata', 'Culata y válvulas'], ['dist', 'Distribución'], ['cil', 'Cilindro y pistón'],
    ['cig', 'Cigüeñal'], ['carc', 'Carcasas'], ['caja', 'Caja de 4 cambios'], ['sel', 'Selector de cambios'],
    ['clu', 'Clutch'], ['lub', 'Lubricación'], ['cubd', 'Cubiertas'], ['enc', 'Volante y encendido'], ['crank', 'Pedal crank'],
    ['chasis', 'Chasis y gatos'], ['susd', 'Suspensión delantera'], ['sust', 'Suspensión trasera'], ['ruedas', 'Ruedas'], ['frenos', 'Frenos'], ['trans', 'Cadena y sprocket'],
    ['adm', 'Carburador y filtro'], ['esc', 'Escape'], ['mandos', 'Manubrio y cables'], ['elec', 'Parte eléctrica'], ['carro', 'Carrocería']
  ];
  M.XRAY = ['carc_izq', 'carc_der', 'cub_clutch', 'cub_volante', 'cub_cadena', 'cilindro', 'culata', 'tapa_culata', 'junta_cub_clutch', 'volante', 'tanque', 'tapas_laterales', 'sillin', 'cubierta_stop', 'guardacadena', 'filtro_aire'];
  M.STAGES = ['Carcasa izquierda', 'Cierre de carcasas', 'Lado derecho', 'Lado izquierdo', 'Pistón y cilindro', 'Culata', 'Tiempo y cierre',
    'Chasis y suspensión', 'Motor al chasis', 'Ruedas y frenos', 'Admisión y escape', 'Mandos y cables', 'Parte eléctrica', 'Carrocería'];

  M.STEPS = [
    { e: 0, v: 'derArriba', t: 'Carcasa izquierda al banco', d: 'Limpia y soplada, acostada sobre su cara exterior. Todo lo de adentro se monta sobre ella.', ids: ['carc_izq'] },
    { e: 0, v: 'derArriba', t: 'Balinera, retenes y switch de neutro', d: 'Balinera 6203 del eje primario a presión y derecha. Retenes nuevos del eje de salida (22-32-5,5) y del eje de cambios (13-22-5,5) con el labio aceitado. Switch de neutro con su junta.', ids: ['rod_6203_izq', 'reten_eje_salida', 'reten_eje_cambios', 'switch_neutro', 'guia_cable_clutch', 'manguera_resp'] },
    { e: 0, v: 'derArriba', t: 'Cigüeñal con su biela', d: 'Con sus dos rodamientos. Entra derecho, con la biela hacia la boca del cilindro. Aceite en rodamientos y en la cabeza de la biela.', ids: ['ciguenal', 'biela', 'rod_ciguenal', 'cuna_cig', 'pin_cadenilla_cig', 'aran_cig'] },
    { e: 0, v: 'derArriba', t: 'Cadenilla en el cigüeñal', d: 'Pásala alrededor del piñón del cigüeñal antes de cerrar y amárrala arriba con un alambre para que no caiga.', ids: ['cadenilla'] },
    { e: 0, v: 'derArriba', t: 'Eje de salida armado', d: 'Se arma en el banco: piñones de 4.ª (27 dientes), 3.ª (32), 1.ª (36) con su buje y el anillo retén. Todo aceitado.', ids: ['eje_salida', 'pin4_es', 'pin3_es', 'pin1_es', 'buje_eje_salida', 'anillo_eje_salida'] },
    { e: 0, v: 'derArriba', t: 'Eje primario armado', d: 'Piñones de 2.ª (19 dientes) con su buje, 4.ª (28) y 3.ª (25), con sus pines. Los dos ejes entran juntos, ya engranados.', ids: ['eje_caja', 'pin2_ec', 'buje_pin_caja', 'pin4_ec', 'pin3_ec', 'pines_eje_caja', 'rodillo_eje_clutch'] },
    { e: 0, v: 'derArriba', t: 'Tambor selector y horquillas', d: 'Cada horquilla en la ranura de su piñón deslizante y su pasador en la ranura del tambor. Gira el tambor a mano: deben entrar los 4 cambios y el neutro.', ids: ['eje_selector', 'horquilla_a', 'horquilla_b', 'pasador_horq'] },
    { e: 0, v: 'derArriba', t: 'Eje cambios', d: 'Entra desde la derecha con sus resortes, buje, arandela y espaciador. La leva queda engranando la estrella del tambor.', ids: ['eje_cambios', 'buje_eje_cambios', 'resortes_eje_cambios'] },
    { e: 0, v: 'derArriba', t: 'Eje crank', d: 'Con su piñón, resorte y arandelas. El resorte se pre-carga antes de cerrar.', ids: ['eje_crank', 'arandelas_crank', 'pin_eje_primario'] },

    { e: 1, v: 'der', t: 'Pines guía y carcasa derecha', d: 'Pines guía en su sitio. Superficies limpias y sellante delgado. La carcasa derecha baja derecha, con golpes suaves de mazo de goma, nunca haciendo palanca.', ids: ['pin_guia_carc', 'rod_6203_der', 'rod_6201', 'buje_carc_der', 'carc_der'] },
    { e: 1, v: 'izq', t: 'Tornillos de carcasa', d: 'En cruz y de a poco. Gira el cigüeñal y los ejes: deben girar libres.', ids: ['torn_carc_izq', 'torn_carc_der', 'tuerca_carc'] },
    { e: 1, v: 'atrasDer', t: 'Rejilla del aceite y tornillo de drenaje', d: 'La rejilla limpia en su ranura. Tornillo de drenaje con arandela nueva.', ids: ['rejilla_aceite', 'torn_drenaje'] },

    { e: 2, v: 'der', t: 'Bomba de aceite', d: 'Con su pin y anillos nuevos. Llénala de aceite antes de montarla.', ids: ['bomba_aceite', 'torn_bomba'] },
    { e: 2, v: 'der', t: 'Piñones del cigüeñal', d: 'Primero el que mueve la bomba y luego el de 21 dientes, con su cuña y arandela.', ids: ['pin_bomba_cig', 'pin_primario', 'aran_pin_prim'] },
    { e: 2, v: 'der', t: 'Filtro centrífugo', d: 'Limpio por dentro. Cuerpo, tuerca del cigüeñal, junta, tapa con sus 3 tornillos y la unión del conducto con su resorte.', ids: ['filtro_centrifugo', 'tuerca_cig_der', 'junta_centr', 'cub_filtro_centr', 'torn_filtro_centr', 'union_aceite'] },
    { e: 2, v: 'der', t: 'Corona del clutch', d: 'Con su soporte de balinera, buje y arandelas. Sus 75 dientes engranan con los 21 del cigüeñal.', ids: ['soporte_bal_clutch', 'corona_clutch'] },
    { e: 2, v: 'der', t: 'Manzana y discos', d: 'Manzana en las estrías del eje. Discos de fricción y metálicos alternados, empezando y terminando en fricción, mojados en aceite.', ids: ['manzana_clutch', 'discos_clutch', 'discos_metal', 'tuerca_clutch'] },
    { e: 2, v: 'der', t: 'Porta resorte y resortes', d: 'Los 6 tornillos de los resortes se aprietan en cruz y de a poco para que el plato baje parejo.', ids: ['porta_resorte', 'resortes_clutch', 'torn_resorte_clutch', 'balinera_eje_clutch'] },
    { e: 2, v: 'der', t: 'Leva del clutch y estrella del selector', d: 'Leva interna en su alojamiento. Estrella del selector con sus pines, tornillo y arandelas, y la leva platina del eje de cambios.', ids: ['leva_clutch', 'estrella_sel', 'torn_estrella', 'leva_eje_cambios'] },
    { e: 2, v: 'der', t: 'Cubierta del clutch', d: 'Junta nueva y pines guía. Retenes nuevos del eje crank y de la leva. Los 10 tornillos en cruz.', ids: ['pin_guia_cub_clutch', 'junta_cub_clutch', 'retenes_cub_clutch', 'cub_clutch', 'torn_cub_clutch', 'visor_aceite', 'tapa_filtro_aceite', 'guia_cable_cub'] },
    { e: 2, v: 'atrasDer', t: 'Pedal crank', d: 'Guía y platina del resorte, wasa, y el pedal con su caucho y tornillo. Debe volver solo arriba.', ids: ['guia_resorte_crank', 'wasa_crank', 'pedal_crank'] },
    { e: 2, v: 'der', t: 'Conducto de aceite', d: 'Con arandelas de cobre nuevas a cada lado de los pernos.', ids: ['conducto_aceite'] },

    { e: 3, v: 'izq', t: 'Plato de bobinas', d: 'Con su junta, retén y balinera. Los cables salen por su pasacables sin quedar prensados.', ids: ['junta_plato', 'plato_bobinas', 'bobina_pickup'] },
    { e: 3, v: 'izq', t: 'Volante', d: 'Cono del cigüeñal y del volante limpios y secos, cuña en su ranura. Tuerca con arandela, trabando el volante.', ids: ['volante', 'tuerca_cig_izq'] },
    { e: 3, v: 'izq', t: 'Piñón de salida', d: 'Piñón de 14 dientes en el eje de salida, con su platina y sus 2 tornillos.', ids: ['pin_salida', 'platina_pin_salida'] },
    { e: 3, v: 'izq', t: 'Cubierta del volante', d: 'Pines guía, junta nueva y sus tornillos en cruz. Luego el tapón del aceite.', ids: ['pin_guia_cub_vol', 'cub_volante', 'torn_cub_volante', 'tapon_aceite'] },
    { e: 3, v: 'izq', t: 'Pedal de cambios', d: 'En las estrías del eje, a la altura cómoda para el pie, con su tornillo.', ids: ['pedal_cambios', 'torn_eje_cambios'] },

    { e: 4, v: 'frenteIzq', t: 'Pistón', d: 'Anillos con las puntas desfasadas. La flecha de la cabeza hacia el escape. Pasador aceitado y seguros nuevos, con la abertura lejos de la ranura.', ids: ['piston', 'anillos', 'pasador_piston'] },
    { e: 4, v: 'frenteIzq', t: 'Junta y pines del cilindro', d: 'Junta nueva y los 2 pines guía.', ids: ['pin_guia_cil', 'junta_cil'] },
    { e: 4, v: 'frenteIzq', t: 'Cilindro', d: 'Camisa aceitada. Baja comprimiendo cada anillo con los dedos, sin girarlo, y sube la cadenilla por el túnel.', ids: ['cilindro', 'antivib_cil', 'guias_cadenilla'] },

    { e: 5, v: 'frenteIzq', t: 'Culata armada', d: 'En el banco: guías, retenes nuevos, válvulas aceitadas, asientos, resortes, arandelas y cuñas bien asentadas.', ids: ['guia_valvulas', 'retenes_valv', 'valvulas', 'resortes_valv', 'aran_resorte_valv', 'cunas_valv', 'gorros_valv'] },
    { e: 5, v: 'frenteIzq', t: 'Junta y culata', d: 'Junta nueva. La culata baja derecha por los espárragos, con la cadenilla pasando por su túnel.', ids: ['junta_culata', 'culata', 'antivib_culata'] },
    { e: 5, v: 'arribaIzq', t: 'Eje de levas y balancines', d: 'Eje de levas aceitado con su buje y la platina que lo retiene. Balancines en sus pasadores, con los tornillos de calibración aflojados.', ids: ['eje_levas', 'buje_levas', 'platina_culata', 'balancines', 'pasador_bal', 'torn_calib'] },
    { e: 5, v: 'arribaIzq', t: 'Tornillos de culata', d: 'Rosca y asiento aceitados. En cruz y en dos pasadas, al torque del manual de servicio.', ids: ['arandela_culata', 'esparrago_cil'] },

    { e: 6, v: 'izq', xr: true, th: 0, t: 'Poner en tiempo', d: 'Gira el cigüeñal hasta que la «T» del volante quede en su marca. Monta el piñón de 28 dientes en la cadenilla con su marca alineada con la de la culata y atorníllalo al eje de levas.', ids: ['pin_levas', 'torn_pin_levas'] },
    { e: 6, v: 'atrasIzq', t: 'Tensor de la cadenilla', d: 'Entra recogido y se libera al final. Da dos vueltas completas a mano y revisa otra vez las marcas.', ids: ['tensor', 'pin_guia_carc_dist'] },
    { e: 6, v: 'arribaIzq', t: 'Calibrar válvulas', d: 'En frío y en punto muerto superior de compresión, con las dos válvulas cerradas. Holguras según el manual de servicio de la Boxer 100.', ids: [] },
    { e: 6, v: 'frenteIzq', t: 'Tapa de culata y tapas de válvulas', d: 'Kit de anillos nuevo. Tapa de culata con sus 2 tornillos y arandelas, y las 2 tapas redondas de las válvulas.', ids: ['tapa_culata', 'torn_tapa_culata', 'aran_culata_19', 'tapas_valv'] },
    { e: 6, v: 'atrasDer', t: 'Múltiple de admisión', d: 'Junta y O-ring nuevos. Si entra aire por aquí, el ralentí no se deja cuadrar.', ids: ['multiple'] },
    { e: 6, v: 'frenteIzq', t: 'Bujía', d: 'Bujía Champion P-RZ9HC a mano hasta asentar. La bobina de alta, el C.D.I. y el regulador se montan con el chasis.', ids: ['bujia'] },
    { e: 6, v: 'izq', t: 'Cubierta de la cadena', d: 'Se pone con el motor ya en el chasis y la cadena montada sobre el piñón de salida.', ids: ['cub_cadena'] },
    { e: 6, v: 'iso', t: 'Aceite y primer arranque', d: 'Echa el aceite por el tapón hasta la marca del visor. Gira el motor varias vueltas con el pedal antes de encenderlo, y luego revisa fugas y ralentí.', ids: [] },

    { e: 7, v: 'iso', t: 'Chasis al banco', d: 'Limpio, sobre un banco o caballete firme. Revisa que no tenga golpes ni fisuras en las soldaduras.', ids: ['chasis'] },
    { e: 7, v: 'frenteIzq', t: 'Cunas de dirección', d: 'Cunas a presión en el tubo de dirección y canastillas engrasadas.', ids: ['cunas_direccion'] },
    { e: 7, v: 'frenteIzq', t: 'Espiga y tijeras', d: 'La espiga sube por el tubo de dirección; arriba la cabeza espiga y la tuerca. Debe girar suave, sin juego ni puntos duros.', ids: ['espiga', 'tuerca_espiga'] },
    { e: 7, v: 'frenteIzq', t: 'Suspensión delantera', d: 'Cada telescópico armado en el banco: tubo, resorte, camisa, retenedor y guardapolvo, con su aceite. Entran por las tijeras a la misma altura.', ids: ['tubos_telescopicos', 'resortes_susp', 'camisas_telescopico', 'retenes_telesc', 'tapones_telesc'] },
    { e: 7, v: 'atrasDer', t: 'Brazo oscilante', d: 'Con sus bujes y caucho. El pasador entra engrasado y se aprieta con el brazo libre de subir y bajar.', ids: ['brazo_oscilante', 'pasador_brazo'] },
    { e: 7, v: 'atrasDer', t: 'Amortiguadores', d: 'Los dos en la misma posición de ajuste, con sus bujes, arandelas y tuercas de 12 mm.', ids: ['amortiguadores', 'resortes_amort', 'tuercas_amort'] },
    { e: 7, v: 'iso', t: 'Reposapiés y gatos', d: 'Gato central con sus resortes, gato lateral y reposapiés. Con el gato central la moto queda parada para seguir.', ids: ['gato_central', 'gato_lateral', 'reposapie', 'reposapie_pasajero'] },
    { e: 8, v: 'der', t: 'Motor al chasis', d: 'Entre dos personas. Primero los soportes delanteros, luego los superiores, con todos los tornillos puestos antes de apretar.', ids: ['soportes_motor', 'torn_soportes'] },
    { e: 9, v: 'frenteIzq', t: 'Campana y rueda delantera', d: 'Balineras y retenes en la campana, porta bandas con sus bandas y el piñón del velocímetro. El eje entra con la rueda centrada en la suspensión.', ids: ['campana_del', 'porta_bandas_del', 'pin_velocimetro', 'rin_del', 'radios', 'llanta_del', 'eje_rueda_del'] },
    { e: 9, v: 'atrasIzq', t: 'Campana y rueda trasera', d: 'Cauchos de la campana, porta sprocket con su balinera y el sprocket de 47 dientes. Plato porta bandas con bandas y levas.', ids: ['campana_tras', 'porta_sprocket', 'sprocket', 'porta_bandas_tras', 'rin_tras', 'llanta_tras', 'eje_rueda_tras'] },
    { e: 9, v: 'atrasIzq', t: 'Cadena', d: 'Cadena 428 de 114 eslabones con la unión: el clip abierto mira hacia atrás. Tensores parejos a los dos lados.', ids: ['cadena', 'tensores_cadena', 'guardacadena'] },
    { e: 9, v: 'der', t: 'Freno trasero', d: 'Pedal con su resorte, varilla y tuerca de ajuste, y la varilla de torque. El pedal debe tener juego antes de frenar.', ids: ['pedal_freno', 'varilla_freno', 'varilla_torque'] },
    { e: 10, v: 'atrasDer', t: 'Carburador', d: 'Insulador y anillo nuevos en el múltiple. Carburador derecho, con la flota y la aguja revisadas.', ids: ['carburador', 'kit_carburador', 'tapa_carburador', 'tps', 'iman_gato'] },
    { e: 10, v: 'atrasDer', t: 'Filtro de aire', d: 'Caja con su junta y conducto al carburador. Elemento limpio y seco.', ids: ['filtro_aire', 'elemento_filtro', 'herrajes_filtro'] },
    { e: 10, v: 'der', t: 'Escape', d: 'Junta nueva en la culata. Tuercas a mano primero, luego el soporte trasero, y al final se aprietan las de la culata.', ids: ['silenciador', 'tuercas_escape', 'cubierta_escape'] },
    { e: 11, v: 'frente', t: 'Manubrio', d: 'Con sus antivibrantes y abrazaderas. Manillares, carretel del acelerador y levas.', ids: ['manubrio', 'antivib_manubrio', 'manillar_izq', 'carretel'] },
    { e: 11, v: 'frente', t: 'Cables', d: 'Recorridos sin dobleces fuertes. Al girar el manubrio de lado a lado, el acelerador no debe subir el ralentí.', ids: ['cables'] },
    { e: 12, v: 'frente', t: 'Comandos y swiches', d: 'Comandos izquierdo y derecho, swiche del stop delantero y swiche de encendido.', ids: ['comandos', 'swiche_stop_del', 'swiche_encendido'] },
    { e: 12, v: 'atrasDer', t: 'Encendido', d: 'Bobina de alta con su capuchón en la bujía, C.D.I. y regulador.', ids: ['bobina_alta', 'cdi', 'regulador', 'electricos'] },
    { e: 12, v: 'frente', t: 'Farola, velocímetro y pito', d: 'Farola con su bombillo de 35/35 W y carenaje, velocímetro con sus bombillos y el pito.', ids: ['farola', 'carenaje', 'velocimetro', 'pito'] },
    { e: 12, v: 'atras', t: 'Stop, direccionales y porta placa', d: 'Stop de 10/5 W y direccionales de 10 W. Prueba todas las luces antes de cerrar.', ids: ['stop', 'direccionales', 'porta_placa'] },
    { e: 13, v: 'iso', t: 'Guardabarros', d: 'Delantero con su soporte y abrazadera; trasero con guardapolvo y antivibrante.', ids: ['guardabarro_del', 'guardabarro_tras', 'cubierta_stop'] },
    { e: 13, v: 'iso', t: 'Tanque', d: 'Sobre sus antivibrantes. Grifo con empaque nuevo y manguera al carburador; medidor de gasolina conectado.', ids: ['antivib_tanque', 'tanque', 'tapa_tanque', 'grifo', 'medidor_gasolina'] },
    { e: 13, v: 'iso', t: 'Tapas, sillín y parrilla', d: 'Tapas laterales, estuche de herramientas, sillín y parrilla trasera.', ids: ['tapas_laterales', 'estuche', 'sillin', 'parrilla'] },
    { e: 13, v: 'iso', t: 'Espejos y calcomanías', d: 'Espejos ajustados desde la posición de manejo. Al final, las calcomanías.', ids: ['espejos', 'calcomanias'] },
  ];
})();
