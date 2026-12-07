export const COURSES_CATALOG = [
  {
    id: 'IND',
    tipo: 'Inducción',
    tema: 'Inducción SST de Claro para empresas de alto riesgo',
    horas: 1,
    puntos: [
      'EPP obligatorio: casco, chaleco reflectivo, guantes y botas punta de acero.',
      'Trabajo en altura desde 1.8 m: arnés y línea de vida certificados.',
      'Ante sismo: calma y zona segura señalizada.',
      'Todo incidente o casi accidente se reporta de inmediato.'
    ],
    preguntas: [
      ['¿Qué EPP mínimo se exige para trabajos en zanjas de fibra óptica?', ['Solo casco', 'Casco, chaleco, guantes y botas punta de acero', 'Solo lentes', 'Ninguno si es menor a 1 m'], 1],
      ['A partir de qué altura se considera trabajo en altura:', ['1.0 m', '1.8 m', '3.0 m', '5.0 m'], 1],
      ['Ante un sismo durante la jornada, lo correcto es:', ['Correr a la salida', 'Ir a la zona segura señalizada y mantener la calma', 'Usar el ascensor', 'Ignorarlo'], 1],
      ['¿Quién debe reportar un incidente o casi accidente?', ['Solo el supervisor', 'Cualquier trabajador, de inmediato', 'Nadie', 'Solo SSOMA'], 1],
      ['El registro de inducción, capacitación y entrenamiento es exigido por:', ['Ley 29783 (SST)', 'Código Civil', 'Ley de Tránsito', 'Ninguna norma'], 0]
    ]
  },
  {
    id: 'ALT',
    tipo: 'Capacitación',
    tema: 'Trabajos en altura',
    horas: 1.5,
    puntos: [
      'Trabajo en altura: todo trabajo a 1.8 m o más sobre el nivel inferior.',
      'Arnés de cuerpo completo, doble línea de vida y anclaje certificado.',
      'Inspeccionar arnés y escalera antes de cada uso.',
      'Prohibido trabajar en altura con lluvia fuerte, viento o tormenta eléctrica.'
    ],
    preguntas: [
      ['Altura mínima considerada trabajo en altura:', ['0.5 m', '1.0 m', '1.8 m', '4 m'], 2],
      ['Antes de usar el arnés se debe:', ['Guardarlo', 'Inspeccionarlo', 'Prestarlo', 'Lavarlo con cloro'], 1],
      ['El punto de anclaje debe ser:', ['Cualquier tubo', 'Un punto certificado y resistente', 'Una cuerda floja', 'No es necesario'], 1],
      ['Con tormenta eléctrica se debe:', ['Seguir trabajando', 'Suspender el trabajo y bajar', 'Subir más rápido', 'Usar paraguas'], 1]
    ]
  },
  {
    id: 'ELE',
    tipo: 'Capacitación',
    tema: 'Riesgo eléctrico en telecomunicaciones',
    horas: 1,
    puntos: [
      'Toda instalación se considera energizada hasta verificar lo contrario.',
      'Aplicar bloqueo y etiquetado (LOTO) antes de intervenir.',
      'Respetar distancias mínimas de seguridad a líneas de media y alta tensión.',
      'Usar EPP dieléctrico en buen estado.'
    ],
    preguntas: [
      ['Una instalación se considera:', ['Desenergizada por defecto', 'Energizada hasta verificar lo contrario', 'Segura si está apagada la luz', 'Inofensiva'], 1],
      ['El bloqueo y etiquetado (LOTO) sirve para:', ['Decorar', 'Evitar energización accidental', 'Ahorrar energía', 'Cobrar horas extra'], 1],
      ['Frente a una línea de media tensión se debe:', ['Acercarse con escalera metálica', 'Mantener la distancia mínima de seguridad', 'Tocarla con guantes', 'Ignorarla'], 1],
      ['El EPP dieléctrico debe:', ['Estar en buen estado e inspeccionado', 'Usarse aunque esté roto', 'Compartirse sin revisar', 'No usarse'], 0]
    ]
  },
  {
    id: 'EME',
    tipo: 'Capacitación',
    tema: 'Primeros auxilios y respuesta a emergencias',
    horas: 1,
    puntos: [
      'Ante un accidente: asegurar la zona, avisar y activar el plan de emergencia.',
      'Emergencias: Bomberos 116 · SAMU 106.',
      'Ante hemorragia: presión directa con gasa limpia.',
      'Conocer la ubicación de botiquín, extintor y zona segura.'
    ],
    preguntas: [
      ['Lo primero ante un accidente es:', ['Mover al herido', 'Asegurar la zona y avisar', 'Irse', 'Tomar fotos'], 1],
      ['Para controlar una hemorragia:', ['Presión directa con gasa limpia', 'Aplicar alcohol', 'Dejarla', 'Sacudir la zona'], 0],
      ['El número de Bomberos en Perú es:', ['105', '116', '911', '100'], 1],
      ['Debes conocer la ubicación de:', ['Botiquín, extintor y zona segura', 'Solo la cafetería', 'Nada', 'Solo el almacén'], 0]
    ]
  }
];

