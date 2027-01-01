/** The ring sizer's own words in the page. What its script says is in sizer-messages.ts. */
import type { Lang } from './lang';

const pt = {
  label: 'Medidor de anel',
  how: 'Como você quer medir?',
  withRing: 'Com anel',
  byFinger: 'Pelo dedo',
  typed: 'Digitar',
  calTitle: 'Calibre a tela',
  calText:
    'Encoste na tela um objeto de tamanho padrão e ajuste o desenho até ficar igual. É só uma vez neste aparelho.',
  calStale: 'O zoom ou a tela mudou desde a última calibração. Calibre de novo, leva 20 segundos.',
  calDesktop:
    'O navegador está mostrando a versão para computador, que deixa tudo pequeno. O medidor funciona assim, mas fica mais fácil se você desmarcar "Site para computador" (ou "Versão para computador") no menu do navegador.',
  calObject: 'Objeto para calibrar',
  card: 'Cartão',
  coin: 'Moeda R$ 1',
  ruler: 'Régua',
  cardHolder: 'NOME DO TITULAR',
  cardCorner: 'canto do cartão aqui',
  cardEdges: 'linhas nas bordas do cartão',
  smaller: 'Diminuir o desenho',
  drawingSize: 'Tamanho do desenho na tela',
  bigger: 'Aumentar o desenho',
  hintUpright:
    'Deixe o celular <strong>deitado na mesa</strong> e coloque um cartão de banco <strong>em pé</strong> em cima do desenho, com o canto de cima encaixado no canto preto. Depois ajuste até as duas linhas coloridas encostarem na borda direita e na de baixo do cartão. Olhe bem de cima, não de lado.',
  hintLandscape:
    'Encoste um cartão de banco <strong>deitado</strong> na tela, com o canto de cima encaixado no canto preto. Depois ajuste até as duas linhas coloridas encostarem na borda direita e na de baixo do cartão.',
  hintCoin:
    'Deixe o celular deitado na mesa e coloque uma moeda de <strong>R$ 1</strong> em cima do círculo. Ajuste até o círculo ficar do tamanho exato da moeda, sem sobrar borda. A moeda é prática, mas por ser pequena erra mais: se tiver um cartão, prefira o cartão.',
  hintRuler:
    'Encoste uma régua com o zero na primeira marca e ajuste até os centímetros coincidirem.',
  dragTip: 'Dica: arraste o dedo para os lados em cima do desenho, ou use − e +.',
  calLimit:
    'O desenho chegou ao tamanho máximo que cabe nesta tela. Se o cartão ainda for maior, use a moeda de R$ 1 ou a régua.',
  zoomed: 'A página está com zoom. Faça o movimento de pinça para voltar ao tamanho normal.',
  calDone: 'Pronto, ficou igual',
  calibrated: 'Tela calibrada.',
  recalibrate: 'Calibrar de novo',
  ringTitle: 'Coloque o anel no círculo',
  ringText:
    'Deite o anel na tela, em cima do círculo. Ajuste até a borda do círculo encostar na <strong>parte de dentro</strong> do anel, sem aparecer dourado por dentro e sem o círculo sumir embaixo do metal.',
  ringSmaller: 'Diminuir 0,1 mm',
  ringBigger: 'Aumentar 0,1 mm',
  ringSize: 'Diâmetro interno do anel',
  ringZoomed: 'A página está com zoom. Volte ao tamanho normal para a medida valer.',
  checkTitle: 'Conferir a calibração com uma régua',
  checkText:
    'Esta barra deve medir exatamente <strong data-check-label>3 cm</strong> numa régua. Se não medir, calibre de novo.',
  fingerTitle: 'Meça a volta do dedo',
  fingerSteps: [
    'Recorte uma tira de papel de mais ou menos 1 cm de largura. Papel é melhor que barbante: não estica.',
    'Enrole na base do dedo em que o anel vai ficar, firme mas sem apertar.',
    'Marque com caneta onde a ponta encontra o papel e veja se a tira passa pela junta.',
    'Estique a tira numa régua e meça do começo até a marca.',
  ],
  stripLength: 'Comprimento da tira',
  fingerExample: 'ex.: 5,6',
  unit: 'Unidade',
  typedTitle: 'Digite a medida que você tem',
  typedKind: 'Que medida é',
  diameter: 'Diâmetro',
  circumference: 'Circunferência',
  inMm: 'Medida em mm',
  typedExample: 'ex.: 17,8',
  copyLink: 'Copiar link do resultado',
  restart: 'Medir de novo',
  useful: 'Achou útil?',
};

