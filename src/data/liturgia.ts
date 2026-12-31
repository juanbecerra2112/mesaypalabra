import type { FichaLiturgia, SubcategoriaLiturgia } from '../types/content';

export const IMAGEN_CALIZ_PATENA = '/src/assets/images/liturgia_caliz_patena_1797365018586.jpg';
export const IMAGEN_MISAL_LECCIONARIO = '/src/assets/images/liturgia_misal_leccionario_1797365020041.jpg';

export const SUBCATEGORIAS_LITURGIA: {
  id: SubcategoriaLiturgia | 'todas';
  etiqueta: string;
  descripcion: string;
}[] = [
  {
    id: 'todas',
    etiqueta: 'Todos los elementos',
    descripcion: 'Vista completa de libros, vasos sagrados, mantelería y ornamentos del presbiterio.',
  },
  {
    id: 'libros',
    etiqueta: 'Libros litúrgicos',
    descripcion: 'Los volúmenes oficiales desde donde se ora y se proclama la Palabra en la Misa.',
  },
  {
    id: 'vasos',
    etiqueta: 'Vasos sagrados',
    descripcion: 'Recipientes dignos destinados exclusivamente al Cuerpo y la Sangre de Cristo y al servicio del altar.',
  },
  {
    id: 'manteleria-ornamentos',
    etiqueta: 'Mantelería y ornamentos',
    descripcion: 'Los lienzos del altar y las vestiduras sagradas que manifiestan el servicio ministerial.',
  },
];