export const getCourseById = (id) => COURSES_CATALOG.find((c) => c.id === id);

export const RESP_EVAL_TOPICS = [
  {
    id: 'sst',
    name: 'Conocimientos generales de SST',
    bank: [
      ['Norma peruana marco de seguridad y salud en el trabajo:', 'Ley 29783', 'Ley 30222 únicamente', 'Ley 27444', 'Código Penal'],
      ['Primera prioridad de la jerarquía de controles:', 'Eliminar el peligro', 'Entregar EPP', 'Colocar letreros', 'Capacitar solamente'],
      ['El EPP en la jerarquía de controles es:', 'La última barrera', 'La primera medida', 'Innecesario', 'Reemplazo de la ingeniería'],
      ['IPERC significa:', 'Identificación de peligros, evaluación de riesgos y control', 'Informe de personal y control', 'Inspección periódica de equipos', 'Índice de producción'],
      ['Un accidente mortal debe notificarse al MTPE en:', '24 horas', '7 días', '30 días', 'No se notifica'],
      ['Mínimo de capacitaciones en SST al año según la Ley 29783:', 'Cuatro', 'Una', 'Dos', 'Ninguna'],
      ['El Comité de SST es:', 'Paritario: representantes del empleador y de los trabajadores', 'Solo de la gerencia', 'Solo de trabajadores', 'Externo'],
      ['Un incidente sin lesión que pudo causar daño es un:', 'Casi accidente', 'Accidente leve', 'Enfermedad ocupacional', 'Simulacro'],
      ['Obligación de los trabajadores ante un peligro:', 'Reportarlo de inmediato', 'Ignorarlo si no es suyo', 'Esperar a fin de mes', 'Corregirlo sin avisar'],
      ['Los registros de accidentes y enfermedades ocupacionales se conservan:', '10 años', '1 año', 'Hasta la auditoría', 'No se conservan'],
      ['Un acto subestándar es:', 'Una acción insegura del trabajador', 'Una falla del clima', 'Un sismo', 'Un corte de luz'],
      ['El derecho a paralizar ante peligro inminente corresponde a:', 'Todo trabajador', 'Solo al gerente', 'Solo a SSOMA', 'Nadie']
    ]
  },
  {
    id: 'ele',
    name: 'Riesgo eléctrico',
    bank: [
      ['Toda instalación debe considerarse:', 'Energizada hasta verificar lo contrario', 'Desenergizada', 'Segura si hay luz apagada', 'Aislada'],
      ['LOTO significa:', 'Bloqueo y etiquetado', 'Luz, orden, trabajo, operación', 'Línea de tierra', 'Lectura de tensión'],
      ['Primera regla de oro:', 'Desconectar', 'Señalizar', 'Poner a tierra', 'Medir'],
      ['Antes de intervenir se debe verificar:', 'Ausencia de tensión con detector adecuado', 'Que el cable sea nuevo', 'Que haya sol', 'El color del cable'],
      ['Extintor apto para fuego eléctrico:', 'CO2 o polvo químico seco', 'Agua', 'Espuma acuosa', 'Ninguno'],
      ['Ante una persona electrizada, primero:', 'Cortar la energía', 'Tocarla con la mano', 'Echarle agua', 'Moverla de inmediato'],
      ['El EPP dieléctrico debe:', 'Inspeccionarse antes de cada uso', 'Usarse roto', 'Prestarse sin revisar', 'Guardarse mojado'],
      ['Cerca de líneas de media tensión se debe:', 'Respetar la distancia mínima de seguridad', 'Usar escalera metálica', 'Acercarse con guantes comunes', 'Trabajar con lluvia'],
      ['La puesta a tierra sirve para:', 'Derivar corrientes peligrosas', 'Aumentar el voltaje', 'Decorar', 'Encender equipos'],
      ['Al trabajar con electricidad se debe evitar:', 'Joyas y objetos metálicos', 'Casco', 'Calzado dieléctrico', 'Guantes aislantes'],
      ['La mayor severidad de un choque eléctrico depende de:', 'Corriente, tiempo y trayecto', 'Solo del color del cable', 'De la hora', 'Del tipo de calzado exclusivamente'],
      ['Un tablero eléctrico abierto debe:', 'Señalizarse y restringirse', 'Dejarse sin vigilar', 'Mojarse', 'Taparse con tela']
    ]
  },
  {
    id: 'alt',
    name: 'Trabajos en altura',
    bank: [
      ['Se considera trabajo en altura desde:', '1.8 m', '0.5 m', '1.0 m', '4 m'],
      ['Equipo anticaídas básico:', 'Arnés de cuerpo completo y línea de vida', 'Cinturón de cuero', 'Soga común', 'Casco solamente'],
      ['Antes de usar el arnés se debe:', 'Inspeccionarlo', 'Prestarlo', 'Lavarlo con cloro', 'Guardarlo'],
      ['El punto de anclaje debe ser:', 'Certificado y resistente', 'Cualquier tubo', 'Una cuerda floja', 'Una baranda débil'],
      ['Con tormenta eléctrica se debe:', 'Suspender el trabajo y bajar', 'Continuar', 'Subir más rápido', 'Usar paraguas'],
      ['La escalera portátil requiere:', 'Tres puntos de contacto al subir', 'Subir cargando objetos pesados', 'Apoyarla en superficie inestable', 'Usarla sin base'],
      ['El síndrome de suspensión exige:', 'Rescate rápido', 'Esperar una hora', 'Ignorarlo', 'Quitar el arnés'],
      ['Un arnés que sufrió una caída debe:', 'Retirarse de servicio', 'Reutilizarse', 'Lavarse y usarse', 'Prestarse'],
      ['Antes de iniciar el trabajo en altura se requiere:', 'Permiso de trabajo y análisis de riesgos', 'Solo la orden verbal', 'Nada', 'Autorización del cliente únicamente'],
      ['Las herramientas en altura deben:', 'Asegurarse para evitar su caída', 'Lanzarse hacia abajo', 'Dejarse sueltas', 'Guardarse en el bolsillo flojo'],
      ['Debajo de la zona de trabajo en altura se debe:', 'Delimitar y restringir el paso', 'Dejar libre el paso', 'Estacionar vehículos', 'Instalar mesas'],
      ['El factor de caída se reduce:', 'Anclando por encima del trabajador', 'Anclando a los pies', 'Usando soga larga', 'Sin anclaje']
    ]
  },
  {
    id: 'esp',
    name: 'Espacios confinados',
    bank: [
      ['Antes de ingresar a un espacio confinado se requiere:', 'Permiso de ingreso y medición de atmósfera', 'Solo linterna', 'Nada si es corto', 'Ingresar rápido'],
      ['Rango seguro de oxígeno en el ambiente:', '19.5% a 23.5%', '5% a 10%', '30% a 40%', 'Cualquiera'],
      ['La función del vigía es:', 'Permanecer fuera y mantener comunicación', 'Ingresar a ayudar sin equipo', 'Dormir', 'Operar la grúa'],
      ['Un gas común que causa asfixia en alcantarillas:', 'Sulfuro de hidrógeno (H2S)', 'Oxígeno puro', 'Vapor de agua', 'Nitrógeno en balón'],
      ['Ante un trabajador inconsciente dentro, el vigía debe:', 'Activar el rescate sin ingresar sin equipo', 'Ingresar sin protección', 'Gritar y esperar', 'Retirarse'],
      ['El primer parámetro que se mide es:', 'Oxígeno', 'Temperatura exterior', 'Humedad', 'Ruido'],
      ['La ventilación sirve para:', 'Renovar y mantener atmósfera respirable', 'Enfriar el casco', 'Aumentar el ruido', 'Nada'],
      ['Un espacio confinado se caracteriza por:', 'Acceso limitado y no diseñado para ocupación continua', 'Ser amplio y ventilado', 'Tener varias puertas', 'Ser al aire libre'],
      ['LEL se relaciona con:', 'Límite inferior de explosividad', 'Luz de emergencia', 'Línea eléctrica', 'Lectura de energía'],
      ['El equipo de comunicación debe:', 'Mantenerse activo entre interior y exterior', 'Apagarse', 'Usarse al terminar', 'No usarse'],
      ['Después de una alarma de gas se debe:', 'Evacuar y reevaluar', 'Continuar', 'Bajar el detector', 'Ignorarla'],
      ['El permiso de ingreso se cierra:', 'Al terminar o cambiar las condiciones', 'Nunca', 'A mitad de turno siempre', 'Al almorzar']
    ]
  },
  {
    id: 'izj',
    name: 'Izaje y maniobras de carga',
    bank: [
      ['Nunca se debe pasar o permanecer:', 'Bajo la carga suspendida', 'Cerca del camión sin carga', 'En el vehículo', 'A distancia segura'],
      ['La señalización de maniobra la realiza:', 'Un señalero capacitado', 'Cualquiera', 'El peatón', 'Nadie'],
      ['Al aumentar el ángulo entre eslingas, la tensión:', 'Aumenta', 'Disminuye', 'Se anula', 'No cambia'],
      ['Antes de izar se debe:', 'Conocer el peso y el centro de gravedad', 'Estimar a ojo', 'Iniciar sin plan', 'Ignorar el viento'],
      ['Una eslinga con cortes o hilos rotos debe:', 'Retirarse de servicio', 'Usarse con cuidado', 'Repararse con cinta', 'Prestarse'],
      ['Los estabilizadores de la grúa deben:', 'Desplegarse y calzarse correctamente', 'Quedar recogidos', 'Usarse al final', 'No usarse'],
      ['El plan de izaje es obligatorio en:', 'Izajes críticos o complejos', 'Nunca', 'Solo de noche', 'Solo de día'],
      ['Con viento fuerte se debe:', 'Suspender el izaje', 'Continuar', 'Aumentar la carga', 'Izar más rápido'],
      ['El operador de grúa debe:', 'Estar capacitado y autorizado', 'Ser cualquier trabajador', 'Ser el supervisor siempre', 'No necesitar licencia'],
      ['La capacidad de la grúa depende del:', 'Radio de trabajo y configuración', 'Color', 'Marca únicamente', 'Hora del día'],
      ['Para guiar la carga se usan:', 'Vientos o cuerdas guía', 'Las manos directamente', 'Las piernas', 'Ninguno'],
      ['El grillete debe:', 'Tener la capacidad indicada y pasador adecuado', 'Ser reemplazado por clavos', 'No inspeccionarse', 'Doblarse']
    ]
  },
  {
    id: 'mdf',
    name: 'Manejo defensivo',
    bank: [
      ['Distancia segura con el vehículo delante:', 'Al menos 3 segundos', 'Pegado al parachoques', '1 metro', 'No importa'],
      ['Durante la conducción está prohibido:', 'Usar el celular con la mano', 'Usar cinturón', 'Revisar espejos', 'Respetar señales'],
      ['El cinturón de seguridad debe usarlo:', 'Todos los ocupantes', 'Solo el conductor', 'Solo atrás', 'Nadie en ciudad'],
      ['Con lluvia o neblina se debe:', 'Reducir velocidad y aumentar distancia', 'Acelerar', 'Usar luces apagadas', 'Seguir igual'],
      ['La fatiga al conducir se previene con:', 'Descansos y sueño adecuado', 'Más café únicamente', 'Subir el volumen', 'Conducir sin parar'],
      ['Antes de salir se debe:', 'Inspeccionar el vehículo', 'Iniciar sin revisar', 'Cargar de más', 'Quitar el cinturón'],
      ['Frente al alcohol, la política segura es:', 'Tolerancia cero', 'Una copa', 'Solo cerveza', 'Depende del ánimo'],
      ['Un punto ciego es:', 'Zona que el conductor no ve por los espejos', 'Un semáforo', 'Una señal', 'Un paradero'],
      ['Al aproximarse a una curva se debe:', 'Reducir la velocidad antes', 'Frenar en medio', 'Acelerar', 'Adelantar'],
      ['Prioridad ante un peatón en cruce:', 'Ceder el paso', 'Tocar bocina y pasar', 'Acelerar', 'Ignorarlo'],
      ['Si el vehículo falla en carretera:', 'Señalizar y ubicarse en lugar seguro', 'Quedarse en el carril', 'Dormir dentro', 'Cruzar corriendo'],
      ['La velocidad máxima es:', 'La permitida y adecuada a las condiciones', 'La que quiera el conductor', 'Siempre la mayor', 'Sin límite']
    ]
  },
  {
    id: 'qui',
    name: 'Manipulación de productos químicos y gases',
    bank: [
      ['La hoja con la información de seguridad de un químico es la:', 'HDS/SDS', 'Factura', 'Guía de remisión', 'Orden de compra'],
      ['La etiqueta de un químico debe:', 'Mantenerse legible', 'Retirarse', 'Taparse', 'Cambiarse por otra'],
      ['Es peligroso mezclar:', 'Lejía con ácidos', 'Agua con agua', 'Arena con grava', 'Papel con papel'],
      ['Un cilindro de gas debe:', 'Asegurarse en posición vertical con cadena', 'Rodarse en el suelo', 'Dejarse suelto', 'Golpearse'],
      ['Ante contacto de químico con los ojos:', 'Lavar con abundante agua en el lavaojos', 'Frotar', 'Esperar', 'Aplicar crema'],
      ['El rombo NFPA 704 muestra:', 'Salud, inflamabilidad, reactividad y riesgos especiales', 'Precios', 'Marcas', 'Ubicación'],
      ['El respirador debe elegirse:', 'Según el contaminante y el cartucho adecuado', 'Al azar', 'Por color de moda', 'Sin prueba de ajuste'],
      ['Los químicos incompatibles se almacenan:', 'Separados', 'Juntos', 'Al sol', 'Sin rotular'],
      ['Ante un derrame pequeño:', 'Aislar y usar el kit de contención', 'Barrerlo sin EPP', 'Ignorarlo', 'Echarlo al desagüe'],
      ['La válvula del cilindro cuando no se usa:', 'Lleva su tapa protectora', 'Queda expuesta', 'Se engrasa', 'Se golpea'],
      ['Un pictograma de calavera indica:', 'Toxicidad aguda', 'Producto inocuo', 'Decoración', 'Reciclaje'],
      ['Los envases de químicos deben:', 'Estar rotulados y cerrados', 'Reutilizarse sin etiqueta', 'Guardarse destapados', 'Pasarse a botellas de bebida']
    ]
  },
  {
    id: 'cal',
    name: 'Trabajos en caliente',
    bank: [
      ['Antes de soldar o cortar se requiere:', 'Permiso de trabajo en caliente', 'Solo avisar', 'Nada', 'Orden verbal'],
      ['El vigía de fuego debe permanecer:', 'Durante y después del trabajo, según el permiso', 'Solo al inicio', 'Nunca', 'En otra área'],
      ['Los combustibles cercanos deben:', 'Retirarse o protegerse', 'Dejarse', 'Rociarse', 'Cubrirse con papel'],
      ['Un extintor debe estar:', 'Disponible y cargado en el área', 'Guardado en almacén', 'Vacío', 'Lejos'],
      ['Antes del trabajo se verifica:', 'Que no haya atmósfera inflamable', 'El color de la pared', 'La hora', 'La marca de la máquina'],
      ['Los cilindros de oxígeno y acetileno se almacenan:', 'Separados y asegurados', 'Juntos sin asegurar', 'Tumbados', 'Al sol'],
      ['No se debe soldar un recipiente:', 'Con residuos de combustibles sin limpiar', 'Limpio y ventilado', 'Con permiso', 'Inspeccionado'],
      ['El EPP del soldador incluye:', 'Careta con filtro, guantes y ropa ignífuga', 'Lentes de sol', 'Ropa sintética', 'Zapatillas de tela'],
      ['Las chispas pueden:', 'Viajar y causar incendios a distancia', 'Ser inofensivas', 'Apagarse solas siempre', 'No salir de la pieza'],
      ['Las mamparas se usan para:', 'Contener chispas y proteger a terceros', 'Decorar', 'Aumentar el calor', 'Nada'],
      ['Al finalizar el trabajo se debe:', 'Inspeccionar el área por brasas', 'Retirarse de inmediato', 'Dejar el equipo encendido', 'Cerrar con llave'],
      ['Con fuga de gas detectada se debe:', 'Detener el trabajo y ventilar', 'Encender para probar', 'Continuar', 'Ignorarla']
    ]
  }
];