/** Strings with markup in them are written here by hand, never taken from input. */
export type SizerText = typeof pt;

const es: SizerText = {
  label: 'Medidor de anillos',
  how: '¿Cómo quieres medir?',
  withRing: 'Con anillo',
  byFinger: 'Con el dedo',
  typed: 'Escribir',
  calTitle: 'Calibra la pantalla',
  calText:
    'Apoya en la pantalla un objeto de tamaño estándar y ajusta el dibujo hasta que quede igual. Solo se hace una vez en este dispositivo.',
  calStale:
    'El zoom o la pantalla cambió desde la última calibración. Calibra otra vez: son 20 segundos.',
  calDesktop:
    'El navegador está mostrando la versión para computadora, que lo hace todo pequeño. El medidor funciona así, pero es más fácil si desactivas esa vista en el menú del navegador.',
  calObject: 'Objeto para calibrar',
  card: 'Tarjeta',
  coin: 'Moneda',
  ruler: 'Regla',
  cardHolder: 'NOMBRE DEL TITULAR',
  cardCorner: 'esquina de la tarjeta',
  cardEdges: 'líneas en los bordes',
  smaller: 'Reducir el dibujo',
  drawingSize: 'Tamaño del dibujo en la pantalla',
  bigger: 'Agrandar el dibujo',
  hintUpright:
    'Deja el teléfono <strong>plano sobre la mesa</strong> y pon una tarjeta de banco <strong>en vertical</strong> encima del dibujo, con la esquina de arriba encajada en la esquina negra. Después ajusta hasta que las dos líneas de color toquen el borde derecho y el de abajo de la tarjeta. Mira bien desde arriba, no de lado.',
  hintLandscape:
    'Apoya una tarjeta de banco <strong>en horizontal</strong> en la pantalla, con la esquina de arriba encajada en la esquina negra. Después ajusta hasta que las dos líneas de color toquen el borde derecho y el de abajo de la tarjeta.',
  hintCoin:
    'Deja el teléfono plano sobre la mesa y pon <strong data-coin-name>una moneda</strong> encima del círculo. Ajusta hasta que el círculo tenga el tamaño exacto de la moneda, sin que sobre borde. La moneda es práctica, pero al ser pequeña falla más: si tienes una tarjeta, usa la tarjeta.',
  hintRuler:
    'Apoya una regla con el cero en la primera marca y ajusta hasta que los centímetros coincidan.',
  dragTip: 'Consejo: desliza el dedo hacia los lados sobre el dibujo, o usa − y +.',
  calLimit:
    'El dibujo llegó al tamaño máximo que cabe en esta pantalla. Si la tarjeta sigue siendo más grande que el dibujo, usa la moneda o la regla.',
  zoomed: 'La página tiene zoom. Junta dos dedos sobre la pantalla para volver al tamaño normal.',
  calDone: 'Listo, quedó igual',
  calibrated: 'Pantalla calibrada.',
  recalibrate: 'Calibrar otra vez',
  ringTitle: 'Pon el anillo en el círculo',
  ringText:
    'Apoya el anillo en la pantalla, encima del círculo. Ajusta hasta que el borde del círculo toque la <strong>parte de dentro</strong> del anillo, sin que se vea dorado por dentro y sin que el círculo se esconda bajo el metal.',
  ringSmaller: 'Reducir 0.1 mm',
  ringBigger: 'Aumentar 0.1 mm',
  ringSize: 'Diámetro interior del anillo',
  ringZoomed: 'La página tiene zoom. Vuelve al tamaño normal para que la medida sirva.',
  checkTitle: 'Comprobar la calibración con una regla',
  checkText:
    'Esta barra debe medir exactamente <strong data-check-label>3 cm</strong> en una regla. Si no los mide, calibra otra vez.',
  fingerTitle: 'Mide el contorno del dedo',
  fingerSteps: [
    'Recorta una tira de papel de más o menos 1 cm de ancho. El papel es mejor que el hilo: no se estira.',
    'Enróllala en la base del dedo donde irá el anillo, firme pero sin apretar.',
    'Marca con un bolígrafo el punto donde la punta toca el resto de la tira y comprueba que la tira pase por el nudillo.',
    'Extiende la tira sobre una regla y mide desde el comienzo hasta la marca.',
  ],
  stripLength: 'Largo de la tira',
  fingerExample: 'ej.: 5.6',
  unit: 'Unidad',
  typedTitle: 'Escribe la medida que tienes',
  typedKind: 'Tipo de medida',
  diameter: 'Diámetro',
  circumference: 'Circunferencia',
  inMm: 'Medida en mm',
  typedExample: 'ej.: 17.3',
  copyLink: 'Copiar enlace del resultado',
  restart: 'Medir otra vez',
  useful: '¿Te sirvió?',
};

