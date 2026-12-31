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

export const SIZER_TEXT: Record<Lang, SizerText> = { pt, es };