export const FICHAS_LITURGIA: FichaLiturgia[] = [
  // a) Libros litúrgicos
  {
    id: 'misal-romano',
    nombre: 'Misal Romano',
    subcategoria: 'libros',
    subcategoriaEtiqueta: 'Libros litúrgicos',
    resumenCorto: 'El libro de las oraciones presidenciales y de la Plegaria Eucarística que permanece sobre el altar.',
    queEs:
      'Es el libro litúrgico que contiene todas las oraciones, prefacios, plegarias eucarísticas, antífonas y rúbricas (indicaciones en rojo) necesarias para que el sacerdote celebre la Santa Misa a lo largo de todo el año.',
    usoEnMisa:
      'Se utiliza en la sede para la oración colecta y las oraciones conclusivas, y se coloca sobre un atril en el altar a partir de la preparación de los dones para la oración sobre las ofrendas y la Plegaria Eucarística.',
    citaOficial: 'IGMR 118, 139, 349',
    naturaleza: 'liturgia',
    notaObservacion:
      'Sus cintas de colores (registros) permiten pasar rápidamente del Propio del Tiempo (oraciones del día) al Ordinario de la Misa (partes fijas).',
    imagen: IMAGEN_MISAL_LECCIONARIO,
    imagenAlt: 'Misal Romano y Leccionario abiertos sobre un atril de madera',
  },
  {
    id: 'leccionario',
    nombre: 'Leccionario',
    subcategoria: 'libros',
    subcategoriaEtiqueta: 'Libros litúrgicos',
    resumenCorto: 'El libro situado en el ambón con las lecturas bíblicas y los salmos de cada día del año.',
    queEs:
      'Es el libro oficial que reúne los pasajes de la Sagrada Escritura dispuestos según el calendario litúrgico (ciclos dominicales A, B y C; ciclos feriales I y II; solemnidades, fiestas y sacramentos).',
    usoEnMisa:
      'Permanece habitualmente en el ambón. Desde él, los lectores proclaman la Primera Lectura, el Salmo Responsorial y la Segunda Lectura, y el diácono o sacerdote proclama el Evangelio si no se emplea el Evangeliario.',
    citaOficial: 'IGMR 118, 349 · OLM 35–37',
    naturaleza: 'liturgia',
    notaObservacion:
      'A diferencia de una Biblia completa encuadernada en un solo tomo, el Leccionario selecciona y ordena las perícopas en varios volúmenes para facilitar su proclamación clara.',
  },
  {
    id: 'evangeliario',
    nombre: 'Evangeliario',
    subcategoria: 'libros',
    subcategoriaEtiqueta: 'Libros litúrgicos',
    resumenCorto: 'El volumen solemne que contiene únicamente los pasajes de los cuatro Evangelios y se lleva en procesión.',
    queEs:
      'Es un libro litúrgico distinto del Leccionario que recoge exclusivamente los textos evangélicos de los domingos y fiestas principales, encuadernado con especial dignidad como signo visible de Cristo que habla a su Iglesia.',
    usoEnMisa:
      'En la procesión de entrada puede ser llevado en alto por el diácono (o un lector) y depositado sobre el altar. Antes del Evangelio se traslada con reverencia del altar al ambón, a veces acompañado de ciriales e incienso.',
    citaOficial: 'IGMR 120, 133, 173, 175',
    naturaleza: 'liturgia',
    notaObservacion:
      'Por eso en celebraciones solemnes verás que el sacerdote o el diácono recoge un libro directamente del altar antes de caminar hacia el ambón.',
  },

  // b) Vasos sagrados
  {
    id: 'caliz',
    nombre: 'Cáliz',
    subcategoria: 'vasos',
    subcategoriaEtiqueta: 'Vasos sagrados',
    resumenCorto: 'La copa sagrada en la que se consagra el vino que se convierte en la Sangre de Cristo.',
    queEs:
      'Es el vaso sagrado principal en forma de copa destinado a contener el vino y unas gotas de agua durante la celebración eucarística. Debe fabricarse en metal noble y su copa no debe ser de material absorbente; si el metal es oxidable, su interior se dora.',
    usoEnMisa:
      'Se lleva al altar en la preparación de los dones, se vierte en él el vino con una pequeña cantidad de agua, se eleva tras las palabras de la consagración y se purifica cuidadosamente después de la Comunión.',
    citaOficial: 'IGMR 327–331, 142',
    naturaleza: 'liturgia',
    notaObservacion:
      'Las gotas de agua que el sacerdote o diácono mezcla discretamente con el vino simbolizan la unión de nuestra humanidad con la divinidad de Cristo (IGMR 142).',
    imagen: IMAGEN_CALIZ_PATENA,
    imagenAlt: 'Cáliz de latón con interior dorado, patena y purificador de lino sobre piedra cálida',
  },
  {
    id: 'patena',
    nombre: 'Patena',
    subcategoria: 'vasos',
    subcategoriaEtiqueta: 'Vasos sagrados',
    resumenCorto: 'El plato sagrado en el que se coloca el pan para la consagración y el Cuerpo de Cristo.',
    queEs:
      'Es un platillo metálico ligeramente cóncavo, normalmente dorado, concebido para sostener la hostia principal del celebrante y, según su amplitud, también formas destinadas a la comunión de la asamblea.',
    usoEnMisa:
      'Durante el ofertorio el sacerdote sostiene la patena con el pan mientras recita la oración de bendición; permanece sobre el corporal durante toda la Plegaria Eucarística y sirve también para la fracción del pan.',
    citaOficial: 'IGMR 327, 331, 332',
    naturaleza: 'liturgia',
    notaObservacion:
      'La IGMR recomienda que la patena sea suficientemente amplia para contener el pan tanto del celebrante como de los ministros y fieles cuando la asamblea no es muy numerosa (IGMR 331).',
  },
  {
    id: 'copon',
    nombre: 'Copón (o Píxide)',
    subcategoria: 'vasos',
    subcategoriaEtiqueta: 'Vasos sagrados',
    resumenCorto: 'El vaso con tapa destinado a distribuir la Comunión y reservar el Santísimo en el Sagrario.',
    queEs:
      'Es una copa con pie y tapa coronada a menudo por una pequeña cruz, destinada a contener las formas consagradas que se distribuyen a los fieles y las que se conservan en el Sagrario para los enfermos y la adoración.',
    usoEnMisa:
      'Se coloca sobre el corporal durante la consagración si contiene hostias por consagrar, o se trae del Sagrario en el rito de la Comunión. Al finalizar la distribución, se guarda nuevamente en el Sagrario.',
    citaOficial: 'IGMR 327, 329, 163',
    naturaleza: 'liturgia',
    notaObservacion:
      'Cuando ves encendida una pequeña lámpara junto al Sagrario, indica precisamente la presencia del Santísimo Sacramento reservado en el copón (IGMR 316).',
  },
  {
    id: 'custodia',
    nombre: 'Custodia u Ostensorio',
    subcategoria: 'vasos',
    subcategoriaEtiqueta: 'Vasos sagrados',
    resumenCorto: 'El receptáculo solemne que muestra la Hostia consagrada durante la adoración eucarística.',
    queEs:
      'Es una pieza litúrgica de metal noble con un espacio central acristalado (donde se inserta la luneta o viril que sostiene la Hostia magna), diseñada para exponer visiblemente a Cristo Eucaristía fuera de la Misa.',
    usoEnMisa:
      'No se utiliza dentro de la Misa ordinaria, sino en la Exposición del Santísimo Sacramento, las Horas Santas, las bendiciones eucarísticas y las procesiones como la del Corpus Christi.',
    citaOficial: 'Ritual del Culto a la Eucaristía fuera de la Misa, 93 · IGMR 327',
    naturaleza: 'liturgia',
    notaObservacion:
      'El término «ostensorio» proviene del latín ostendere (mostrar), mientras que «custodia» subraya el cuidado reverente de la presencia sacramental.',
  },
  {
    id: 'vinajeras',
    nombre: 'Vinajeras',
    subcategoria: 'vasos',
    subcategoriaEtiqueta: 'Vasos sagrados',
    resumenCorto: 'Las dos pequeñas jarras de cristal o metal que contienen el vino y el agua en la credencia.',
    queEs:
      'Son dos recipientes gemelos —habitualmente de vidrio transparente para distinguir su contenido— que permanecen en la mesa auxiliar (credencia) hasta la preparación de los dones.',
    usoEnMisa:
      'El acólito o ministro presenta primero la vinajera del vino y luego la del agua al preparar el cáliz; el agua sirve también para el lavabo de manos del sacerdote y para purificar los vasos tras la Comunión.',
    citaOficial: 'IGMR 118, 139, 145',
    naturaleza: 'liturgia',
    notaObservacion:
      'Aunque parecen utensilios secundarios, hacen posible el signo del ofertorio y el rito del lavabo, donde el sacerdote pide interiormente pureza de corazón.',
  },

  // c) Mantelería y ornamentos
  {
    id: 'corporal',
    nombre: 'Corporal',
    subcategoria: 'manteleria-ornamentos',
    subcategoriaEtiqueta: 'Mantelería y ornamentos',
    resumenCorto: 'El lienzo cuadrado de lino blanco que se despliega en el centro del altar bajo el cáliz y la patena.',
    queEs:
      'Es un paño cuadrado de tela blanca —almidonado y doblado en nueve cuadros iguales— sobre el que reposan exclusivamente el cáliz, la patena y los copones durante la celebración eucarística.',
    usoEnMisa:
      'Se extiende sobre el mantel del altar al iniciar la preparación de los dones y se pliega cuidadosamente hacia adentro tras la purificación, recogiendo con sumo respeto cualquier partícula diminuta de pan consagrado.',
    citaOficial: 'IGMR 117, 139, 304',
    naturaleza: 'liturgia',
    notaObservacion:
      'Su nombre viene de Corpus (Cuerpo): es el lienzo sobre el que descansa el Cuerpo del Señor; por eso siempre se dobla hacia el centro para no dejar caer ninguna partícula.',
  },
  {
    id: 'purificador',
    nombre: 'Purificador',
    subcategoria: 'manteleria-ornamentos',
    subcategoriaEtiqueta: 'Mantelería y ornamentos',
    resumenCorto: 'El pequeño paño estrecho de lino blanco que limpia el borde del cáliz y seca los vasos sagrados.',
    queEs:
      'Es un lienzo rectangular de tela absorbente (habitualmente lino o algodón blanco con una pequeña cruz bordada en el centro), doblado a lo largo en tres partes.',
    usoEnMisa:
      'Se emplea para enjugar el borde del cáliz después de comulgar y para secar cuidadosamente el cáliz y la patena durante la purificación posterior a la Comunión.',
    citaOficial: 'IGMR 118, 139, 279',
    naturaleza: 'liturgia',
    notaObservacion:
      'A simple vista puede confundirse con el corporal cuando ambos están doblados; se distingue porque el purificador es alargado y más blando para secar los vasos.',
  },
  {
    id: 'palia',
    nombre: 'Palia',
    subcategoria: 'manteleria-ornamentos',
    subcategoriaEtiqueta: 'Mantelería y ornamentos',
    resumenCorto: 'La pieza cuadrada y rígida de lino que cubre la boca del cáliz para protegerlo.',
    queEs:
      'Es un pequeño cuadrado de tela blanca endurecida (normalmente con un refuerzo interior lavable o almidón firme) destinado a cubrir la parte superior del cáliz.',
    usoEnMisa:
      'Protege el vino y la Sangre de Cristo frente al polvo o pequeños insectos mientras el cáliz permanece sobre el altar entre el ofertorio, la consagración y la comunión.',
    citaOficial: 'IGMR 118, 139',
    naturaleza: 'liturgia',
    notaObservacion:
      'Es uno de los elementos más discretos del altar: el celebrante la retira justo antes de elevar el cáliz o verter el vino y la vuelve a colocar cuando queda en reposo.',
  },
  {
    id: 'alba',
    nombre: 'Alba',
    subcategoria: 'manteleria-ornamentos',
    subcategoriaEtiqueta: 'Mantelería y ornamentos',
    resumenCorto: 'La túnica blanca larga común a todos los ministros ordenados e instituidos.',
    queEs:
      'Es la vestidura litúrgica blanca que cubre todo el cuerpo hasta los tobillos, ceñida a la cintura con un cíngulo cuando su corte lo requiere. Evoca la vestidura blanca recibida en el Bautismo.',
    usoEnMisa:
      'La llevan el obispo, el presbítero, el diácono y los acólitos bajo los demás ornamentos propios de su ministerio, igualando a todos en la dignidad bautismal antes de distinguir los oficios.',
    citaOficial: 'IGMR 336',
    naturaleza: 'liturgia',
    notaObservacion:
      'Su nombre deriva del latín albus (blanco). Si el cuello del alba no cubre el vestido ordinario, se utiliza debajo el amito.',
  },
  {
    id: 'estola',
    nombre: 'Estola',
    subcategoria: 'manteleria-ornamentos',
    subcategoriaEtiqueta: 'Mantelería y ornamentos',
    resumenCorto: 'La banda de tela del color litúrgico del día que distingue al ministro ordenado.',
    queEs:
      'Es una franja larga de tela que simboliza el servicio y el yugo suave de Cristo (Mt 11, 29-30), signo propio del sacramento del Orden.',
    usoEnMisa:
      'El sacerdote la lleva alrededor del cuello cayendo recta por ambos lados sobre el pecho (bajo la casulla); el diácono la lleva cruzada desde el hombro izquierdo hasta el costado derecho (bajo la dalmática).',
    citaOficial: 'IGMR 340',
    naturaleza: 'liturgia',
    notaObservacion:
      'Fijarse en cómo está colocada la estola permite reconocer de inmediato en el presbiterio quién sirve como diácono (cruzada) y quién como sacerdote (caída paralela).',
  },
  {
    id: 'casulla',
    nombre: 'Casulla',
    subcategoria: 'manteleria-ornamentos',
    subcategoriaEtiqueta: 'Mantelería y ornamentos',
    resumenCorto: 'La vestidura exterior del sacerdote celebrante que lleva el color litúrgico de la celebración.',
    queEs:
      'Es la prenda amplia, en forma de manto cerrado con abertura para la cabeza, que el sacerdote viste sobre el alba y la estola exclusivamente para la celebración de la Misa y ritos directamente unidos a ella.',
    usoEnMisa:
      'Manifiesta visualmente el tiempo litúrgico o el tipo de celebración mediante su color (verde, blanco, morado, rojo o rosa) y recuerda que el celebrante actúa en la persona de Cristo Cabeza.',
    citaOficial: 'IGMR 337, 346',
    naturaleza: 'liturgia',
    notaObservacion:
      'La IGMR destaca que la nobleza de los ornamentos no consiste en recargar adornos, sino en la calidad de la tela y la sobriedad de su forma (IGMR 344).',
  },
];