const it: SizerText = {
  label: 'Misuratore anelli',
  how: 'Come vuoi misurare?',
  withRing: 'Con un anello',
  byFinger: 'Dal dito',
  typed: 'Ho già i mm',
  calTitle: 'Calibra lo schermo',
  calText:
    'Appoggia sullo schermo un oggetto di dimensioni standard e regola il disegno finché non coincide. Si fa una volta sola su questo dispositivo.',
  calStale:
    "Lo zoom o lo schermo è cambiato dall'ultima calibrazione. Calibra di nuovo: bastano 20 secondi.",
  calDesktop:
    'Il browser sta mostrando la versione desktop, che rimpicciolisce tutto. Il misuratore funziona anche così, ma è più comodo se disattivi «Sito desktop» nel menu del browser.',
  calObject: 'Oggetto per calibrare',
  card: 'Carta',
  coin: '2 euro',
  ruler: 'Righello',
  cardHolder: 'NOME E COGNOME',
  cardCorner: 'angolo della carta',
  cardEdges: 'linee sui bordi',
  smaller: 'Riduci il disegno',
  drawingSize: 'Dimensione del disegno sullo schermo',
  bigger: 'Ingrandisci il disegno',
  hintUpright:
    "Appoggia il telefono <strong>in piano sul tavolo</strong> e metti una carta di pagamento <strong>in verticale</strong> sopra il disegno, con l'angolo in alto a sinistra allineato all'angolo nero. Poi regola finché le due linee colorate non toccano il bordo destro e quello inferiore della carta. Guarda dall'alto, non di lato.",
  hintLandscape:
    "Appoggia una carta di pagamento <strong>in orizzontale</strong> sullo schermo, con l'angolo in alto a sinistra allineato all'angolo nero. Poi regola finché le due linee colorate non toccano il bordo destro e quello inferiore della carta.",
  hintCoin:
    'Appoggia il telefono in piano sul tavolo e metti una <strong>moneta da 2 euro</strong> sopra il cerchio. Regola finché il cerchio non è grande esattamente come la moneta, senza che sporga da nessun lato. La moneta è comoda, ma essendo piccola è meno precisa: se hai una carta di pagamento, usa quella.',
  hintRuler:
    'Appoggia un righello con lo zero sulla prima tacca e regola finché i centimetri non coincidono.',
  dragTip: 'Suggerimento: fai scorrere il dito di lato sul disegno, oppure usa − e +.',
  calLimit:
    'Il disegno ha raggiunto la dimensione massima per questo schermo. Se la carta è ancora più grande, usa la moneta o il righello.',
  zoomed: 'La pagina è ingrandita. Avvicina due dita sullo schermo per tornare alla vista normale.',
  calDone: 'Fatto, coincide',
  calibrated: 'Schermo calibrato.',
  recalibrate: 'Calibra di nuovo',
  ringTitle: "Metti l'anello sul cerchio",
  ringText:
    "Appoggia l'anello sullo schermo, sopra il cerchio. Regola finché il bordo del cerchio non tocca la <strong>parte interna</strong> dell'anello, senza che resti spazio vuoto tra i due e senza che il cerchio sparisca sotto il metallo.",
  ringSmaller: 'Riduci di 0,1 mm',
  ringBigger: 'Aumenta di 0,1 mm',
  ringSize: "Diametro interno dell'anello",
  ringZoomed: 'La pagina è ingrandita. Torna alla vista normale perché la misura sia valida.',
  checkTitle: 'Controlla la calibrazione con un righello',
  checkText:
    'Questa barra deve misurare esattamente <strong data-check-label>3 cm</strong> su un righello. Se non è così, calibra di nuovo.',
  fingerTitle: 'Misura la circonferenza del dito',
  fingerSteps: [
    'Ritaglia una striscia di carta larga circa 1 cm. La carta è meglio dello spago, perché non si allunga.',
    "Avvolgila alla base del dito su cui porterai l'anello, aderente ma senza stringere.",
    "Segna con una penna il punto in cui l'estremità tocca il resto della striscia e controlla che, chiusa ad anello, la striscia riesca a superare la nocca.",
    "Stendi la striscia su un righello e misura dall'inizio fino al segno.",
  ],
  stripLength: 'Lunghezza della striscia',
  fingerExample: 'es. 5,4',
  unit: 'Unità di misura',
  typedTitle: 'Scrivi la misura che hai',
  typedKind: 'Tipo di misura',
  diameter: 'Diametro',
  circumference: 'Circonferenza',
  inMm: 'Misura in mm',
  typedExample: 'es. 17,2',
  copyLink: 'Copia il link al risultato',
  restart: 'Misura di nuovo',
  useful: 'Ti è stato utile?',
};

