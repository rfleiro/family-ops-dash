/* Contenido de los juegos: letras, dibujos, trazos y todas las frases habladas.
 * Cada frase tiene su grabación en voz/<slug>.mp3. Si se cambia un texto hay que
 * grabarla de nuevo; `node peques/data.js` escribe la lista completa.
 * Una frase sin grabación se dice con la voz del navegador. */
(function (root) {
  'use strict';
  var WORDS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
  var LN = {
    A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', F: 'efe', G: 'ge', H: 'hache', I: 'i', J: 'jota', K: 'ka', L: 'ele', M: 'eme', N: 'ene', Ñ: 'eñe',
    O: 'o', P: 'pe', Q: 'cu', R: 'erre', S: 'ese', T: 'te', U: 'u', V: 'uve', W: 'uve doble', X: 'equis', Y: 'i griega', Z: 'zeta'
  };
  /* orden en que aparecen las letras cuando se practica "poco a poco" */
  var ORDER = 'AEIOUMPSLTDNFBCGRVJÑQZKYHXW'.split('');

  /* letra, palabra, dibujo, sonido inicial.
   * H, Ñ, W y X no tienen dibujo: la H no suena y con las otras hay pocas palabras conocidas. */
  var PICS = [
    ['A', 'avión', '✈️', 'a'], ['A', 'árbol', '🌳', 'a'], ['B', 'barco', '⛵', 'b'], ['B', 'ballena', '🐳', 'b'],
    ['C', 'casa', '🏠', 'k'], ['C', 'caballo', '🐴', 'k'], ['D', 'diente', '🦷', 'd'], ['D', 'dado', '🎲', 'd'],
    ['E', 'elefante', '🐘', 'e'], ['E', 'estrella', '⭐', 'e'], ['F', 'flor', '🌸', 'f'], ['F', 'foca', '🦭', 'f'],
    ['G', 'gato', '🐱', 'g'], ['G', 'globo', '🎈', 'g'], ['I', 'isla', '🏝️', 'i'], ['I', 'imán', '🧲', 'i'],
    ['J', 'jirafa', '🦒', 'j'], ['J', 'jabón', '🧼', 'j'], ['K', 'koala', '🐨', 'k'], ['K', 'kiwi', '🥝', 'k'],
    ['L', 'luna', '🌙', 'l'], ['L', 'león', '🦁', 'l'], ['M', 'mano', '✋', 'm'], ['M', 'mariposa', '🦋', 'm'],
    ['N', 'nube', '☁️', 'n'], ['N', 'naranja', '🍊', 'n'], ['O', 'oso', '🐻', 'o'], ['O', 'ojo', '👁️', 'o'],
    ['P', 'perro', '🐶', 'p'], ['P', 'pato', '🦆', 'p'], ['Q', 'queso', '🧀', 'k'], ['R', 'ratón', '🐭', 'r'], ['R', 'rana', '🐸', 'r'],
    ['S', 'sol', '☀️', 's'], ['S', 'serpiente', '🐍', 's'], ['T', 'tren', '🚂', 't'], ['T', 'tortuga', '🐢', 't'],
    ['U', 'uvas', '🍇', 'u'], ['U', 'unicornio', '🦄', 'u'], ['V', 'vaca', '🐮', 'b'], ['V', 'volcán', '🌋', 'b'],
    ['Y', 'yoyó', '🪀', 'y'], ['Z', 'zapato', '👞', 'z'], ['Z', 'zanahoria', '🥕', 'z']
  ];
  /* letras que suenan igual o se confunden de oído: nunca se ofrecen juntas */
  var SAME = { B: 'V', V: 'B', C: 'KQZ', K: 'CQ', Q: 'CK', Z: 'C', G: 'J', J: 'G', I: 'Y', Y: 'I' };

  /* palabras separadas en sílabas para el tambor */
  var SYL = [
    ['sol'], ['tren'], ['flor'],
    ['ca', 'sa'], ['ga', 'to'], ['pa', 'to'], ['lu', 'na'], ['ma', 'no'], ['va', 'ca'], ['o', 'so'], ['que', 'so'], ['glo', 'bo'],
    ['ca', 'ba', 'llo'], ['tor', 'tu', 'ga'], ['ba', 'lle', 'na'], ['ji', 'ra', 'fa'], ['za', 'pa', 'to'], ['na', 'ran', 'ja'], ['es', 'tre', 'lla'],
    ['ma', 'ri', 'po', 'sa'], ['e', 'le', 'fan', 'te'], ['u', 'ni', 'cor', 'nio'], ['za', 'na', 'ho', 'ria']
  ];
  var ITEMS = ['🍎', '🐶', '🐱', '🚗', '🌟', '🐟', '🦆', '🍌', '🐸', '🎈', '🦋', '🍓'];

  /* trazos de cada letra y número en una caja de 100 x 140, en el orden en que se escriben */
  var P_ = ['M22 15V125', 'M22 15H50a29 29 0 0 1 0 58H22'], O_ = 'M50 15A38 55 0 1 0 50.2 15';
  var STROKES = {
    A: ['M50 15L15 125', 'M50 15L85 125', 'M28 85H72'],
    B: ['M22 15V125', 'M22 15H50a27 27 0 0 1 0 54H22', 'M22 69H54a28 28 0 0 1 0 56H22'],
    C: ['M84 36A40 55 0 1 0 84 104'],
    D: ['M22 15V125', 'M22 15H40a45 55 0 0 1 0 110H22'],
    E: ['M22 15V125', 'M22 15H80', 'M22 70H70', 'M22 125H80'],
    F: ['M22 15V125', 'M22 15H80', 'M22 70H70'],
    G: ['M84 36A40 55 0 1 0 84 104V74H56'],
    H: ['M20 15V125', 'M80 15V125', 'M20 70H80'],
    I: ['M50 15V125'],
    J: ['M66 15V95a24 28 0 0 1 -48 0'],
    K: ['M22 15V125', 'M80 15L22 75', 'M40 57L82 125'],
    L: ['M24 15V125H80'],
    M: ['M16 15V125', 'M16 15L50 80L84 15', 'M84 15V125'],
    N: ['M20 15V125', 'M20 15L80 125', 'M80 15V125'],
    Ñ: ['M20 42V125', 'M20 42L80 125', 'M80 42V125', 'M30 22q10 -14 20 -4t20 -4'],
    O: [O_],
    P: P_,
    Q: [O_, 'M58 92L86 128'],
    R: P_.concat('M48 73L82 125'),
    S: ['M80 34C72 10 22 8 22 42C22 74 82 64 82 98C82 134 26 132 18 104'],
    T: ['M14 15H86', 'M50 15V125'],
    U: ['M20 15V85a30 40 0 0 0 60 0V15'],
    V: ['M16 15L50 125L84 15'],
    W: ['M10 15L30 125L50 45L70 125L90 15'],
    X: ['M18 15L82 125', 'M82 15L18 125'],
    Y: ['M16 15L50 70', 'M84 15L50 70V125'],
    Z: ['M18 15H82L18 125H82'],
    1: ['M30 40L54 15V125'],
    2: ['M20 45C20 5 80 5 80 45C80 75 30 100 18 125H82'],
    3: ['M22 28C40 5 78 12 76 42C74 64 56 68 44 68C62 68 82 76 80 98C78 130 34 134 18 108'],
    4: ['M58 15L16 88H84', 'M64 55V125'],
    5: ['M30 15L26 65C50 50 82 62 80 94C78 130 34 132 18 110', 'M30 15H76'],
    6: ['M68 15C40 35 22 65 22 92C22 136 80 136 80 94C80 60 30 58 23 88'],
    7: ['M18 15H82L42 125'],
    8: ['M74 36C66 8 26 10 26 40C26 70 80 68 80 100C80 134 20 134 20 100C20 68 74 70 74 36'],
    9: ['M76 44C76 8 24 8 24 46C24 82 76 80 76 44V125']
  };

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function apples(n) { return n === 1 ? 'una manzana' : WORDS[n] + ' manzanas'; }
  var SAY = {
    good: '¡Muy bien!',
    again: '¡Prueba otra vez!',
    recount: 'Cuenta otra vez. ¡Tú puedes!',
    end: '¡Muy bien! ¡Has ganado cinco estrellas!',
    howMany: '¿Cuántos hay? Toca cada dibujo para contarlos.',
    num: function (n) { return cap(WORDS[n]) + '.'; },
    there: function (n) { return '¡Muy bien! Hay ' + WORDS[n] + '.'; },
    starts: function (w) { return '¿Con qué letra empieza ' + w + '?'; },
    startsBy: function (w, l) { return cap(w) + ' empieza por la ' + LN[l] + '. ¡Muy bien!'; },
    isLetter: function (l) { return 'Esa es la ' + LN[l] + '.'; },
    isNum: function (n) { return 'Ese es el ' + WORDS[n] + '.'; },
    findLetter: function (l) { return 'Busca la letra ' + LN[l] + '.'; },
    findNum: function (n) { return 'Busca el número ' + WORDS[n] + '.'; },
    like: function (w) { return '¿Cuál empieza como ' + w + '?'; },
    word: function (w) { return cap(w) + '.'; },
    same: 'Empiezan igual. ¡Muy bien!',
    differ: 'Empieza distinto. ¡Prueba otra vez!',
    drum: 'Toca el tambor. ¿Cuántas palmadas tiene?',
    syl: function (s) { return cap(s.join(', ')) + '.'; },
    claps: function (n) { return '¡Muy bien! ' + (n === 1 ? 'Una palmada.' : cap(WORDS[n]) + ' palmadas.'); },
    listen: 'Escucha otra vez.',
    put: function (n) { return 'Pon ' + apples(n) + ' en la cesta.'; },
    more: '¿Dónde hay más?',
    less: '¿Dónde hay menos?',
    missing: '¿Qué número falta?',
    miss: function (n) { return '¡Muy bien! Falta el ' + WORDS[n] + '.'; },
    write: function (c) { return LN[c] ? 'Vamos a escribir la ' + LN[c] + '.' : 'Vamos a escribir el ' + WORDS[c] + '.'; }
  };
  /* nombre de archivo de una frase */
  function slug(t) {
    return t.toLowerCase().replace(/ñ/g, 'nh').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function phrases() {
    var out = [], add = function (t) { if (out.indexOf(t) < 0) out.push(t); }, n;
    Object.keys(SAY).forEach(function (k) { if (typeof SAY[k] === 'string') add(SAY[k]); });
    for (n = 1; n <= 10; n++) [SAY.num, SAY.there, SAY.isNum, SAY.findNum, SAY.put, SAY.miss].forEach(function (f) { add(f(n)); });
    for (n = 1; n <= 9; n++) add(SAY.write(n));
    for (n = 1; n <= 4; n++) add(SAY.claps(n));
    Object.keys(LN).forEach(function (l) { [SAY.isLetter, SAY.findLetter, SAY.write].forEach(function (f) { add(f(l)); }); });
    PICS.forEach(function (p) { add(SAY.starts(p[1])); add(SAY.startsBy(p[1], p[0])); add(SAY.like(p[1])); add(SAY.word(p[1])); });
    SYL.forEach(function (s) { add(SAY.syl(s)); });
    return out;
  }
  root.PEQUES = { WORDS: WORDS, LN: LN, ORDER: ORDER, PICS: PICS, SAME: SAME, SYL: SYL, ITEMS: ITEMS, STROKES: STROKES, SAY: SAY, slug: slug, phrases: phrases };
  if (typeof module !== 'undefined' && require.main === module)
    phrases().forEach(function (t) { console.log(slug(t) + '\t' + t); });
})(typeof window !== 'undefined' ? window : globalThis);
