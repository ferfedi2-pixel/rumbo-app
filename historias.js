const stories = [
  [
    "covid",
    "🪟",
    "Imagínate que hoy es domingo, 15 de marzo de 2020. Ayer se declaró el estado de alarma en España. Desde la ventana ves la calle vacía. En el móvil tienes un vuelo cancelado y, justo debajo, el saldo de tu fondo.",
    "El año pasado te acostumbraste a ver subir tu MSCI World. Ahora lleva semanas cayendo. Mañana abre la bolsa. Se te ocurre vender y volver cuando se pueda salir otra vez.",
    "Si vendes mañana, ¿qué tendría que pasar para que te atrevieras a volver?",
    "Las bolsas siguieron cayendo durante varios días. Después empezaron a subir con restricciones todavía en vigor. El MSCI World acabó 2020 con un +15,90 % neto en dólares. Era razonable temer por tu sueldo. Para decidir, importaba distinguir si necesitabas ese dinero para vivir o si buscabas dejar de ver pérdidas en la pantalla.",
    [
      [
        "MSCI · índice neto en dólares",
        "https://www.msci.com/documents/10199/255599/msci-world-index-usd-net.pdf"
      ],
      [
        "BOE · estado de alarma",
        "https://www.boe.es/eli/es/rd/2020/03/14/463"
      ],
      [
        "Office of Financial Research · informe de 2020",
        "https://www.financialresearch.gov/annual-reports/files/OFR-Annual-Report-2020.pdf#page=48"
      ]
    ]
  ],
  [
    "burbuja",
    "🖥️",
    "Estamos en diciembre de 2000. Llevas años oyendo que internet va a cambiar el mundo. Por fin tienes conexión en casa y, por primera vez, has comprado un regalo sin entrar en una tienda.",
    "En marzo compraste un fondo que sigue al Nasdaq. Desde entonces vale mucho menos. Miras aquel primer recibo de compra y piensas que, a estos precios, tendrías que comprar el doble.",
    "Aunque hayas acertado sobre el futuro de internet, ¿cómo sabes cuánto vale hoy esa apuesta?",
    "Internet sí transformó la economía. Aun así, el Nasdaq Composite acabó cayendo cerca de un 78 % entre marzo de 2000 y octubre de 2002. Su índice de precios tardó hasta abril de 2015 en superar aquel cierre máximo. Acertar con la tecnología todavía dejaba dos incógnitas: qué empresas ganarían dinero y cuánto habías pagado por esos beneficios.",
    [
      [
        "Nasdaq · cierres diarios en FRED",
        "https://fred.stlouisfed.org/series/NASDAQCOM"
      ]
    ]
  ],
  [
    "bitcoin",
    "🎧",
    "Imagínate que es mayo de 2022. Hace unos meses Bitcoin rozaba los 69.000 dólares. Hoy ronda los 30.000. De camino a casa escuchas a un youtuber que ya acertó una caída. Esta vez dice que esperará a 10.000. En los comentarios alguien contesta: «Yo, a 5.000».",
    "Habías reservado una cantidad pequeña que podrías permitirte perder. Cierras la aplicación convencido de que comprar ahora sería de ingenuos.",
    "Si nunca llega a 10.000, ¿en qué momento dejarías de esperar?",
    "En noviembre llegó a la zona de 15.500 dólares y en abril de 2023 volvió a superar los 30.000. Quien anticipó más caídas pudo acertar con la dirección y aun así quedarse esperando su precio. El canal y sus pronósticos son ficticios. Las cotizaciones son históricas, en dólares.",
    [
      [
        "Serie diaria Coinbase · FRED",
        "https://fred.stlouisfed.org/series/CBBTCUSD"
      ],
      [
        "Reuters · abril de 2023",
        "https://www.investing.com/news/economy/bitcoin-pushes-past-30000-as-investors-eye-end-of-rate-rises-3052021"
      ]
    ]
  ],
  [
    "popular",
    "🏦",
    "Es 6 de junio de 2017. Llevas años pasando por delante de la misma sucursal de Banco Popular. Tienes allí una cuenta y unas acciones que compraste mucho más caras.",
    "Mientras tomáis café, un amigo te dice que otro banco acabará comprándolo. Te imaginas el cambio de letrero en la puerta. La idea de comprar más acciones empieza a parecerte sensata.",
    "Si mañana la sucursal sigue abierta, ¿significa que tus acciones siguen valiendo algo?",
    "Al día siguiente Santander adquirió Banco Popular por un euro tras su resolución. Los accionistas anteriores perdieron toda su inversión. Tu intuición sobre la continuidad de las oficinas podía ser correcta y llevarte a una conclusión equivocada sobre lo que poseías.",
    [
      [
        "Junta Única de Resolución · valoración",
        "https://www.srb.europa.eu/system/files/media/document/valuation_report_non_confidential_version_en.pdf#page=10"
      ]
    ]
  ],
  [
    "nasdaq18",
    "🎄",
    "Es Nochebuena de 2018. Antes de sentarte a cenar miras el Nasdaq. A finales de agosto superaba los 8.000 puntos. Hoy ha cerrado cerca de 6.200.",
    "Tienes acciones tecnológicas desde hace años. Tu hermano recuerda el año 2000 y te pregunta si vas a esperar otros quince años para recuperar lo perdido. Te quedas con el dedo sobre «vender».",
    "Aparte de dos gráficos que caen, ¿qué necesitarías saber para dar por hecho que la historia se repite?",
    "El 23 de abril de 2019 el Nasdaq Composite ya marcaba un nuevo máximo de cierre. Esta vez la recuperación llevó meses. En las puntocom llevó años. Lo incómodo es que, aquella Nochebuena, los primeros meses de ambas historias podían parecerse mucho.",
    [
      [
        "Nasdaq · cierres diarios en FRED",
        "https://fred.stlouisfed.org/series/NASDAQCOM"
      ]
    ]
  ],
  [
    "world08",
    "🌍",
    "Imagínate en marzo de 2009. Hace medio año viste en televisión a empleados de Lehman Brothers salir con cajas de cartón. Desde entonces, cada vez que llega el extracto de tu fondo mundial, te cuesta un poco más abrirlo.",
    "Elegiste el MSCI World para repartir tu dinero entre muchas empresas. Aun así, desde el máximo de 2007 el índice ha perdido más de la mitad.",
    "¿Qué esperabas que te evitara invertir en tantas empresas a la vez?",
    "Entre octubre de 2007 y marzo de 2009 el MSCI World perdió cerca del 58 % en dólares con dividendos netos. Repartir el dinero reducía el daño de que quebrase una empresa concreta. Seguías expuesto a que casi todas bajasen juntas justo cuando podías necesitar tus ahorros.",
    [
      [
        "MSCI · caída histórica del índice",
        "https://www.msci.com/indexes/index/990100"
      ]
    ]
  ],
  [
    "telefonica",
    "☎️",
    "Es julio de 2012. En la mesa de la cocina tienes la factura del seguro del coche. Otros años la has pagado con los dividendos de Telefónica. Ya has apuntado a lápiz el próximo cobro en el calendario.",
    "La acción ha bajado. Si el dividendo se mantiene, con el mismo dinero podrías comprar más acciones y cobrar más el año que viene.",
    "¿Pagarías hoy el seguro contando con ese ingreso?",
    "El 25 de julio Telefónica canceló los pagos previstos para noviembre de 2012 y mayo de 2013. El recibo del seguro sí tenía un vencimiento fijo. La cifra que parecía tan atractiva al dividir el dividendo entre el precio dependía de que la empresa mantuviera el pago.",
    [
      [
        "Telefónica · documento de registro",
        "https://www.telefonica.com/es/wp-content/uploads/sites/4/2021/07/20131018_TEF_DR_Acciones_2012.pdf#page=690"
      ]
    ]
  ],
  [
    "custodia",
    "🔑",
    "Es febrero de 2014. Hace meses compraste un poco de bitcoin y lo dejaste en Mt. Gox, la plataforma donde lo compraste. Hoy intentas entrar y el servicio ha dejado de funcionar.",
    "En la cena alguien dice: «Han roto Bitcoin. En un banco esto sería mucho más difícil». Recuerdas que tú accedías con una contraseña y que la plataforma guardaba las claves.",
    "Para llevarse tus bitcoins, ¿hacía falta romper la red? ¿Y para sacar dinero de tu cuenta haría falta romper todo el banco?",
    "Según la acusación estadounidense, se accedió a las claves de Mt. Gox. Con una clave robada se puede firmar un pago que la red considera válido. Alterar el historial confirmado de Bitcoin es otro problema. En un banco, un estafador también puede engañar a un cliente para que autorice una transferencia. La entidad puede intentar recuperar el dinero, sin garantía de éxito. En Bitcoin no hay una entidad central que anule el envío. Comparar la seguridad exige precisar qué se protege, quién guarda las claves y qué recurso tienes si algo falla.",
    [
      [
        "Departamento de Justicia de EE. UU. · Mt. Gox",
        "https://www.justice.gov/usao-sdny/pr/russian-nationals-charged-hacking-one-cryptocurrency-exchange-and-illicitly-operating"
      ],
      [
        "Banco de España · transferencias fraudulentas",
        "https://clientebancario.bde.es/pcb/es/blog/cuidado-con-las-estafas-a-la-hora-de-pagar-una-factura.html"
      ],
      [
        "Bitcoin.org · confirmaciones y pagos",
        "https://bitcoin.org/en/you-need-to-know"
      ]
    ]
  ],
  [
    "world22",
    "🧾",
    "Estamos en diciembre de 2022. En 2019, 2020 y 2021 viste acabar el año en positivo a tu fondo mundial. Este diciembre haces la compra, pagas la calefacción, abres la aplicación y también allí encuentras malas noticias.",
    "Tenías pensado aprovechar una caída para aportar el doble. Ahora que ha llegado, la compra y los recibos se llevan una parte mayor de tu sueldo.",
    "¿Doblarías la aportación si para hacerlo tuvieras que tirar del dinero de los próximos recibos?",
    "El MSCI World cayó un 18,14 % en 2022 y ganó un 23,79 % en 2023, con dividendos netos en dólares. Viendo el rebote, doblar la compra parece fácil. En aquella cocina solo sabías cuánto te quedaba hasta cobrar. Una buena decisión debía permitirte llegar a fin de mes incluso si la bolsa seguía cayendo.",
    [
      [
        "MSCI · índice neto en dólares",
        "https://www.msci.com/documents/10199/255599/msci-world-index-usd-net.pdf"
      ]
    ]
  ],
  [
    "world24",
    "📆",
    "Es enero de 2024. En 2022 dejaste parte de tus ahorros en la cuenta porque las bolsas bajaban. Te prometiste invertir cuando el panorama estuviera más claro.",
    "Ahora llega el resumen de 2023. El MSCI World ha ganado casi un 24 % en dólares. Tienes el dinero, tu horizonte sigue siendo de quince años y descubres que también te cuesta comprar cuando todo ha subido.",
    "Si ayer te frenaba la caída y hoy te frena la subida, ¿qué regla podrías cumplir en ambos días?",
    "En 2024 el índice volvió a subir, un 18,67 % neto en dólares. Esperar una entrada cómoda también tenía un coste. Una respuesta posible habría sido fijar por adelantado cuánto invertir y en qué fechas, con una cantidad que pudieras mantener incluso tras una caída. El siguiente año también podría haber sido negativo.",
    [
      [
        "MSCI · índice neto en dólares",
        "https://www.msci.com/documents/10199/255599/msci-world-index-usd-net.pdf"
      ]
    ]
  ]
];