const en: SizerText = {
  label: 'Ring sizer',
  how: 'How do you want to measure?',
  withRing: 'With a ring',
  byFinger: 'My finger',
  typed: 'I know the mm',
  calTitle: 'Calibrate your screen',
  calText:
    'Hold an object of a standard size against the screen and adjust the drawing until it matches. You only do this once on this device.',
  calStale:
    'The zoom or the screen has changed since you last calibrated. Please calibrate again, it takes 20 seconds.',
  calDesktop:
    'Your browser is showing the desktop version, which makes everything tiny. The sizer still works, but it is easier if you turn off "Desktop site" in the browser menu.',
  calObject: 'Object to calibrate with',
  card: 'Card',
  coin: 'US quarter',
  ruler: 'Ruler',
  cardHolder: 'CARDHOLDER NAME',
  cardCorner: 'card corner here',
  cardEdges: 'lines on the card edges',
  smaller: 'Make the drawing smaller',
  drawingSize: 'Size of the drawing on screen',
  bigger: 'Make the drawing bigger',
  hintUpright:
    'Lay your phone <strong>flat on a table</strong> and put a bank card <strong>upright</strong> on top of the drawing, with its top left corner in the black corner. Then adjust until the two colored lines touch the right and bottom edges of the card. Look straight down, not from the side.',
  hintLandscape:
    'Hold a bank card <strong>sideways</strong> against the screen, with its top left corner in the black corner. Then adjust until the two colored lines touch the right and bottom edges of the card.',
  hintCoin:
    'Lay your phone flat on a table and put a <strong>US quarter</strong> on top of the circle. Adjust until the circle is exactly as big as the coin, with no edge showing. A coin is handy, but it is small, so it is less accurate: if you have a bank card, use the card.',
  hintRuler:
    'Hold a ruler against the screen with zero on the first mark and adjust until the centimeters line up.',
  dragTip: 'Tip: slide your finger sideways over the drawing, or use − and +.',
  calLimit:
    'The drawing is as big as this screen allows. If your card is still bigger, use the coin or the ruler.',
  zoomed: 'The page is zoomed in. Pinch the screen to go back to normal size.',
  calDone: 'Done, it matches',
  calibrated: 'Screen calibrated.',
  recalibrate: 'Calibrate again',
  ringTitle: 'Put your ring on the circle',
  ringText:
    'Lay the ring on the screen, on top of the circle. Adjust until the edge of the circle touches the <strong>inside</strong> of the ring, with no gap between them and without the circle disappearing under the metal.',
  ringSmaller: '0.1 mm smaller',
  ringBigger: '0.1 mm bigger',
  ringSize: 'Inside diameter of the ring',
  ringZoomed: 'The page is zoomed in. Go back to normal size or the measurement will be wrong.',
  checkTitle: 'Check the calibration with a ruler',
  checkText:
    'This bar should be exactly <strong data-check-label>3 cm</strong> on a ruler. If it is not, calibrate again.',
  fingerTitle: 'Measure around your finger',
  fingerSteps: [
    'Cut a strip of paper about 1 cm (⅜ in) wide. Paper is better than string because it does not stretch.',
    'Wrap it around the base of the finger, snug but not tight.',
    'Mark where the end meets the strip, and check that the loop can slide over your knuckle.',
    'Lay the strip flat on a ruler and measure from the end to the mark, in centimeters.',
  ],
  stripLength: 'Length of the strip',
  fingerExample: 'e.g. 5.4',
  unit: 'Unit',
  typedTitle: 'Type the measurement you have',
  typedKind: 'Type of measurement',
  diameter: 'Diameter',
  circumference: 'Circumference',
  inMm: 'Measurement in mm',
  typedExample: 'e.g. 17.3',
  copyLink: 'Copy link to this result',
  restart: 'Measure again',
  useful: 'Did it help?',
};

