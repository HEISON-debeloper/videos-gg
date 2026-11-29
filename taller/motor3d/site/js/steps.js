/* steps.js: sistemas del motor y guía de armado paso a paso */
(function () {
  'use strict';
  const M = window.M3D;

  M.SYS = [
    ['tapa', 'Tapa de culata'], ['culata', 'Culata y válvulas'], ['dist', 'Distribución'], ['cil', 'Cilindro y pistón'],
    ['cig', 'Cigüeñal y balanceador'], ['carc', 'Carcasas'], ['caja', 'Caja de cambios'], ['sel', 'Selector de cambios'],
    ['clu', 'Clutch'], ['lub', 'Lubricación'], ['cubd', 'Cubierta del clutch'], ['enc', 'Volante y encendido'], ['arr', 'Arranque eléctrico']
  ];
  /* carcasas y tapas que se vuelven transparentes con rayos X */
  M.XRAY = ['carc_izq', 'carc_der', 'cub_clutch', 'cub_volante', 'cub_cadena', 'cilindro', 'culata', 'tapa_culata', 'emp_cub_clutch', 'emp_cub_vol'];

  M.STAGES = ['Carcasa izquierda', 'Cierre de carcasas', 'Lado derecho', 'Lado izquierdo', 'Pistón y cilindro', 'Culata', 'Tiempo y cierre'];

  /* e: etapa, v: vista, t: título, d: qué hacer, tq: apriete, ids: piezas que entran en este paso */
  M.STEPS = [
    { e: 0, v: 'derArriba', t: 'Carcasa izquierda al banco', d: 'Acuéstala sobre su cara exterior, limpia y soplada. Todo lo de adentro se monta sobre ella.', ids: ['carc_izq'] },
    { e: 0, v: 'derArriba', t: 'Rodamientos y retén de la carcasa izquierda', d: 'Rodamientos 6201 (eje clutch) y 6204 (eje de salida) en sus alojamientos, con su platina tope. Retén del eje de salida nuevo, labio aceitado.', tq: 'Tornillo 6x18 de la platina: 10 N·m', ids: ['rod_6201', 'rod_6204', 'platina_tope_izq', 'torn_618_carc', 'reten_es'] },
    { e: 0, v: 'derArriba', t: 'Cigüeñal', d: 'Entra derecho en su rodamiento, con la biela hacia la boca del cilindro. Aceite en rodamiento y muñón de biela.', ids: ['ciguenal'] },
    { e: 0, v: 'derArriba', t: 'Eje balanceador', d: 'Con sus dos rodamientos. Su contrapeso gira entre los brazos del cigüeñal; la sincronización se hace luego con las marcas de los piñones.', ids: ['eje_bal', 'rod_bal'] },
    { e: 0, v: 'derArriba', t: 'Eje de salida con sus piñones', d: 'Se arma en el banco: bujes, piñones de 2.ª, 5.ª, 3.ª, 4.ª y 1.ª, con sus arandelas y el pin de seguridad. Todo aceitado.', ids: ['eje_salida', 'buje_es', 'pin2_es', 'pin5_es', 'pin3_es', 'pin4_es', 'buje1_es', 'pin1_es', 'pin_seg_es', 'aran_es_a', 'aran_es_b', 'aran_es_c'] },
    { e: 0, v: 'derArriba', t: 'Eje clutch con sus piñones', d: 'También armado en el banco. Los dos ejes entran a la carcasa juntos, ya engranados entre sí.', ids: ['eje_clutch', 'pin5_ec', 'buje5_ec', 'pin3_ec', 'buje4_ec', 'pin4_ec', 'pin2_ec', 'pin_seg_ec', 'aran_ec_a', 'aran_ec_b'] },
    { e: 0, v: 'derArriba', t: 'Eje selector (tambor)', d: 'En su alojamiento, con el buje y el resorte de contacto del sensor de cambios en la punta izquierda.', ids: ['eje_selector', 'buje_carc', 'resorte_carc'] },
    { e: 0, v: 'derArriba', t: 'Horquillas y sus ejes', d: 'Cada horquilla en la ranura de su piñón deslizante y su pin en la ranura del tambor. Luego pasan los dos ejes. Gira el tambor a mano: deben entrar las 5 marchas.', ids: ['horq_a', 'horq_b', 'eje_horq_a', 'eje_horq_b'] },

    { e: 1, v: 'derArriba', t: 'Rodamientos de la carcasa derecha', d: 'Rodamiento 809020 del cigüeñal y los dos 6203 de la caja, asentados a fondo en la carcasa derecha.', ids: ['rod_cig', 'rod_6203_ec', 'rod_6203_es'] },
    { e: 1, v: 'der', t: 'Cerrar las carcasas', d: 'Superficies limpias, los 2 pines guía puestos. La carcasa derecha baja derecha, sin forzar: si no asienta, algo quedó mal adentro.', ids: ['pin_guia_carc', 'carc_der', 'esparragos'] },
    { e: 1, v: 'izq', t: 'Tornillos de las carcasas', d: 'Entran por el lado izquierdo, cada largo en su sitio (6x40, 6x45 y 6x70). En cruz y en dos pasadas.', tq: '10 N·m', ids: ['torn_carc_40', 'torn_carc_70a', 'torn_carc_70b', 'torn_carc_45'] },
    { e: 1, v: 'der', t: 'Prueba y accesorios del cárter', d: 'Antes de seguir: cigüeñal y ejes giran libres y entran las marchas. Luego platinas tope, tapón de drenaje con arandela nueva, sensor de cambios con su retén y manguera de respiración.', tq: 'Tapón de drenaje: 20 N·m · tornillos M6: 10 N·m', ids: ['platina_tope_der', 'torn_616_carc', 'aran_drenaje', 'tapon_drenaje', 'reten_sensor', 'sensor_cambios', 'torn_625_carc', 'manguera_resp'] },

    { e: 2, v: 'der', t: 'Estrella selectora', d: 'Sus 2 pines la ubican en una sola posición sobre el tambor.', tq: 'Tornillo 6x20: 10 N·m', ids: ['pin_selector', 'estrella', 'torn_620_estrella'] },
    { e: 2, v: 'der', t: 'Leva de tope y su resorte', d: 'El rodillo debe caer en los valles de la estrella y volver solo al soltarlo.', tq: 'Tornillo M6: 10 N·m', ids: ['res_leva', 'leva_cambios', 'aran_leva', 'torn_leva'] },
    { e: 2, v: 'der', t: 'Eje de cambios', d: 'Pasa de derecha a izquierda. Las dos patas del resorte quedan abrazando el tornillo de ajuste. Prueba otra vez las 5 marchas.', ids: ['torn_ajuste', 'eje_cambios'] },
    { e: 2, v: 'der', t: 'Bomba de aceite y cedazo', d: 'Bomba cebada con aceite, con sus 2 pines guía y su piñón. El cedazo, limpio, en su ranura.', tq: 'Tornillos 6x35: 10 N·m', ids: ['pin_guia_bomba', 'bomba_aceite', 'pin_bomba', 'torn_635_bomba', 'filtro_aceite'] },
    { e: 2, v: 'der', t: 'Piñones del balanceador: marca con marca', d: 'Cuñas en sus ranuras. El punto del piñón del cigüeñal queda enfrentado al punto del piñón del balanceador. Si quedan corridos un diente, el motor vibra.', tq: 'Tuerca del balanceador: sin dato confirmado, consultar con Auteco', th: 0, ids: ['cunas', 'buje_bal', 'pin_bal_cig', 'pin_bal_eje', 'aran_bal', 'tuerca_bal'] },
    { e: 2, v: 'der', t: 'Piñón primario y filtro centrífugo', d: 'Piñón primario, cuerpo del filtro, arandela y la tuerca ranurada, que se aprieta con copa torre.', tq: 'Tuerca ranurada M14x1: 50 N·m', ids: ['pin_primario', 'filtro_cent', 'aran_fc', 'tuerca_fc'] },
    { e: 2, v: 'der', t: 'Tapa del filtro centrífugo', d: 'Filtro limpio por dentro, empaque nuevo y sus 3 tornillos M5.', tq: 'Tornillos M5: apriete suave (≈5 N·m)', ids: ['emp_fc', 'tapa_fc', 'torn_fc'] },
    { e: 2, v: 'der', t: 'Corona del clutch', d: 'Primero el buje, luego la corona engranando con el piñón primario, y su arandela.', ids: ['buje_corona', 'corona', 'aran_corona'] },
    { e: 2, v: 'der', t: 'Corona interna y discos', d: 'Discos mojados en aceite de motor. Se alternan: fricción, separador, fricción… empieza y termina con disco de fricción (5 de fricción, 4 separadores).', ids: ['corona_int', 'discos_clutch', 'discos_sep'] },
    { e: 2, v: 'der', t: 'Tuerca del clutch', d: 'Arandela y tuerca. Se aprieta trabando el clutch con su sujetador.', tq: '50 N·m', ids: ['aran_clutch', 'tuerca_clutch'] },
    { e: 2, v: 'der', t: 'Porta resortes, resortes y tornillos', d: 'Los 4 tornillos se aprietan de a poco y en cruz, para que el plato baje parejo.', tq: '10 N·m, en cruz', ids: ['porta_resortes', 'resortes_clutch', 'torn_resortes'] },
    { e: 2, v: 'der', t: 'Rodamiento 6003 y empujador', d: 'El rodamiento va en el centro del porta resortes y el empujador dentro del rodamiento.', ids: ['rod_6003', 'empujador'] },
    { e: 2, v: 'der', t: 'Cubierta del clutch', d: 'Lleva armados el eje interno con su retén, resorte y pin, la guía del cable y el visor. Empaque nuevo y 2 pines guía. Al cerrar, el eje interno debe quedar frente al empujador.', ids: ['pin_guia_cc', 'emp_cub_clutch', 'cub_clutch', 'reten_eje_int', 'eje_int', 'res_eje_int', 'pin_pasador_cc', 'guia_cable_clutch', 'visor_aceite'] },
    { e: 2, v: 'der', t: 'Tornillos de la cubierta del clutch', d: '3 tornillos de 6x30 y 9 de 6x40, cada uno en su sitio. En cruz. Al final, el tapón de aceite con su anillo.', tq: '10 N·m', ids: ['torn_630_cc', 'torn_640_cc', 'anillo_tapon', 'tapon_aceite'] },

    { e: 3, v: 'izq', t: 'Cadenilla y guía del lado tensor', d: 'Cadenilla abrazando el piñón del cigüeñal y colgada hacia arriba con un alambre. La guía del lado tensor pivota abajo, sujeta por su platina.', tq: 'Tornillo 6x16: 10 N·m', ids: ['cadenilla', 'guia_cad_tensor', 'platina_guia', 'torn_616_guia'] },
    { e: 3, v: 'izq', t: 'Piñones de arranque', d: 'Reductor doble sobre su eje y buje. El piñón grande entra en el cigüeñal sobre el rodamiento de agujas, aceitado.', ids: ['eje_pin_arr', 'buje_arr', 'pin_arr_red', 'rod_agujas', 'pin_arr_cig'] },
    { e: 3, v: 'izq', t: 'Volante', d: 'Cono del cigüeñal limpio y seco, cuña en su ranura. Al entrar, gira un poco el piñón de arranque para que enganche el embrague de una vía.', tq: 'Tuerca M14x1,25: 50 N·m', ids: ['volante', 'aran_vol', 'tuerca_vol'] },
    { e: 3, v: 'frenteIzq', t: 'Motor de arranque', d: 'Anillo nuevo aceitado. Entra hasta que su piñón engrane con el reductor.', tq: 'Tornillos 6x22: 10 N·m', ids: ['anillo_arr', 'motor_arr', 'torn_622_arr', 'cable_arr'] },
    { e: 3, v: 'izq', t: 'Cubierta de la volante con el plato de bobinas', d: 'El plato va atornillado por dentro de la cubierta, con el cable por su guía. Empaque nuevo y 2 pines guía.', ids: ['pin_guia_cv', 'emp_cub_vol', 'cub_volante', 'plato_bobinas', 'torn_525_plato', 'guia_cable_plato', 'torn_616_cc'] },
    { e: 3, v: 'izq', t: 'Tornillos de la cubierta de la volante', d: '7 de 6x35 y 2 de 6x45, en cruz. Los tapones quedan para después de poner el motor en tiempo.', tq: '10 N·m', ids: ['torn_635_cv', 'torn_645_cv'] },
    { e: 3, v: 'atrasIzq', t: 'Piñón de salida', d: 'Piñón en el estriado del eje de salida, platina girada hasta que trabe y sus 2 tornillos.', tq: 'Tornillos 6x10: 10 N·m', ids: ['pin_salida', 'platina_ps', 'torn_610_ps'] },

    { e: 4, v: 'frenteIzq', t: 'Pistón con sus anillos', d: 'Anillos con la marca hacia arriba y las puntas desfasadas unos 120°. La marca de la cabeza del pistón hacia la admisión (atrás).', th: 0, ids: ['piston', 'anillos'] },
    { e: 4, v: 'frenteIzq', t: 'Pasador y seguros', d: 'Tapa la boca del cárter con un trapo. Pasador aceitado y dos seguros nuevos, bien asentados en su ranura.', ids: ['pasador', 'pin_pasador'] },
    { e: 4, v: 'frenteIzq', t: 'Empaque del cilindro y pines guía', d: 'Empaque nuevo sobre la carcasa limpia. Los pines guía van en los espárragos.', ids: ['emp_cilindro', 'pin_guia_cil'] },
    { e: 4, v: 'frenteIzq', t: 'Cilindro', d: 'Camisa aceitada. Baja comprimiendo cada anillo con los dedos, sin girar, y sube la cadenilla por el túnel. Después entra la guía fija de la cadenilla.', ids: ['cilindro', 'antivibrantes', 'guia_cad'] },

    { e: 5, v: 'frenteIzq', t: 'Culata armada', d: 'En el banco: válvulas aceitadas, retenes nuevos, asientos, resortes, retenedores y cuñas bien asentadas. Luego empaque nuevo, anillo del paso de aceite y la culata sobre el cilindro.', ids: ['emp_culata', 'anillo_ret_cul', 'culata', 'esparragos_esc', 'valv_adm', 'valv_esc', 'reten_valv', 'aran_res_inf', 'res_int', 'res_ext', 'aran_res_sup', 'cunas_valv'] },
    { e: 5, v: 'arribaIzq', t: 'Eje de levas', d: 'En sus apoyos, aceitado, con las dos levas mirando hacia abajo. La platina tope lo retiene de lado.', tq: 'Tornillo 6x14: 10 N·m', ids: ['eje_levas', 'platina_tope_levas', 'torn_614_cul'] },
    { e: 5, v: 'arribaIzq', t: 'Soporte de balancines', d: 'Con su pin guía. Los balancines pivotan en sus pasadores; afloja antes los tornillos de calibración.', ids: ['pin_guia_sop', 'soporte_bal', 'pasador_bal', 'balancines'] },
    { e: 5, v: 'arribaIzq', t: 'Tuercas de culata', d: 'Rosca y asiento aceitados. En cruz y en dos pasadas: aprietan soporte, culata y cilindro de una vez.', tq: '4 tuercas M8: 40 N·m', ids: ['aran_culata', 'tuercas_culata'] },
    { e: 5, v: 'frenteIzq', t: 'Tornillos 6x105', d: 'Los dos tornillos largos del lado de la cadenilla son lo último, después de las 4 tuercas.', tq: '10 N·m', ids: ['torn_6105'] },

    { e: 6, v: 'izq', xr: true, t: 'Poner en tiempo', d: 'Gira el cigüeñal en sentido antihorario hasta la «T» de la volante. Monta el piñón en la cadenilla con sus dos rayas laterales alineadas (en este tipo de motor, a ras del borde de la culata) y atorníllalo al eje de levas.', tq: 'Tornillos del piñón: 10 N·m', th: 0, ids: ['pin_levas', 'torn_pin_levas'] },
    { e: 6, v: 'atrasIzq', t: 'Tensor de cadenilla', d: 'Entra recogido, con empaque nuevo, y se libera al final. Da dos vueltas completas a mano y revisa otra vez la «T» y las rayas del piñón.', tq: 'Tornillos 6x22: 10 N·m', ids: ['emp_tensor', 'tensor', 'torn_622_tensor'] },
    { e: 6, v: 'arribaIzq', t: 'Calibrar válvulas', d: 'En frío y en PMS de compresión (las dos válvulas cerradas). Admisión: 0,05–0,08 mm. Escape: 0,08–0,12 mm. Vuelve a medir después de apretar la contratuerca.', tq: 'Contratuercas: 14–16 N·m', th: 0, ids: [] },
    { e: 6, v: 'frenteIzq', t: 'Tapa de culata', d: 'Empaque asentado en su ranura, anillo y arandela en su sitio, y los 2 tornillos con sus sellos.', tq: '10 N·m', ids: ['anillo_ret_tapa', 'aran_tapa', 'emp_tapa', 'tapa_culata', 'sello_torn_tapa', 'torn_tapa'] },
    { e: 6, v: 'frenteIzq', t: 'Conducto de la tapa', d: 'Con su anillo nuevo y sus 2 tornillos.', tq: '10 N·m', ids: ['anillo_ret_cond', 'conducto_tapa', 'torn_612_tapa', 'torn_614_tapa'] },
    { e: 6, v: 'atrasDer', t: 'Múltiple de admisión', d: 'Anillo nuevo. Si entra aire por aquí, el ralentí no se deja cuadrar.', tq: 'Tornillos 6x22: 10 N·m', ids: ['anillo_ret_adm', 'multiple', 'torn_622_mult'] },
    { e: 6, v: 'frenteIzq', t: 'Bujía', d: 'CPR8EA. A mano hasta asentar y luego al torque.', tq: '15 N·m', ids: ['bujia'] },
    { e: 6, v: 'izq', t: 'Tapones de la cubierta de la volante', d: 'Tapón central y tapón de la marca de tiempo, con sus anillos.', ids: ['anillo_tapon_cv_a', 'tapon_cv_a', 'anillo_tapon_cv_b', 'tapon_cv_b'] },
    { e: 6, v: 'atrasIzq', t: 'Cubierta de la cadena', d: 'Se pone con el motor ya en el chasis y la cadena montada.', tq: 'Tornillos 6x30: 10 N·m', ids: ['cub_cadena', 'torn_630_cv'] },
    { e: 6, v: 'iso', t: 'Aceite y primer arranque', d: 'Aceite 20W-50 JASO MA: 1,2 L por venir de desarme (1,1 L en un cambio normal). Gira el motor varias vueltas sin bujía para que suba el aceite; después arranca y revisa fugas, ralentí (1.400 ± 100 rpm) y nivel.', ids: [] }
  ];
})();
