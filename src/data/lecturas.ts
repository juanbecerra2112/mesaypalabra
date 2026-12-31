import type { DiaLecturas } from '../types/content';

export const NOTA_LECCIONARIO = {
  naturaleza: 'liturgia' as const,
  referencia: 'Ordenación de las Lecturas de la Misa (OLM) · IGMR 55–66',
  texto:
    'En la Misa dominical y en las solemnidades se proclaman tres lecturas (Antiguo Testamento o Hechos en Pascua, Apóstol y Evangelio) además del Salmo Responsorial. En las ferias del Tiempo Ordinario y tiempos fuertes suelen proclamarse dos lecturas (primera lectura y Evangelio) con su Salmo.',
};

export const DIAS_LECTURAS: DiaLecturas[] = [
  {
    id: 'domingo-iii-adviento',
    etiquetaCorta: 'Domingo III de Adviento',
    tituloCelebracion: 'Domingo III de Adviento (Domingo «Gaudete»)',
    tiempoLiturgico: 'Tiempo de Adviento · Ciclo A',
    colorLiturgico: 'rosa',
    colorNombre: 'Morado (o Rosa opcional en este domingo)',
    gradoLiturgico: 'Domingo de Adviento',
    lecturas: [
      {
        tipo: 'Primera Lectura',
        referencia: 'Is 35, 1-6a. 10',
        tituloEditorial: 'El Señor viene en persona y nos salvará',
        encabezadoLiturgico: 'Lectura del libro de Isaías',
        parrafos: [
          'Regocíjense el desierto y la tierra seca, alégrese el páramo y florezca como un lirio; que estalle en flor y exulte con gritos de júbilo. Se le ha dado la gloria del Líbano, la hermosura del Carmelo y del Sarón. Ellos verán la gloria del Señor, el esplendor de nuestro Dios.',
          'Fortaleced las manos débiles, robusteced las rodillas vacilantes; decid a los cobardes de corazón: «Sed fuertes, no temáis. Mirad a vuestro Dios, que trae el desquite; viene en persona, resarcirá y os salvará».',
          'Se despegarán entonces los ojos del ciego, los oídos del sordo se abrirán, entonces saltará el cojo como un ciervo y cantará la lengua del mudo. Volverán los rescatados del Señor, vendrán a Sión con cánticos: en cabeza, alegría perpetua; siguiéndolos, gozo y alegría. Pena y aflicción se alejarán.',
        ],
        cierreLiturgico: 'Palabra de Dios.',
      },
      {
        tipo: 'Salmo Responsorial',
        referencia: 'Sal 145, 6c-7. 8-9a. 9bc-10',
        tituloEditorial: 'El Señor hace justicia a los oprimidos',
        encabezadoLiturgico: 'Salmo responsorial',
        respuestaSalmo: 'Ven, Señor, a salvarnos.',
        parrafos: [
          'El Señor mantiene su fidelidad perpetuamente, hace justicia a los oprimidos, da pan a los hambrientos. El Señor liberta a los cautivos.',
          'El Señor abre los ojos al ciego, el Señor endereza a los que ya se doblan, el Señor ama a los justos, el Señor guarda a los peregrinos.',
          'Sustenta al huérfano y a la viuda y trastorna el camino de los malvados. El Señor reina eternamente, tu Dios, Sión, de edad en edad.',
        ],
        cierreLiturgico: 'R/. Ven, Señor, a salvarnos.',
      },
      {
        tipo: 'Segunda Lectura',
        referencia: 'Sant 5, 7-10',
        tituloEditorial: 'Fortaleced vuestros corazones, porque la venida del Señor está cerca',
        encabezadoLiturgico: 'Lectura de la carta del apóstol Santiago',
        parrafos: [
          'Tened paciencia, hermanos, hasta la venida del Señor. El labrador aguarda paciente el fruto valioso de la tierra, mientras recibe la lluvia temprana y la tardía. Tened paciencia también vosotros, manteneos firmes, porque la venida del Señor está cerca.',
          'No os quejéis, hermanos, unos de otros, para no ser juzgados. Mirad que el juez está ya a la puerta. Tomad, hermanos, como ejemplo de sufrimiento y de paciencia a los profetas, que hablaron en nombre del Señor.',
        ],
        cierreLiturgico: 'Palabra de Dios.',
      },
      {
        tipo: 'Evangelio',
        referencia: 'Mt 11, 2-11',
        tituloEditorial: '¿Eres tú el que ha de venir o tenemos que esperar a otro?',
        encabezadoLiturgico: 'Lectura del santo Evangelio según san Mateo',
        parrafos: [
          'En aquel tiempo, Juan, que había oído en la cárcel las obras del Mesías, le mandó a preguntar por medio de sus discípulos: «¿Eres tú el que ha de venir o tenemos que esperar a otro?»',
          'Jesús les respondió: «Id a anunciar a Juan lo que estáis viendo y oyendo: los ciegos ven, y los inválidos andan; los leprosos quedan limpios, y los sordos oyen; los muertos resucitan, y a los pobres se les anuncia el Evangelio. ¡Y dichoso el que no se escandalice de mí!»',
          'Al irse ellos, Jesús se puso a hablar a la gente sobre Juan: «¿Qué salisteis a contemplar en el desierto, una caña sacudida por el viento? ¿O qué salisteis a ver, un hombre vestido con lujo? Los que visten con lujo habitan en los palacios. Entonces, ¿a qué salisteis?, ¿a ver a un profeta? Sí, os digo, y más que profeta. Él es de quien está escrito: "Yo envío mi mensajero delante de ti, para que prepare el camino ante ti". En verdad os digo que no ha nacido de mujer uno más grande que Juan el Bautista; aunque el más pequeño en el reino de los cielos es más grande que él».',
        ],
        cierreLiturgico: 'Palabra del Señor.',
      },
    ],
    contextoCelebracion: {
      explicacionColor:
        'Durante el Adviento el color litúrgico propio es el morado, signo de espera vigilante y preparación interior. En el tercer domingo (llamado «Gaudete», por la antífona de entrada «Alegraos siempre en el Señor», Flp 4, 4) la IGMR permite emplear ornamentos de color rosa como signo sobrio de la cercanía de la Navidad.',
      queOcurreEnAmbonYAltar:
        'Las tres lecturas y el salmo se proclaman desde el ambón —la «mesa de la Palabra»— usando el Leccionario; antes del Evangelio toda la asamblea se pone de pie mientras el ministro (diácono o sacerdote) lleva el Evangeliario si está sobre el altar. Al pasar a la Liturgia Eucarística, la atención se traslada al altar, donde se despliega el corporal y se colocan el cáliz, la patena y el Misal Romano.',
      citaLiturgica: 'IGMR 309, 346 d-f · OLM 10',
      catecismoRelacionadoId: 'cic-524',
      catecismoCita: 'CIC 524',
      catecismoResumen:
        'Al celebrar cada año la liturgia del Adviento, la Iglesia actualiza la espera del Mesías y renueva el deseo de su segunda venida.',
    },
  },
  {
    id: 'feria-tiempo-ordinario',
    etiquetaCorta: 'Feria de Tiempo Ordinario',
    tituloCelebracion: 'Miércoles de la Semana III del Tiempo Ordinario',
    tiempoLiturgico: 'Tiempo Ordinario · Ciclo ferial',
    colorLiturgico: 'verde',
    colorNombre: 'Verde',
    gradoLiturgico: 'Feria (día ordinario de semana)',
    lecturas: [
      {
        tipo: 'Primera Lectura',
        referencia: '2 Sm 7, 4-17',
        tituloEditorial: 'Tu casa y tu reino durarán por siempre en mi presencia',
        encabezadoLiturgico: 'Lectura del segundo libro de Samuel',
        parrafos: [
          'Aquella noche vino la palabra del Señor a Natán: «Ve y di a mi siervo David: Así dice el Señor: ¿Me vas a construir tú una casa para que yo habite en ella? Desde el día en que saqué a los hijos de Israel de Egipto hasta hoy no he habitado en una casa, sino que he ido caminando de acá para allá en una tienda y un tabernáculo.',
          'Yo te saqué de los apriscos, de andar tras las ovejas, para que fueras jefe de mi pueblo Israel. He estado contigo dondequiera que has ido y te daré un nombre grande, como el nombre de los grandes de la tierra. Cuando se cumplan tus días y descanses con tus padres, suscitaré después de ti un linaje salido de tus entrañas y consolidaré su reino.',
          'Él edificará una casa a mi nombre y yo consolidaré el trono de su realeza para siempre. Yo seré para él un padre y él será para mí un hijo. Tu casa y tu reino durarán por siempre en mi presencia; tu trono permanecerá por siempre». Natán comunicó a David todas estas palabras y toda esta visión.',
        ],
        cierreLiturgico: 'Palabra de Dios.',
      },
      {
        tipo: 'Salmo Responsorial',
        referencia: 'Sal 88, 4-5. 27-28. 29-30',
        tituloEditorial: 'Le mantendré eternamente mi favor',
        encabezadoLiturgico: 'Salmo responsorial',
        respuestaSalmo: 'Le mantendré eternamente mi favor.',
        parrafos: [
          '«Sellé una alianza con mi elegido, jurando a David, mi siervo: Te fundaré un linaje perpetuo, edificaré tu trono para todas las edades».',
          '«Él me invocará: "Tú eres mi padre, mi Dios, mi Roca salvadora"; y yo lo nombraré mi primogénito, excelso entre los reyes de la tierra».',
          '«Le mantendré eternamente mi favor, y mi alianza con él será estable; le daré una posteridad perpetua, y un trono duradero como el cielo».',
        ],
        cierreLiturgico: 'R/. Le mantendré eternamente mi favor.',
      },
      {
        tipo: 'Evangelio',
        referencia: 'Mc 4, 1-20',
        tituloEditorial: 'Salió el sembrador a sembrar',
        encabezadoLiturgico: 'Lectura del santo Evangelio según san Marcos',
        parrafos: [
          'En aquel tiempo, comenzó Jesús de nuevo a enseñar junto al mar. Acudió un gentío tan enorme, que tuvo que subirse a una barca y, ya en el mar, se sentó; y todo el gentío estaba en tierra junto al mar. Les enseñaba muchas cosas con parábolas y les decía instruyéndolos: «¡Escuchad! Salió el sembrador a sembrar. Al sembrar, algo cayó al borde del camino, vinieron los pájaros y se lo comieron. Otra parte cayó en terreno pedregoso, donde apenas tenía tierra; como la tierra no era profunda, brotó enseguida; pero en cuanto salió el sol, se abrasó y, por falta de raíz, se secó. Otra parte cayó entre abrojos; los abrojos crecieron, la ahogaron, y no dio grano. El resto cayó en tierra buena: nació, creció y dio grano; y la cosecha fue del treinta o del sesenta o del ciento por uno».',
          'Cuando se quedó a solas, los que le rodeaban y los Doce le preguntaban el sentido de las parábolas. Él les dijo: «El sembrador siembra la palabra. Los que están al borde del camino donde se siembra la palabra son aquellos que, en cuanto la escuchan, viene Satanás y se lleva la palabra sembrada en ellos. Los otros, los sembrados en terreno pedregoso, son los que, al escuchar la palabra, la acogen enseguida con alegría, pero no tienen raíz, son inconstantes y, cuando viene una dificultad o persecución por la palabra, enseguida sucumben.',
          'Hay otros que fueron sembrados entre abrojos: estos son los que escuchan la palabra, pero los afanes de la vida, la seducción de las riquezas y el deseo de todo lo demás los invaden, ahogan la palabra, y se queda estéril. Los otros son los sembrados en tierra buena: escuchan la palabra, la aceptan y dan una cosecha del treinta o del sesenta o del ciento por uno».',
        ],
        cierreLiturgico: 'Palabra del Señor.',
      },
    ],
    contextoCelebracion: {
      explicacionColor:
        'El color verde es propio del Tiempo Ordinario: expresa la esperanza cotidiana y el crecimiento sereno de la vida cristiana a lo largo de las semanas comunes del año litúrgico.',
      queOcurreEnAmbonYAltar:
        'En los días feriales se suprime la Segunda Lectura y el Gloria; el Leccionario sigue una lectura semicontinua de libros bíblicos a lo largo de la semana. Tras la homilía breve y la oración universal, se preparan los dones en el altar con sobriedad: el pan en la patena y el vino con unas gotas de agua en el cáliz.',
      citaLiturgica: 'IGMR 346 c · OLM 69–71',
      catecismoRelacionadoId: 'cic-1349',
      catecismoCita: 'CIC 1349',
      catecismoResumen:
        'La Liturgia de la Palabra y la Liturgia Eucarística forman un solo acto de culto: la mesa preparada para los fieles es a la vez la de la Palabra de Dios y la del Cuerpo del Señor.',
    },
  },
];