const fr: SizerText = {
  label: 'Baguier',
  how: 'Comment voulez-vous mesurer\u00a0?',
  withRing: 'Avec une bague',
  byFinger: 'Mon doigt',
  typed: "J'ai la mesure",
  calTitle: "Calibrez l'écran",
  calText:
    "Posez sur l'écran un objet de taille standard et ajustez le dessin jusqu'à ce qu'il soit identique. Une seule fois suffit sur cet appareil.",
  calStale:
    "Le zoom ou l'écran a changé depuis le dernier calibrage. Calibrez à nouveau, cela prend 20 secondes.",
  calDesktop:
    "Votre navigateur affiche la version pour ordinateur, qui rend tout très petit. Le baguier fonctionne quand même, mais c'est plus simple si vous désactivez «\u00a0Version pour ordinateur\u00a0» dans le menu du navigateur.",
  calObject: 'Objet pour calibrer',
  card: 'Carte',
  coin: '2 euros',
  ruler: 'Règle',
  cardHolder: 'NOM DU TITULAIRE',
  cardCorner: 'coin de la carte ici',
  cardEdges: 'lignes sur les bords',
  smaller: 'Réduire le dessin',
  drawingSize: "Taille du dessin à l'écran",
  bigger: 'Agrandir le dessin',
  hintUpright:
    "Posez le téléphone <strong>à plat sur une table</strong> et placez une carte bancaire <strong>dans le sens de la hauteur</strong> sur le dessin, le coin supérieur gauche dans l'angle noir. Ajustez ensuite jusqu'à ce que les deux lignes de couleur touchent le bord droit et le bord inférieur de la carte. Regardez bien du dessus, pas de côté.",
  hintLandscape:
    "Placez une carte bancaire <strong>à l'horizontale</strong> contre l'écran, le coin supérieur gauche dans l'angle noir. Ajustez ensuite jusqu'à ce que les deux lignes de couleur touchent le bord droit et le bord inférieur de la carte.",
  hintCoin:
    "Posez le téléphone à plat sur une table et placez une <strong>pièce de 2 euros</strong> sur le cercle. Ajustez jusqu'à ce que le cercle ait exactement la taille de la pièce, sans rien qui dépasse. Une pièce est pratique, mais elle est petite, donc moins précise\u00a0: si vous avez une carte bancaire, préférez la carte.",
  hintRuler:
    "Placez une règle contre l'écran, le zéro sur le premier trait, et ajustez jusqu'à ce que les centimètres coïncident.",
  dragTip: 'Astuce\u00a0: faites glisser le doigt sur le dessin, ou utilisez − et +.',
  calLimit:
    'Le dessin a atteint la taille maximale pour cet écran. Si votre carte est encore plus grande, utilisez la pièce ou la règle.',
  zoomed: "La page est agrandie. Pincez l'écran pour revenir à la taille normale.",
  calDone: "C'est bon, c'est identique",
  calibrated: 'Écran calibré.',
  recalibrate: 'Calibrer à nouveau',
  ringTitle: 'Posez la bague sur le cercle',
  ringText:
    "Posez la bague sur l'écran, au-dessus du cercle. Ajustez jusqu'à ce que le bord du cercle touche <strong>l'intérieur</strong> de la bague, sans espace entre les deux et sans que le cercle disparaisse sous le métal.",
  ringSmaller: 'Réduire de 0,1 mm',
  ringBigger: 'Agrandir de 0,1 mm',
  ringSize: 'Diamètre intérieur de la bague',
  ringZoomed: 'La page est agrandie. Revenez à la taille normale, sinon la mesure sera fausse.',
  checkTitle: 'Vérifier le calibrage avec une règle',
  checkText:
    'Cette barre doit mesurer exactement <strong data-check-label>3 cm</strong> sur une règle. Sinon, calibrez à nouveau.',
  fingerTitle: 'Mesurez votre tour de doigt',
  fingerSteps: [
    "Découpez une bande de papier d'environ 1 cm de large. Le papier est préférable à la ficelle, car il ne s'étire pas.",
    'Enroulez-la à la base du doigt, bien ajustée mais sans serrer.',
    "Marquez l'endroit où l'extrémité rejoint la bande et vérifiez que la boucle passe l'articulation.",
    "Posez la bande à plat sur une règle et mesurez de l'extrémité jusqu'à la marque.",
  ],
  stripLength: 'Longueur de la bande',
  fingerExample: 'ex.\u00a0: 5,4',
  unit: 'Unité',
  typedTitle: 'Saisissez la mesure que vous avez',
  typedKind: 'Type de mesure',
  diameter: 'Diamètre',
  circumference: 'Circonférence',
  inMm: 'Mesure en mm',
  typedExample: 'ex.\u00a0: 17,2',
  copyLink: 'Copier le lien du résultat',
  restart: 'Mesurer à nouveau',
  useful: 'Cela vous a aidé\u00a0?',
};

export const SIZER_TEXT: Record<Lang, SizerText> = { pt, es, it, en, fr };
