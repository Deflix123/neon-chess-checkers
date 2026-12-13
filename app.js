import {Chess} from './vendor/chess.js';
import {initialBoard, copyBoard, legalTurns, applyStep, applyTurn, other} from './checkers.js';
import {newSolitaire, draw as solDraw, move as solMove, won as solWon, clone as solClone, findHint as findSolHint, SUITS} from './solitaire.js';
import {SUDOKU_LEVELS, isSudokuSolved, sudokuPeers} from './sudoku.js';

const $ = s => document.querySelector(s);
const boardEl=$('#board');
const state={game:'chess',level:'medium',human:'w',savedHuman:'w',puzzleIndex:0,puzzleLevel:1,solTable:'forest',solBack:'violet',sudokuLevel:'beginner',sudoku:null,clockChoice:0,clock:null,puzzleTree:null,puzzleRemaining:1,pendingPuzzleReply:null,credited:false,kingQuiet:0,materialGroup:0,materialClock:0,domKey:'',domMoves:0,roadKey:'',roadMoves:0,checkersMoveStart:null,solitaire:null,solSelected:null,solHintTarget:null,undos:[],palette:'violet',style:'classic',chess:new Chess(),checkers:initialBoard(),turn:'w',selected:null,paths:null,stepIndex:0,taken:[],last:[],busy:false,over:false,serial:0,quiet:0,positions:new Map(),epNotice:null};
const puzzles=[
 '7r/N3b3/7n/1p3Q2/2p4k/4PK1P/1nP3P1/R1B1R3 w - - 1 26',
 'r1b1k1nr/p1p3pp/2pbp3/5p2/8/RPP2PPP/3NP3/2BQKB1R b Kkq - 0 11',
 'r1bnk3/1pB2p2/p4p2/8/7P/NPP1K3/P3P1B1/1R1Q3R w - - 1 25',
 '1n6/8/r1p5/2Kp1k2/8/8/8/b1b5 b - - 3 61',
 '2n2k2/2p2p1R/5Pp1/3P4/1p1P4/1P6/6r1/3K4 w - - 1 46',
 '5b1r/rpp1p2p/7n/p6b/3qkP1P/8/PPK1N1P1/R1B4R b - - 2 19',
 'rnb1k2r/pp1p1p1p/3p3n/6B1/P7/2Q5/4PPPP/R3KBNR w KQkq - 1 12',
 '8/6k1/1p6/2n5/3r4/4K3/8/5q2 b - - 0 51',
 '1r3Qn1/p1p1p1pr/7p/p7/1n2k1P1/4P3/3PK2P/R1B3R1 w - - 1 25',
 '8/6p1/2k5/2r3Pp/P4P2/5K1P/2br4/2B5 b - - 2 36',
 'k7/2P5/K7/8/8/8/8/8 w - - 0 1'
];
const puzzleSets={1:puzzles.map(fen=>({fen,mate:1})),...{"2":[{"fen":"8/8/8/8/4Q3/7k/8/6K1 w - - 0 1","mate":2,"tree":{"g1f2":{"reply":"h3h2","next":{"e4h7":{"mate":true},"e4h4":{"mate":true},"e4g2":{"mate":true}}}}},{"fen":"3Q4/8/8/8/2K5/8/8/k7 w - - 0 1","mate":2,"tree":{"c4b3":{"reply":"a1b1","next":{"d8d1":{"mate":true}}}}},{"fen":"4Q3/8/8/8/2K5/8/8/1k6 w - - 0 1","mate":2,"tree":{"c4b3":{"reply":"b1c1","next":{"e8e1":{"mate":true}}}}},{"fen":"8/1Q6/8/8/7k/4K3/8/8 w - - 0 1","mate":2,"tree":{"e3f4":{"reply":"h4h5","next":{"b7h7":{"mate":true}}}}},{"fen":"6k1/8/8/4K3/7Q/8/8/8 w - - 0 1","mate":2,"tree":{"e5f6":{"reply":"g8f8","next":{"h4h8":{"mate":true}}}}},{"fen":"8/8/8/8/8/4K3/7k/2Q5 w - - 0 1","mate":2,"tree":{"e3f3":{"reply":"h2h3","next":{"c1h6":{"mate":true},"c1h1":{"mate":true}}}}},{"fen":"6k1/8/7K/4q3/8/8/8/8 b - - 0 1","mate":2,"tree":{"g8f7":{"reply":"h6h7","next":{"e5h2":{"mate":true},"e5h5":{"mate":true},"e5g7":{"mate":true}}}}},{"fen":"K7/8/8/2k5/8/8/8/3q4 b - - 0 1","mate":2,"tree":{"c5b6":{"reply":"a8b8","next":{"d1d8":{"mate":true}}}}},{"fen":"1K6/8/8/2k5/8/8/8/4q3 b - - 0 1","mate":2,"tree":{"c5b6":{"reply":"b8c8","next":{"e1e8":{"mate":true}}}}},{"fen":"8/8/4k3/7K/8/8/1q6/8 b - - 0 1","mate":2,"tree":{"e6f5":{"reply":"h5h4","next":{"b2h2":{"mate":true}}}}},{"fen":"8/8/8/7q/4k3/8/8/6K1 b - - 0 1","mate":2,"tree":{"e4f3":{"reply":"g1f1","next":{"h5h1":{"mate":true}}}}},{"fen":"2q5/7K/4k3/8/8/8/8/8 b - - 0 1","mate":2,"tree":{"e6f6":{"reply":"h7h6","next":{"c8h3":{"mate":true},"c8h8":{"mate":true}}}}}],"3":[{"fen":"8/8/8/8/8/1K6/7Q/5k2 w - - 0 1","mate":3,"tree":{"b3c3":{"reply":"f1e1","next":{"h2g2":{"reply":"e1d1","next":{"g2f1":{"mate":true},"g2d2":{"mate":true}}}}}}},{"fen":"2k5/Q7/8/8/3K4/8/8/8 w - - 0 1","mate":3,"tree":{"d4c5":{"reply":"c8d8","next":{"c5d6":{"reply":"d8e8","next":{"a7e7":{"mate":true}}}}},"d4d5":{"reply":"c8d8","next":{"d5d6":{"reply":"d8e8","next":{"a7e7":{"mate":true}}}}},"d4e5":{"reply":"c8d8","next":{"e5d6":{"reply":"d8e8","next":{"a7e7":{"mate":true}}}}}}},{"fen":"k7/8/8/2K5/5Q2/8/8/8 w - - 0 1","mate":3,"tree":{"c5c6":{"reply":"a8a7","next":{"c6c7":{"reply":"a7a8","next":{"f4a4":{"mate":true}}},"f4c7":{"reply":"a7a8","next":{"c7b7":{"mate":true}}},"f4f7":{"reply":"a7a8","next":{"f7b7":{"mate":true}}},"f4f8":{"reply":"a7a6","next":{"f8a3":{"mate":true},"f8a8":{"mate":true}}},"f4b4":{"reply":"a7a8","next":{"b4b7":{"mate":true}}}}},"f4f7":{"reply":"a8b8","next":{"c5b6":{"reply":"b8c8","next":{"f7e8":{"mate":true},"f7c7":{"mate":true}}},"c5c6":{"reply":"b8c8","next":{"f7e8":{"mate":true},"f7f8":{"mate":true},"f7g8":{"mate":true},"f7c7":{"mate":true}}}}},"f4b4":{"reply":"a8a7","next":{"c5c6":{"reply":"a7a8","next":{"b4b7":{"mate":true}}}}}}},{"fen":"8/8/8/2Q5/8/4K1k1/8/8 w - - 0 1","mate":3,"tree":{"c5g5":{"reply":"g3h3","next":{"e3f3":{"reply":"h3h2","next":{"g5g2":{"mate":true}}},"e3f2":{"reply":"h3h2","next":{"g5h6":{"mate":true},"g5h5":{"mate":true},"g5h4":{"mate":true},"g5g2":{"mate":true}}}}}}},{"fen":"8/8/3Q4/8/1K6/8/8/1k6 w - - 0 1","mate":3,"tree":{"d6h2":{"reply":"b1c1","next":{"b4c3":{"reply":"c1d1","next":{"h2d2":{"mate":true}}}}},"d6d2":{"reply":"b1a1","next":{"b4c3":{"reply":"a1b1","next":{"d2b2":{"mate":true}}},"b4b3":{"reply":"a1b1","next":{"d2e1":{"mate":true},"d2d1":{"mate":true},"d2b2":{"mate":true}}},"b4a3":{"reply":"a1b1","next":{"d2d1":{"mate":true},"d2b2":{"mate":true}}}}},"b4c3":{"reply":"b1a2","next":{"d6b8":{"reply":"a2a3","next":{"b8b3":{"mate":true},"b8a7":{"mate":true},"b8a8":{"mate":true}}},"d6d1":{"reply":"a2a3","next":{"d1b3":{"mate":true},"d1a1":{"mate":true}}},"d6b4":{"reply":"a2a1","next":{"b4b2":{"mate":true}}},"d6b6":{"reply":"a2a3","next":{"b6a7":{"mate":true},"b6b3":{"mate":true},"b6a5":{"mate":true},"b6a6":{"mate":true}}},"c3c2":{"reply":"a2a1","next":{"d6a3":{"mate":true},"d6a6":{"mate":true}}}}},"b4b3":{"reply":"b1c1","next":{"d6d7":{"reply":"c1b1","next":{"d7d1":{"mate":true}}},"d6d8":{"reply":"c1b1","next":{"d8d1":{"mate":true}}},"d6d5":{"reply":"c1b1","next":{"d5h1":{"mate":true},"d5d1":{"mate":true}}},"d6d4":{"reply":"c1b1","next":{"d4g1":{"mate":true},"d4d1":{"mate":true},"d4b2":{"mate":true}}}}}}},{"fen":"8/4Q3/8/1k6/8/2K5/8/8 w - - 0 1","mate":3,"tree":{"e7d6":{"reply":"b5a5","next":{"c3c4":{"reply":"a5a4","next":{"d6b4":{"mate":true},"d6a6":{"mate":true}}}}}}},{"fen":"5K2/7q/1k6/8/8/8/8/8 b - - 0 1","mate":3,"tree":{"b6c6":{"reply":"f8e8","next":{"h7g7":{"reply":"e8d8","next":{"g7f8":{"mate":true},"g7d7":{"mate":true}}}}}}},{"fen":"8/8/8/3k4/8/8/q7/2K5 b - - 0 1","mate":3,"tree":{"d5c4":{"reply":"c1d1","next":{"c4d3":{"reply":"d1e1","next":{"a2e2":{"mate":true}}}}},"d5d4":{"reply":"c1d1","next":{"d4d3":{"reply":"d1e1","next":{"a2e2":{"mate":true}}}}},"d5e4":{"reply":"c1d1","next":{"e4d3":{"reply":"d1e1","next":{"a2e2":{"mate":true}}}}}}},{"fen":"8/8/8/5q2/2k5/8/8/K7 b - - 0 1","mate":3,"tree":{"c4c3":{"reply":"a1a2","next":{"c3c2":{"reply":"a2a1","next":{"f5a5":{"mate":true}}},"f5c2":{"reply":"a2a1","next":{"c2b2":{"mate":true}}},"f5f2":{"reply":"a2a1","next":{"f2b2":{"mate":true}}},"f5f1":{"reply":"a2a3","next":{"f1a6":{"mate":true},"f1a1":{"mate":true}}},"f5b5":{"reply":"a2a1","next":{"b5b2":{"mate":true}}}}},"f5f2":{"reply":"a1b1","next":{"c4b3":{"reply":"b1c1","next":{"f2e1":{"mate":true},"f2c2":{"mate":true}}},"c4c3":{"reply":"b1c1","next":{"f2e1":{"mate":true},"f2f1":{"mate":true},"f2g1":{"mate":true},"f2c2":{"mate":true}}}}},"f5b5":{"reply":"a1a2","next":{"c4c3":{"reply":"a2a1","next":{"b5b2":{"mate":true}}}}}}},{"fen":"8/8/4k1K1/8/2q5/8/8/8 b - - 0 1","mate":3,"tree":{"c4g4":{"reply":"g6h6","next":{"e6f6":{"reply":"h6h7","next":{"g4g7":{"mate":true}}},"e6f7":{"reply":"h6h7","next":{"g4h3":{"mate":true},"g4h4":{"mate":true},"g4h5":{"mate":true},"g4g7":{"mate":true}}}}}}},{"fen":"1K6/8/8/1k6/8/3q4/8/8 b - - 0 1","mate":3,"tree":{"d3h7":{"reply":"b8c8","next":{"b5c6":{"reply":"c8d8","next":{"h7d7":{"mate":true}}}}},"d3d7":{"reply":"b8a8","next":{"b5c6":{"reply":"a8b8","next":{"d7b7":{"mate":true}}},"b5b6":{"reply":"a8b8","next":{"d7e8":{"mate":true},"d7d8":{"mate":true},"d7b7":{"mate":true}}},"b5a6":{"reply":"a8b8","next":{"d7d8":{"mate":true},"d7b7":{"mate":true}}}}},"b5c6":{"reply":"b8a7","next":{"d3b1":{"reply":"a7a6","next":{"b1b6":{"mate":true},"b1a2":{"mate":true},"b1a1":{"mate":true}}},"d3d8":{"reply":"a7a6","next":{"d8b6":{"mate":true},"d8a8":{"mate":true}}},"d3b5":{"reply":"a7a8","next":{"b5b7":{"mate":true}}},"d3b3":{"reply":"a7a6","next":{"b3a2":{"mate":true},"b3b6":{"mate":true},"b3a4":{"mate":true},"b3a3":{"mate":true}}},"c6c7":{"reply":"a7a8","next":{"d3a6":{"mate":true},"d3a3":{"mate":true}}}}},"b5b6":{"reply":"b8c8","next":{"d3d2":{"reply":"c8b8","next":{"d2d8":{"mate":true}}},"d3d1":{"reply":"c8b8","next":{"d1d8":{"mate":true}}},"d3d4":{"reply":"c8b8","next":{"d4h8":{"mate":true},"d4d8":{"mate":true}}},"d3d5":{"reply":"c8b8","next":{"d5g8":{"mate":true},"d5d8":{"mate":true},"d5b7":{"mate":true}}}}}}},{"fen":"8/8/2k5/8/1K6/8/4q3/8 b - - 0 1","mate":3,"tree":{"e2d3":{"reply":"b4a4","next":{"c6c5":{"reply":"a4a5","next":{"d3b5":{"mate":true},"d3a3":{"mate":true}}}}}}}]}};
const activePuzzles=()=>puzzleSets[state.puzzleLevel]||puzzleSets[1];
const activePuzzle=()=>activePuzzles()[state.puzzleIndex];
const isChess=()=>state.game==='chess'||state.game==='puzzle';
const names={easy:'Лёгкий',medium:'Средний',hard:'Сложный'};
const hints={easy:'Идеально для знакомства с игрой.',medium:'Идеально, чтобы размяться и подумать.',hard:'Бот будет продумывать ходы наперёд.'};
const glyph={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};
const files='abcdefgh';
const pos=(r,c)=>files[c]+(8-r);
const variant=()=>state.game==='russian'?'russian':'english';
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
function setStatus(title,detail){$('#status-title').textContent=title;$('#status-detail').textContent=detail;}
function palette(){const colors={violet:['#e4d9ef','#6c508f'],aqua:['#d8ece7','#3d807d'],sunset:['#f4dfd9','#aa607e'],forest:['#e4e8d0','#537856'],wood:['#f2dfc4','#94623e'],midnight:['#cbdced','#31476e']}[state.palette];boardEl.style.setProperty('--light',colors[0]);boardEl.style.setProperty('--dark',colors[1]);boardEl.className='board piece-style-'+state.style;}
function updateLabels(){
  $('#game-title').innerHTML=(state.game==='sudoku'?'Судоку':state.game==='solitaire'?'Пасьянс «Косынка»':state.game==='puzzle'?'Головоломки':state.game==='chess'?'Шахматы':state.game==='russian'?'Русские шашки':'Английские шашки')+' <span>✦</span>';
  $('#human-sub').textContent=state.game==='sudoku'?'Заполни пустые клетки':state.game==='solitaire'?'Собери все четыре масти':'Играешь '+(state.human==='w'?'белыми':'чёрными');
  const puzzle=state.game==='puzzle',solitaire=state.game==='solitaire',sudokuMode=state.game==='sudoku';
  $('#opponent-name').textContent=sudokuMode?'Логическая головоломка':solitaire?'Пасьянс для одного':puzzle?'Шахматная задача':'Неоновый бот';
  $('#opponent-tag').textContent=sudokuMode?'9 × 9':solitaire?'КОСЫНКА':puzzle?'МАТ В '+state.puzzleLevel:'БОТ';
  $('#bot-sub').textContent=sudokuMode?(SUDOKU_LEVELS.find(x=>x.id===state.sudokuLevel)?.label||'Судоку'):solitaire?'Раздача по одной карте':puzzle?'Найди мат в '+state.puzzleLevel+' '+(state.puzzleLevel===1?'ход':'хода'):names[state.level]+' уровень · '+(state.human==='w'?'чёрные':'белые');
  $('#offer-draw').hidden=state.game!=='russian'&&state.game!=='checkers';$('#claim-repetition').hidden=state.game!=='russian';$('#difficulty-group').hidden=puzzle||solitaire||sudokuMode;$('#color-group').hidden=puzzle||solitaire||sudokuMode;$('#style-group').hidden=sudokuMode;$('#clock-group').hidden=state.game!=='chess';$('#history-panel').hidden=state.game!=='chess';$('#puzzle-controls').hidden=!puzzle;$('#solitaire-controls').hidden=!solitaire;$('#sudoku-controls').hidden=!sudokuMode;$('#sudoku-level').value=state.sudokuLevel;
  $('#puzzle-count').textContent='Задача '+(state.puzzleIndex+1)+' из '+activePuzzles().length;$('#puzzle-goal').textContent='Поставь мат в '+state.puzzleLevel+' '+(state.puzzleLevel===1?'ход':'хода');$('#puzzle-level').value=String(state.puzzleLevel);
  $('#new-game span:first-child').textContent=puzzle?'Начать задачу заново':'Новая игра';
  $('#restart-note').textContent=sudokuMode?'Новая игра создаст другую головоломку.':solitaire?'Новая игра перемешает и раздаст карты заново.':puzzle?'Цвет и положение фигур заданы условием задачи.':'Смена игры, цвета или уровня начнёт новую партию.';
  $('#difficulty-hint').textContent=hints[state.level];
  $('#rules-note').textContent=state.game==='sudoku'?'Заполни каждую строку, столбец и квадрат 3 × 3 цифрами от 1 до 9 без повторов.':state.game==='solitaire'?'Нажми на карту, затем на стопку. Открой колоду, нажав на рубашку.':state.game==='puzzle'?'Найди форсированный мат за указанное количество ходов. Неверный ход можно попробовать снова.':state.game==='chess'?'Нажми на фигуру, затем на подсвеченную клетку. При превращении пешки можно выбрать фигуру.':state.game==='russian'?'Русские шашки: простые бьют назад, дамки ходят по всей диагонали.':'Английские шашки: взятие обязательно, а дамка ходит на одну клетку.';
  document.querySelectorAll('[data-game]').forEach(b=>b.classList.toggle('active',b.dataset.game===state.game));
  document.querySelectorAll('#difficulty button').forEach(b=>b.classList.toggle('active',b.dataset.value===state.level));
  document.querySelectorAll('#color button').forEach(b=>b.classList.toggle('active',b.dataset.value===(state.human==='w'?'white':'black')));
  document.querySelectorAll('#palette button').forEach(b=>b.classList.toggle('active',b.dataset.value===state.palette));
  $('#piece-style').value=state.style;$('#sol-table-style').value=state.solTable||'forest';$('#sol-card-back').value=state.solBack||'violet';$('#clock-choice').value=String(state.clockChoice||0); palette();
}
// Motion is visual only: rules and state are committed before animation starts.
let pendingBoardMotions=[],pendingSolMotion='',runningMotions=new Set();
const reducedMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function stopMotions(){for(const animation of runningMotions)animation.cancel();runningMotions.clear();pendingBoardMotions=[];pendingSolMotion='';}
function playMotion(element,keyframes,duration){
 if(reducedMotion()||typeof element.animate!=='function')return;
 const oldZ=element.style.zIndex;element.style.zIndex='8';
 const animation=element.animate(keyframes,{duration,easing:'ease-in-out'});runningMotions.add(animation);
 const cleanup=()=>{element.style.zIndex=oldZ;runningMotions.delete(animation);};animation.finished.then(cleanup,cleanup);
}
const boardCoord=square=>[8-Number(square[1]),files.indexOf(square[0])];
function queueBoardMotion(from,path,returnToStart=false){pendingBoardMotions.push({from:[...from],path:path.map(square=>[...square]),returnToStart});}
function queueChessMotion(move){
 const from=boardCoord(move.from),to=boardCoord(move.to);queueBoardMotion(from,[to]);
 if(move.piece==='k'&&Math.abs(to[1]-from[1])===2){const kingside=to[1]>from[1];queueBoardMotion([from[0],kingside?7:0],[[from[0],kingside?5:3]]);}
}
function captureBoardRects(){const rects=new Map();for(const square of boardEl.querySelectorAll('.square'))rects.set(square.dataset.pos,square.getBoundingClientRect());return rects;}
function runBoardMotions(oldRects){
 const motions=pendingBoardMotions;pendingBoardMotions=[];
 for(const motion of motions){
  const end=motion.returnToStart?motion.from:motion.path.at(-1);const target=boardEl.querySelector('[data-pos="'+pos(...end)+'"]');const piece=target?.querySelector('.piece, .checker');const finalRect=target?.getBoundingClientRect();
  if(!piece||!finalRect)continue;
  const frames=[motion.from,...motion.path,...(motion.returnToStart?[motion.from]:[])].map(square=>oldRects.get(pos(...square))).filter(Boolean).map(rect=>({transform:`translate(${rect.left-finalRect.left}px, ${rect.top-finalRect.top}px)`}));
  if(frames.length>1)playMotion(piece,frames,Math.min(1250,340+Math.max(0,frames.length-2)*240));
 }
}
function captureCardRects(){const cards=new Map();for(const card of $('#solitaire').querySelectorAll('[data-card-id]'))cards.set(card.dataset.cardId,{rect:card.getBoundingClientRect(),back:card.classList.contains('card-back')});const waste=$('#solitaire .sol-top')?.children[1];return {cards,waste:waste?.getBoundingClientRect()};}
function runCardMotions(before,kind){
 const root=$('#solitaire');for(const card of root.querySelectorAll('[data-card-id]')){
  const old=before.cards.get(card.dataset.cardId),rect=card.getBoundingClientRect();let origin=old?.rect;
  if(!origin&&kind==='recycle'&&card===root.querySelector('.sol-top > :first-child'))origin=before.waste;
  if(!origin)continue;const dx=origin.left-rect.left,dy=origin.top-rect.top,flipped=old&&old.back!==card.classList.contains('card-back');
  if(Math.abs(dx)>1||Math.abs(dy)>1)playMotion(card,[{transform:`translate(${dx}px, ${dy}px)`},{transform:'translate(0, 0)'}],340);
  else if(flipped)playMotion(card,[{transform:'scaleX(.1)',opacity:.7},{transform:'scaleX(1)',opacity:1}],260);
 }
}
const suitSymbol={c:'♣',d:'♦',h:'♥',s:'♠'};
const suitName={c:'треф',d:'бубен',h:'червей',s:'пик'};
const cardName=card=>({1:'Туз',11:'Валет',12:'Дама',13:'Король'}[card.rank]||String(card.rank))+' '+suitName[card.suit];
const rankName=card=>({1:'A',11:'J',12:'Q',13:'K'}[card.rank]||String(card.rank));
function cardButton(card,label){const b=document.createElement('button');b.type='button';if(card.suit&&card.rank)b.dataset.cardId=card.suit+card.rank;b.className='playing-card'+(card.up?(card.suit==='h'||card.suit==='d'?' red-card':''):' card-back');b.setAttribute('aria-label',card.up?cardName(card)+(label?' · '+label:''):'Закрытая карта');if(card.up){b.textContent=rankName(card)+suitSymbol[card.suit];b.dataset.suit=suitSymbol[card.suit];}return b;}
function slot(label,text){const b=document.createElement('button');b.type='button';b.className='sol-slot';b.setAttribute('aria-label',label);b.title=label;b.textContent=text||'';return b;}
function attemptSolMove(to){
 if(!state.solSelected||state.over)return false;
 rememberUndo();const success=solMove(state.solitaire,state.solSelected,to);
 if(!success){state.undos.pop();setStatus('Такой ход невозможен','Проверь масть, цвет и достоинство карт.');render();return false;}
 pendingSolMotion='move';playGameSound();state.solSelected=null;state.solHintTarget=null;if(solWon(state.solitaire)){recordWin('solitaire');state.over=true;setStatus('Пасьянс собран!','Все четыре масти на своих местах.');}else setStatus('Отличный ход','Продолжай собирать карты по мастям.');render();return true;
}
function selectSol(source){state.solHintTarget=null;state.solSelected=source;setStatus('Карта выбрана','Теперь нажми на стопку назначения.');render();}
function renderSolitaire(){
 const root=$('#solitaire'),game=state.solitaire;root.dataset.table=state.solTable||'forest';root.dataset.back=state.solBack||'violet';root.innerHTML='';
 const label=document.createElement('p');label.className='sol-label';label.textContent='КОЛОДА · ОТКРЫТАЯ КАРТА                    ДОМА ПО МАСТЯМ';root.appendChild(label);
 const top=document.createElement('div');top.className='sol-top';
 const stock=game.stock.length?cardButton(game.stock.at(-1),''):slot('Перевернуть колоду','↻');stock.setAttribute('aria-label',game.stock.length?'Взять карту из колоды, осталось '+game.stock.length:'Перевернуть колоду');
 if(game.stock.length){const count=document.createElement('span');count.className='sol-stock-count';count.textContent=game.stock.length;stock.appendChild(count);}
 stock.addEventListener('click',()=>{if(state.over)return;rememberUndo();const action=game.stock.length?'draw':'recycle';if(!solDraw(game)){state.undos.pop();setStatus('Колода пуста','Карт для переворота больше нет.');}else {pendingSolMotion=action;playGameSound();setStatus('Карта открыта','Выбери карту и стопку назначения.');}state.solSelected=null;state.solHintTarget=null;render();});top.appendChild(stock);
 const waste=game.waste.at(-1);const wasteEl=waste?cardButton(waste,'открытая карта'):slot('Открытая карта пуста','');if(waste)wasteEl.dataset.dragSource=JSON.stringify({type:'waste'});if(state.solSelected?.type==='waste')wasteEl.classList.add('selected-card');wasteEl.addEventListener('click',()=>{if(!state.over&&waste)selectSol({type:'waste'});});top.appendChild(wasteEl);
 const spacer=document.createElement('div');top.appendChild(spacer);
 game.foundation.forEach((pile,column)=>{const card=pile.at(-1),button=card?cardButton(card,'дом '+suitName[SUITS[column]]):slot('Дом '+suitName[SUITS[column]],suitSymbol[SUITS[column]]);button.dataset.dropFoundation=column;if(state.solHintTarget?.type==='foundation'&&state.solHintTarget.column===column)button.classList.add('card-hint');if(card)button.dataset.dragSource=JSON.stringify({type:'foundation',column});if(state.solSelected?.type==='foundation'&&state.solSelected.column===column)button.classList.add('selected-card');button.addEventListener('click',()=>{if(state.over)return;if(state.solSelected){if(state.solSelected.type==='foundation'&&state.solSelected.column===column){state.solSelected=null;render();}else attemptSolMove({type:'foundation',column});}else if(card)selectSol({type:'foundation',column});});top.appendChild(button);});root.appendChild(top);
 const table=document.createElement('div');table.className='sol-tableau';game.tableau.forEach((pile,column)=>{const el=document.createElement('div');el.className='sol-column';el.dataset.dropColumn=column;if(state.solHintTarget?.type==='tableau'&&state.solHintTarget.column===column)el.classList.add('hint-column');if(!pile.length){const empty=slot('Пустой столбец '+(column+1),'＋');empty.addEventListener('click',()=>attemptSolMove({type:'tableau',column}));el.appendChild(empty);}pile.forEach((card,index)=>{const b=cardButton(card,'столбец '+(column+1));if(card.up)b.dataset.dragSource=JSON.stringify({type:'tableau',column,index});if(state.solSelected?.type==='tableau'&&state.solSelected.column===column&&index>=state.solSelected.index)b.classList.add('selected-card');b.addEventListener('click',()=>{if(state.over||!card.up)return;if(state.solSelected){if(state.solSelected.type==='tableau'&&state.solSelected.column===column){selectSol({type:'tableau',column,index});}else attemptSolMove({type:'tableau',column});}else selectSol({type:'tableau',column,index});});el.appendChild(b);});table.appendChild(el);});root.appendChild(table);
}
let sudokuFlash=null;
let sudokuWorker=null,sudokuGenerating=false,sudokuReturnGame='chess',sudokuPreviousLevel=null;
function stopSudokuGeneration(restoreLevel=true){
 if(!sudokuGenerating)return;const worker=sudokuWorker;sudokuWorker=null;sudokuGenerating=false;if(worker)worker.terminate();
 if(restoreLevel&&sudokuPreviousLevel)state.sudokuLevel=sudokuPreviousLevel;sudokuPreviousLevel=null;
 $('#sudoku-generation').hidden=true;$('#sudoku-level').disabled=false;$('#restart').disabled=false;$('#new-game').disabled=false;
 if(state.sudoku)state.sudoku.lastTick=Date.now();
}
function cancelSudokuGeneration(){
 if(!sudokuGenerating)return;stopSudokuGeneration();if(!state.sudoku){switchGame(sudokuReturnGame);return;}
 updateLabels();setStatus('Создание отменено','Прежняя головоломка сохранена.');render();
}
$('#sudoku-generation-cancel').addEventListener('click',cancelSudokuGeneration);
function generateSudoku(){
 if(sudokuGenerating)return;if(state.sudoku&&!state.over)syncSudoku(true,true);
 sudokuPreviousLevel=state.sudoku?.level||state.sudokuLevel;sudokuGenerating=true;$('#sudoku-generation').hidden=false;$('#sudoku-generation-detail').textContent='Проверяем единственность решения…';
 $('#sudoku-level').disabled=true;$('#restart').disabled=true;$('#new-game').disabled=true;updateLabels();setStatus('Создаём судоку','Проверяем, чтобы у головоломки было единственное решение.');render();
 try{
  const worker=new Worker(new URL('./sudoku-worker.js',import.meta.url),{type:'module'});sudokuWorker=worker;
  worker.onmessage=event=>{if(worker!==sudokuWorker||!sudokuGenerating||state.game!=='sudoku')return;const data=event.data;
   if(data.type==='progress'){if(data.attempt>1)$('#sudoku-generation-detail').textContent='Ищем подходящую головоломку: попытка '+data.attempt+'…';return;}
   if(data.type==='error'){sudokuGenerationError();return;}
   if(data.type==='ready'){const game=data.game;stopSudokuGeneration(false);game.lastTick=Date.now();restart(game);}
  };
  worker.onerror=event=>{event.preventDefault();if(worker===sudokuWorker)sudokuGenerationError();};worker.postMessage({level:state.sudokuLevel,previous:state.sudoku?.puzzle||null});
 }catch(error){sudokuGenerationError();}
}
function sudokuGenerationError(){stopSudokuGeneration();if(state.sudoku){updateLabels();setStatus('Не удалось создать судоку','Предыдущая игра сохранена. Попробуй ещё раз.');render();}else{switchGame(sudokuReturnGame);setStatus('Не удалось создать судоку','Обнови страницу и попробуй снова.');}}

function sudokuLevelName(id){return SUDOKU_LEVELS.find(level=>level.id===id)?.label||'Судоку';}
function formatSudokuTime(ms){const total=Math.floor(Math.max(0,ms)/1000),hours=Math.floor(total/3600),minutes=Math.floor(total%3600/60),seconds=total%60;return hours?hours+':'+String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0'):String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0');}
function showSudokuMeta(){if(state.game!=='sudoku'||!state.sudoku)return;$('#sudoku-time').textContent='◷ '+formatSudokuTime(state.sudoku.elapsedMs);$('#sudoku-errors').textContent='Ошибки: '+state.sudoku.errors+' / 3';$('#sudoku-hints-count').textContent='Подсказки: '+state.sudoku.hints+' / 3';}
function renderSudoku(){
 const game=state.sudoku,root=$('#sudoku-board');root.innerHTML='';if(!game)return;const selected=game.selected;showSudokuMeta();
 for(let index=0;index<81;index++){
  const row=Math.floor(index/9),col=index%9,value=game.grid[index],given=!!game.puzzle[index];const cell=document.createElement('button');cell.type='button';cell.className='sudoku-cell';cell.setAttribute('role','gridcell');cell.dataset.sudokuIndex=index;
  if(col%3===2&&col!==8)cell.classList.add('box-right');if(row%3===2&&row!==8)cell.classList.add('box-bottom');
  if(given)cell.classList.add('given');else if(value)cell.classList.add('entry');if(value&&!given&&value!==game.solution[index])cell.classList.add('wrong');
  if(selected!==null){const sr=Math.floor(selected/9),sc=selected%9;if(row===sr||col===sc||(Math.floor(row/3)===Math.floor(sr/3)&&Math.floor(col/3)===Math.floor(sc/3)))cell.classList.add('related');if(value&&value===game.grid[selected])cell.classList.add('same-value');if(index===selected)cell.classList.add('selected-cell');}
  cell.setAttribute('aria-selected',String(index===selected));cell.setAttribute('aria-label','Строка '+(row+1)+', столбец '+(col+1)+': '+(value?value+(given?', исходная цифра':value!==game.solution[index]?', ошибка':''):'пусто'));
  if(value){const digit=document.createElement('span');digit.textContent=value;if(index===sudokuFlash)digit.className='sudoku-new-value';cell.appendChild(digit);}
  else if(game.notes[index]){const notes=document.createElement('span');notes.className='sudoku-notes-grid';notes.setAttribute('aria-label','Заметки');for(let n=1;n<=9;n++){const mark=document.createElement('span');mark.textContent=game.notes[index]&(1<<(n-1))?n:'';notes.appendChild(mark);}cell.appendChild(notes);}
  cell.addEventListener('click',()=>{if(state.over)return;game.selected=index;if(given)setStatus('Исходная цифра','Эту клетку менять нельзя. Выбери пустую клетку.');else setStatus('Клетка выбрана','Введи цифру или включи заметки.');render();});root.appendChild(cell);
 }
 sudokuFlash=null;$('#sudoku-hint').disabled=state.over||game.hints>=3;$('#sudoku-hint').title=game.hints>=3?'Все три подсказки использованы':'Показать правильную цифру';$('#sudoku-notes').setAttribute('aria-pressed',String(game.noteMode));$('#sudoku-notes').textContent='✎ Заметки: '+(game.noteMode?'вкл.':'выкл.');
}
function pruneSudokuNotes(index,value){const mask=~(1<<(value-1));for(const peer of sudokuPeers(index))state.sudoku.notes[peer]&=mask;}
function checkSudokuComplete(){if(!isSudokuSolved(state.sudoku))return false;syncSudoku(true,true);recordSudokuSolved();state.over=true;setStatus('Судоку решено!','Отличная работа! Результат добавлен в статистику.');return true;}
function sudokuInput(number){
 if(state.game!=='sudoku'||state.over||sudokuGenerating||!state.sudoku)return;const game=state.sudoku,index=game.selected;
 if(index===null){setStatus('Выбери клетку','Сначала нажми на пустую клетку.');render();return;}
 if(game.puzzle[index]){setStatus('Исходная цифра','Эту клетку менять нельзя.');render();return;}
 if(game.noteMode){if(game.grid[index]){setStatus('Нужна пустая клетка','Сначала сотри цифру, чтобы сделать заметку.');render();return;}rememberUndo();game.notes[index]^=1<<(number-1);game.moves++;playGameSound();setStatus('Заметка сохранена','Можно добавить другие варианты.');render();return;}
 if(game.grid[index]===number)return;rememberUndo();game.grid[index]=number;game.notes[index]=0;game.moves++;sudokuFlash=index;
 if(number!==game.solution[index]){game.errors++;recordSudokuMetric('errors');if(game.errors>=3){finishSudokuLost();playGameSound();render();return;}setStatus('Цифра не подходит','Ошибка отмечена цветом. Осталось ошибок: '+(3-game.errors)+'.');}
 else{pruneSudokuNotes(index,number);setStatus('Цифра поставлена','Продолжай заполнять поле.');}
 playGameSound();checkSudokuComplete();render();
}
function eraseSudoku(){
 if(state.game!=='sudoku'||state.over||sudokuGenerating||!state.sudoku)return;const game=state.sudoku,index=game.selected;if(index===null||game.puzzle[index]){setStatus('Выбери свою клетку','Исходные цифры стирать нельзя.');render();return;}if(!game.grid[index]&&!game.notes[index])return;
 rememberUndo();game.grid[index]=0;game.notes[index]=0;game.moves++;playGameSound();setStatus('Клетка очищена','Можно ввести другую цифру.');render();
}
function hintSudoku(){
 if(state.game!=='sudoku'||state.over||sudokuGenerating||!state.sudoku)return;const game=state.sudoku;if(game.hints>=3){setStatus('Подсказки закончились','За одну партию можно использовать только три подсказки.');render();return;}let index=game.selected;
 if(index!==null&&game.puzzle[index]){setStatus('Выбери пустую клетку','Подсказка не меняет исходные цифры.');render();return;}
 if(index===null)index=game.grid.findIndex((value,i)=>!game.puzzle[i]&&value!==game.solution[i]);
 if(index<0||game.grid[index]===game.solution[index]){setStatus('Эта клетка уже верна','Выбери пустую или неверную клетку.');render();return;}
 rememberUndo();game.selected=index;game.grid[index]=game.solution[index];game.notes[index]=0;game.hints++;game.moves++;recordSudokuMetric('hints');pruneSudokuNotes(index,game.grid[index]);sudokuFlash=index;playGameSound();setStatus('Подсказка использована','Осталось подсказок: '+Math.max(0,3-game.hints)+'.');checkSudokuComplete();render();
}
document.querySelectorAll('[data-sudoku-number]').forEach(button=>button.addEventListener('click',()=>sudokuInput(Number(button.dataset.sudokuNumber))));
$('#sudoku-erase').addEventListener('click',eraseSudoku);$('#sudoku-hint').addEventListener('click',hintSudoku);
$('#sudoku-notes').addEventListener('click',()=>{if(state.game!=='sudoku'||state.over||sudokuGenerating||!state.sudoku)return;state.sudoku.noteMode=!state.sudoku.noteMode;setStatus(state.sudoku.noteMode?'Режим заметок':'Режим цифр',state.sudoku.noteMode?'Добавляй возможные варианты в пустые клетки.':'Цифры будут записываться как ответ.');render();});
$('#sudoku-level').addEventListener('change',event=>{if(event.target.value===state.sudokuLevel)return;if(!confirmDiscard()){event.target.value=state.sudokuLevel;return;}state.sudokuLevel=event.target.value;restart();});
$('#sudoku-statistics').addEventListener('click',()=>{showStats();$('#stats-dialog').showModal();});
function getLegalSquares(){
 if(!state.selected)return [];
 if(isChess())return state.chess.moves({square:pos(...state.selected),verbose:true}).map(m=>[8-Number(m.to[1]),files.indexOf(m.to[0])]);
 return (state.paths||[]).map(p=>[p.steps[state.stepIndex].r,p.steps[state.stepIndex].c]);
}
// Explain en passant without changing the chess rules or recording a different move.
function isEnPassant(move){return !!move&&move.piece==='p'&&move.flags.includes('e');}
function capturedEnPassantSquare(move){return move.to[0]+move.from[1];}
function recordChessSpecial(move,actor){
 if(isEnPassant(move))state.epNotice={actor,from:move.from,to:move.to,captured:capturedEnPassantSquare(move),latest:true};
 else if(actor==='bot'&&state.epNotice?.actor==='human')state.epNotice={...state.epNotice,latest:false};
 else state.epNotice=null;
}
function epNoticeForCurrentPosition(){
 if(state.game!=='chess')return null;
 if(!state.busy&&!state.over&&state.selected&&state.chess.turn()===state.human){
  const square=pos(...state.selected),moves=state.chess.moves({square,verbose:true});
  const capture=moves.find(isEnPassant);
  if(capture)return {kind:'available',title:'Можно взять на проходе',detail:'Ваша пешка '+capture.from.toUpperCase()+' → '+capture.to.toUpperCase()+' снимет пешку соперника с '+capturedEnPassantSquare(capture).toUpperCase()+'. Это возможно только сразу после её хода на две клетки.'};
  // Test the resulting legal position; pinned opponents are not reported as threats.
  for(const move of moves.filter(m=>m.piece==='p'&&m.flags.includes('b'))){
   const probe=new Chess(state.chess.fen());probe.move({from:move.from,to:move.to});const threat=probe.moves({verbose:true}).find(isEnPassant);
   if(threat)return {kind:'risk',title:'Возможное взятие на проходе',detail:'Если пойти '+move.from.toUpperCase()+' → '+move.to.toUpperCase()+', пешка соперника с '+threat.from.toUpperCase()+' сможет перейти на '+threat.to.toUpperCase()+' и снять вашу пешку с '+move.to.toUpperCase()+'. Это разрешено только следующим ходом.'};
  }
 }
 const ep=state.epNotice;if(!ep)return null;
 return {kind:'done',title:ep.actor==='bot'?'Бот взял на проходе':'Вы взяли на проходе',detail:'Пешка прошла '+ep.from.toUpperCase()+' → '+ep.to.toUpperCase()+', а пешка на '+ep.captured.toUpperCase()+' снята. Такое взятие разрешено только сразу после хода пешки на две клетки.'};
}
function showEpNotice(){const panel=$('#chess-ep-notice'),notice=epNoticeForCurrentPosition();panel.hidden=!notice;if(!notice)return;panel.dataset.kind=notice.kind;const title=$('#chess-ep-title'),detail=$('#chess-ep-detail');if(title.textContent!==notice.title)title.textContent=notice.title;if(detail.textContent!==notice.detail)detail.textContent=notice.detail;}
function render(){
 showEpNotice();
 const solitaire=state.game==='solitaire',sudokuMode=state.game==='sudoku';$('#chess-board-shell').hidden=solitaire||sudokuMode;$('#solitaire').hidden=!solitaire;$('#sudoku').hidden=!sudokuMode;
 if(sudokuMode){$('#draw-progress').hidden=true;renderSudoku();$('#turn-indicator').style.visibility=state.over?'hidden':'visible';$('#undo').disabled=sudokuGenerating||!!state.sudoku?.lost||state.undos.length===0;showClock();saveSession();return;}
 if(solitaire){$('#draw-progress').hidden=true;const motion=pendingSolMotion;const before=motion?captureCardRects():null;pendingSolMotion='';renderSolitaire();if(before)runCardMotions(before,motion);$('#turn-indicator').style.visibility=state.over?'hidden':'visible';$('#undo').disabled=state.undos.length===0;showClock();saveSession();return;}
 const oldRects=pendingBoardMotions.length?captureBoardRects():null;
 boardEl.innerHTML=''; const legal=getLegalSquares();const epTargets=state.game==='chess'&&state.selected&&!state.busy?state.chess.moves({square:pos(...state.selected),verbose:true}).filter(isEnPassant):[];const reversed=state.human==='b';
 for(let vr=0;vr<8;vr++) for(let vc=0;vc<8;vc++){
   const r=reversed?7-vr:vr,c=reversed?7-vc:vc;let p=isChess()?state.chess.get(pos(r,c)):state.checkers[r][c];
   const cell=document.createElement('button');cell.type='button';cell.setAttribute('role','gridcell');cell.className='square '+((r+c)%2?'dark':'light');cell.dataset.pos=pos(r,c);
   if(same(state.selected,[r,c]))cell.classList.add('selected');
   if(state.last.some(x=>same(x,[r,c])))cell.classList.add('last');
   if(state.taken.some(x=>same(x,[r,c])))cell.classList.add('captured-piece');
   if(legal.some(x=>same(x,[r,c])))cell.classList.add('legal');if(p)cell.classList.add('has-piece');
   const epTarget=epTargets.find(m=>m.to===pos(r,c));if(epTarget)cell.classList.add('ep-target');
   const removed=state.game==='chess'&&!state.selected&&state.epNotice?.latest&&state.epNotice.captured===pos(r,c);if(removed)cell.classList.add('ep-removed');
   cell.setAttribute('aria-label',pos(r,c)+(p?', '+(p.color==='w'?'белая ':'чёрная ')+(isChess()?({k:'король',q:'ферзь',r:'ладья',b:'слон',n:'конь',p:'пешка'}[p.type]):p.king?'дамка':'шашка'):'')+(epTarget?', взятие на проходе, снимается пешка '+capturedEnPassantSquare(epTarget):'')+(removed?', здесь снята пешка на проходе':''));
   if(p){const piece=document.createElement('span');piece.setAttribute('aria-hidden','true');piece.className=(isChess()?'piece ':'checker ')+(p.color==='w'?'white':'black');piece.textContent=isChess()?glyph[p.color][p.type]:(p.king?'♛':'');cell.appendChild(piece);}
   if(vc===0){const el=document.createElement('span');el.className='coord rank';el.textContent=8-r;cell.appendChild(el)}
   if(vr===7){const el=document.createElement('span');el.className='coord file';el.textContent=files[c];cell.appendChild(el)}
   cell.addEventListener('click',()=>onSquare(r,c));boardEl.appendChild(cell);
 }
 if(oldRects)runBoardMotions(oldRects);
 $('#turn-indicator').style.visibility=(!state.busy&&!state.over)?'visible':'hidden';
 $('#undo').disabled=state.undos.length===0;$('#offer-draw').disabled=state.busy||state.over;updateRepetitionClaim();showDrawProgress();if(state.game==='chess')renderHistory();showClock();saveSession();
}
function prospectiveRepetition(){
 if(state.game!=='russian'||state.busy||state.over||state.stepIndex>0||state.turn!==state.human||![...state.positions.values()].some(n=>Number(n)>=2))return null;
 for(const turn of legalTurns(state.checkers,state.human,'russian')){const after=applyTurn(state.checkers,turn,'russian');if(Number(state.positions.get(checkersPositionKey(after,other(state.human)))||0)>=2)return turn;}
 return null;
}
function updateRepetitionClaim(){const button=$('#claim-repetition');button.disabled=!prospectiveRepetition();}
function showDrawProgress(){
 const el=$('#draw-progress');el.hidden=true;if(state.game!=='russian'||state.over)return;
 const hints=[];if(state.roadKey&&state.roadMoves>=3)hints.push('три против одной: осталось '+Math.max(0,5-state.roadMoves)+' ход(а) сильнейшей стороны');
 if(state.domKey&&state.domMoves>=10)hints.push('три дамки против одной: осталось '+Math.max(0,15-state.domMoves));
 if(state.kingQuiet>=20)hints.push('ходов дамками до ничьей: '+Math.ceil((30-state.kingQuiet)/2));
 const limit={3:10,5:60,7:120}[state.materialGroup];if(limit&&state.materialClock>=Math.max(1,limit-4))hints.push('до лимита окончания: '+Math.ceil((limit-state.materialClock)/2)+' ход(а)');
 if(hints.length){el.textContent='Ничья приближается: '+hints.join('; ')+'.';el.hidden=false;}
}
function formatClock(ms){const seconds=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');}
function showClock(){const active=state.game==='chess'&&state.clock;for(const el of [$('#bot-clock'),$('#human-clock')])el.hidden=!active;if(!active)return;const turn=state.chess.turn();$('#human-clock').textContent=formatClock(state.clock[state.human]);$('#bot-clock').textContent=formatClock(state.clock[other(state.human)]);$('#human-clock').classList.toggle('active-clock',!state.over&&turn===state.human);$('#bot-clock').classList.toggle('active-clock',!state.over&&turn!==state.human);}
function syncClock(force=false){
 if(state.game!=='chess'||!state.clock||state.over)return true;if(document.hidden&&!force){state.clock.last=Date.now();return true;}
 const now=Date.now(),elapsed=Math.max(0,now-(state.clock.last||now));state.clock.last=now;const color=state.chess.turn();state.clock[color]=Math.max(0,state.clock[color]-elapsed);
 if(state.clock[color]>0)return true;
 state.serial++;state.busy=false;const opponent=other(color);const material=state.chess.board().flat().filter(p=>p?.color===opponent);let res;
 if(material.length===1||state.chess.isInsufficientMaterial())res={title:'Ничья',detail:'Время истекло; у соперника недостаточно материала для мата.'};
 else res=color===state.human?{title:'Победа бота',detail:'Твоё время истекло.'}:{title:'Ты победил!',detail:'Время соперника истекло.'};
 if($('#promotion-dialog').open)$('#promotion-dialog').close();pendingPromotion=null;endGame(res);return false;
}
function renderHistory(){const moves=state.chess.history();const list=$('#history-list');list.innerHTML='';for(let i=0;i<moves.length;i+=2){const row=document.createElement('div');row.textContent=(i/2+1)+'. '+moves[i]+(moves[i+1]?' '+moves[i+1]:'');list.appendChild(row);}}
$('#download-pgn').addEventListener('click',()=>{const text=state.chess.pgn();const blob=new Blob([text||''],{type:'application/x-chess-pgn;charset=utf-8'}),url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='hod-konyom-partiya.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
function restart(generatedSudoku=null){
 if(state.game==='sudoku'&&!generatedSudoku){generateSudoku();return;}
 if(state.game==='sudoku'&&state.sudoku&&!state.credited&&!state.over){syncSudoku(true,true);recordSudokuAbandoned();}
 stopMotions();state.epNotice=null;$('#puzzle-explanation').hidden=true;if($('#promotion-dialog').open)$('#promotion-dialog').close();pendingPromotion=null;state.serial++;state.credited=false;state.kingQuiet=0;state.materialGroup=0;state.materialClock=0;state.domKey='';state.domMoves=0;state.roadKey='';state.roadMoves=0;state.checkersMoveStart=null;state.undos=[];state.solSelected=null;state.solHintTarget=null;state.solitaire=state.game==='solitaire'?newSolitaire():null;state.chess=state.game==='puzzle'?new Chess(activePuzzle().fen):new Chess();if(state.game==='puzzle'){state.human=state.chess.turn();state.puzzleTree=activePuzzle().tree||null;state.puzzleRemaining=state.puzzleLevel;state.pendingPuzzleReply=null;}state.checkers=initialBoard();if(state.game==='sudoku'){state.sudoku=generatedSudoku;trackSudokuStart();}if(state.game==='chess'){const ms=(Number(state.clockChoice)||0)*1000;state.clock=ms?{w:ms,b:ms,last:Date.now()}:null;}state.turn='w';state.selected=null;state.paths=null;state.stepIndex=0;state.taken=[];state.last=[];state.busy=false;state.over=false;state.quiet=0;state.positions=new Map();
 state.positions.set(checkersKey(),'1'); updateLabels();
 if(state.game==='sudoku')setStatus('Заполни судоку','Выбери пустую клетку и введи цифру.');
 else if(state.game==='solitaire')setStatus('Собери пасьянс','Нажми на колоду или выбери карту и стопку.');
 else if(state.game==='puzzle')setStatus('Мат в '+state.puzzleLevel+' '+(state.puzzleLevel===1?'ход':'хода'),'Ход '+(state.human==='w'?'белых':'чёрных')+'. Найди решение.');
 else setStatus(state.human==='w'?'Твой ход':'Ход бота',state.human==='w'?'Выбери фигуру, чтобы начать игру':'Бот играет белыми и ходит первым.');
 render(); if(state.game!=='puzzle'&&state.game!=='solitaire'&&state.game!=='sudoku'&&state.human==='b')queueBot();
}
let pendingPromotion=null;
function performChessMove(move){
 if(state.game==='puzzle')$('#puzzle-explanation').hidden=true;
 if(state.game==='chess'&&!syncClock())return;
 const from=boardCoord(move.from),to=boardCoord(move.to);const branch=state.game==='puzzle'&&state.puzzleTree?state.puzzleTree[move.from+move.to+(move.promotion||'')]:null;
 rememberUndo();if(state.game==='chess')recordChessSpecial(move,'human');queueChessMotion(move);state.chess.move(move);state.last=[from,to];state.selected=null;playGameSound();
 if(state.game==='puzzle'){
  if(state.chess.isCheckmate()){recordPuzzle();state.over=true;setStatus('Верно, мат!','Задача решена. Переходи к следующей.');render();}
  else if(branch&&branch.reply){state.puzzleTree=branch.next;state.puzzleRemaining--;state.pendingPuzzleReply=branch.reply;queuePuzzleReply();}
  else{state.chess.undo();state.undos.pop();pendingBoardMotions=[];queueBoardMotion(from,[to],true);state.last=[];setStatus('Попробуй ещё','Этот ход не приводит к мату за указанное число ходов.');render();}
 }else afterHuman();
}
function queuePuzzleReply(){
 state.busy=true;setStatus('Хороший ход','Соперник отвечает…');render();const serial=state.serial;
 setTimeout(()=>{if(serial!==state.serial||!state.pendingPuzzleReply)return;const uci=state.pendingPuzzleReply;const move=state.chess.moves({verbose:true}).find(m=>m.from+m.to+(m.promotion||'')===uci);if(!move){state.busy=false;state.pendingPuzzleReply=null;setStatus('Не удалось продолжить','Начни задачу заново.');render();return;}queueChessMotion(move);state.chess.move(move);playGameSound();state.last=[boardCoord(move.from),boardCoord(move.to)];state.pendingPuzzleReply=null;state.busy=false;setStatus('Твой ход','Найди продолжение: мат за '+state.puzzleRemaining+' '+(state.puzzleRemaining===1?'ход':'хода')+'.');render();},430);
}
function onSquare(r,c){
 if(state.busy||state.over)return;
 if(isChess()){
   const p=state.chess.get(pos(r,c));
   if(state.selected){const move=state.chess.moves({square:pos(...state.selected),verbose:true}).find(m=>m.to===pos(r,c));
     if(move){
      if(move.promotion){pendingPromotion={from:move.from,to:move.to};$('#promotion-dialog').showModal();}
      else performChessMove(move);
      return;
     }}
   state.selected=p&&p.color===state.human?[r,c]:null;render();return;
 }
 const p=state.checkers[r][c];
 if(state.selected && state.paths){
   const matching=state.paths.filter(path=>path.steps[state.stepIndex].r===r&&path.steps[state.stepIndex].c===c);
   if(matching.length){const step=matching[0].steps[state.stepIndex];if(state.stepIndex===0){rememberUndo();state.checkersMoveStart={wasKing:state.checkers[state.selected[0]][state.selected[1]].king};}const currentUndo=state.undos.at(-1);if(state.stepIndex===0)currentUndo.checkerMotions.push({from:[...state.selected],path:[[r,c]]});else currentUndo.checkerMotions.at(-1).path.push([r,c]);queueBoardMotion(state.selected,[[r,c]]);playGameSound();state.checkers=applyStep(state.checkers,state.selected,step,variant()!=='russian');if(step.capture&&variant()==='russian')state.taken.push(step.capture);state.last=[state.selected,[r,c]];state.selected=[r,c];state.paths=matching;state.stepIndex++;
     if(matching[0].steps.length>state.stepIndex){setStatus('Продолжай взятие','Этой шашкой нужно побить дальше.');render();return;}
     const captured=matching[0].steps.some(s=>s.capture);const wasKing=state.checkersMoveStart.wasKing;const promoted=!wasKing&&state.checkers[r][c].king;if(variant()==='russian')for(const [tr,tc] of state.taken)state.checkers[tr][tc]=null;finishCheckersTurn(captured,wasKing,promoted);afterHuman();return;
   }
   if(state.stepIndex>0)return;
 }
 const turns=legalTurns(state.checkers,state.human,variant());const candidates=turns.filter(t=>same(t.from,[r,c]));
 if(p&&p.color===state.human&&candidates.length){state.selected=[r,c];state.paths=candidates;state.stepIndex=0;}
 else {state.selected=null;state.paths=null;if(p&&p.color===state.human&&turns.some(t=>t.steps[0].capture))setStatus('Взятие обязательно','Выбери шашку, которая может побить соперника.');}
 render();
}
// Each snapshot is the position before a human move; undo also takes back the bot reply.
function rememberUndo(){
 state.undos.push({moves:isChess()?state.chess.history({verbose:true}).map(m=>({from:m.from,to:m.to,promotion:m.promotion})):null,
  solitaire:state.game==='solitaire'?solClone(state.solitaire):null,sudoku:state.game==='sudoku'?JSON.parse(JSON.stringify(state.sudoku)):null,checkers:copyBoard(state.checkers),checkerMotions:[],clock:state.clock?{...state.clock}:null,puzzleTree:state.puzzleTree,puzzleRemaining:state.puzzleRemaining,turn:state.turn,quiet:state.quiet,kingQuiet:state.kingQuiet,materialGroup:state.materialGroup,materialClock:state.materialClock,domKey:state.domKey,domMoves:state.domMoves,roadKey:state.roadKey,roadMoves:state.roadMoves,positions:new Map(state.positions),epNotice:state.epNotice?{...state.epNotice}:null,last:state.last.map(sq=>[...sq])});
}
function undoMove(){
 if(!state.undos.length||(state.game==='sudoku'&&state.sudoku?.lost))return;
 const wasOver=state.over;const previous=state.undos.pop();$('#puzzle-explanation').hidden=true;stopMotions();if(state.game==='solitaire')pendingSolMotion='undo';
 if(isChess())for(const move of state.chess.history({verbose:true}).slice(previous.moves.length)){
  const actual=state.chess.get(move.to);if(!actual||actual.color!==move.color||actual.type!==(move.promotion||move.piece))continue;
  const from=boardCoord(move.from),to=boardCoord(move.to);queueBoardMotion(to,[from]);
  if(move.piece==='k'&&Math.abs(to[1]-from[1])===2){const side=to[1]>from[1];queueBoardMotion([from[0],side?5:3],[[from[0],side?7:0]]);}
 }
 if(state.game==='checkers'||state.game==='russian')for(const motion of previous.checkerMotions){
  const end=motion.path.at(-1),current=state.checkers[end[0]][end[1]],original=previous.checkers[motion.from[0]][motion.from[1]];
  if(current&&original&&current.color===original.color)queueBoardMotion(end,[...motion.path.slice(0,-1).reverse(),motion.from]);
 }
 state.serial++;state.busy=false;state.over=false;
 if(state.game==='sudoku'){if(!wasOver)syncSudoku(true,true);const current=state.sudoku;state.sudoku=previous.sudoku;for(const key of ['elapsedMs','lastTick','statsPendingMs','statsEpoch','statsBaseline','errors','hints','moves'])state.sudoku[key]=current[key];state.sudoku.lastTick=Date.now();}
 else if(state.game==='solitaire'){state.solitaire=solClone(previous.solitaire);state.solSelected=null;state.solHintTarget=null;}
 else if(state.game==='puzzle'){state.chess=new Chess(activePuzzle().fen);for(const move of previous.moves||[])state.chess.move(move);state.puzzleTree=previous.puzzleTree;state.puzzleRemaining=previous.puzzleRemaining;state.pendingPuzzleReply=null;}
 else if(state.game==='chess'){state.chess=new Chess();for(const move of previous.moves)state.chess.move(move);state.clock=previous.clock?{...previous.clock,last:Date.now()}:null;}
 else {state.checkers=copyBoard(previous.checkers);state.turn=previous.turn;state.quiet=previous.quiet;state.kingQuiet=previous.kingQuiet||0;state.materialGroup=previous.materialGroup||0;state.materialClock=previous.materialClock||0;state.domKey=previous.domKey||'';state.domMoves=previous.domMoves||0;state.roadKey=previous.roadKey||'';state.roadMoves=previous.roadMoves||0;state.checkersMoveStart=null;state.positions=new Map(previous.positions);}
 state.selected=null;state.paths=null;state.stepIndex=0;state.taken=[];state.last=previous.last;state.epNotice=previous.epNotice||null;
 if(state.game==='sudoku')setStatus('Ход отменён','Продолжай решать судоку.');
 else if(state.game==='solitaire')setStatus('Ход отменён','Продолжай собирать пасьянс.');
 else if(state.game==='puzzle')setStatus('Ход отменён','Продолжай решать задачу.');
 else if(state.game==='chess'&&state.chess.isCheck())setStatus('Ход отменён — шах!','Твой король под атакой. Защити его.');
 else setStatus('Ход отменён','Попробуй другой ход.');
 render();
}
function checkersPositionKey(board,turn){return turn+':'+board.map(row=>row.map(p=>!p?'.':p.color+(p.king?'K':'M')).join(',')).join('/');}
function checkersKey(){return checkersPositionKey(state.checkers,state.turn);}
function finishCheckersTurn(captured,wasKing,promoted){
 state.kingQuiet=!captured&&wasKing?state.kingQuiet+1:0;
 const pieces=state.checkers.flat().filter(Boolean),bothKings=pieces.some(p=>p.color==='w'&&p.king)&&pieces.some(p=>p.color==='b'&&p.king);
 const group=bothKings?(pieces.length<=3?3:pieces.length<=5?5:pieces.length<=7?7:0):0;
 state.materialClock=group&&group===state.materialGroup&&!captured&&!promoted?state.materialClock+1:0;state.materialGroup=group;
 const byColor={w:[],b:[]};for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=state.checkers[r][c];if(p)byColor[p.color].push({...p,r,c});}
 let dominant='',road='';for(const side of ['w','b']){const strong=byColor[side],weak=byColor[other(side)];if(weak.length===1&&weak[0].king){if(strong.filter(p=>p.king).length>=3)dominant=side;if(strong.length===3&&weak[0].r+weak[0].c===7)road=side;}}
 state.domMoves=dominant&&dominant===state.domKey&&!captured?state.domMoves+(state.turn===dominant?1:0):0;state.domKey=dominant;
 state.roadMoves=road&&road===state.roadKey&&!captured?state.roadMoves+(state.turn===road?1:0):0;state.roadKey=road;state.checkersMoveStart=null;
 state.turn=other(state.turn);state.selected=null;state.paths=null;state.stepIndex=0;state.taken=[];state.quiet=captured?0:state.quiet+1;const key=checkersKey();state.positions.set(key,Number(state.positions.get(key)||0)+1);}
function result(){
 if(state.game==='chess'){
  const ch=state.chess;
  if(ch.isCheckmate())return {title:ch.turn()===state.human?'Победа бота':'Ты победил!',detail:'Мат. Начни новую игру, чтобы сыграть ещё раз.'};
  if(ch.isDraw())return {title:'Ничья',detail:ch.isStalemate()?'Пат — у игрока нет допустимых ходов.':'Партия закончилась вничью по правилам шахмат.'};
  return null;
 }
 if(!legalTurns(state.checkers,state.turn,variant()).length)return {title:state.turn===state.human?'Победа бота':'Ты победил!',detail:'У соперника не осталось допустимых ходов.'};
 if(Number(state.positions.get(checkersKey())||0)>=3)return {title:'Ничья',detail:'Одна и та же позиция повторилась три раза.'};
 // Local simplified draw convention, to avoid endless games.
 if(state.game==='russian'){if(state.roadKey&&state.roadMoves>=5)return {title:'Ничья',detail:'Пять ходов сильнейшей стороны: три шашки против дамки на большой дороге.'};if(state.domKey&&state.domMoves>=15)return {title:'Ничья',detail:'15 ходов сильнейшей стороны: три или более дамки против одной дамки.'};if(state.kingQuiet>=30)return {title:'Ничья',detail:'15 ходов только дамками без взятий и ходов простыми.'};const limit={3:10,5:60,7:120}[state.materialGroup];if(limit&&state.materialClock>=limit)return {title:'Ничья',detail:'Лимит ходов без изменения соотношения сил в дамочном окончании.'};}else if(state.quiet>=80)return {title:'Ничья',detail:'80 полуходов без взятия — игра закончена вничью.'};
 return null;
}
function afterHuman(){const res=result();if(res){endGame(res);return;}queueBot();}
function endGame(res){if(res.title==='Ты победил!')recordWin(state.game);state.over=true;state.busy=false;setStatus(res.title,res.detail);render();}
function queueBot(){
 state.busy=true;state.selected=null;setStatus('Бот думает','Секунду, соперник выбирает ход…');render();const serial=state.serial;
 setTimeout(()=>{if(serial!==state.serial)return;
   if(state.game==='chess'){
     const move=chessBot();if(!syncClock())return;if(move){recordChessSpecial(move,'bot');queueChessMotion(move);playGameSound();state.chess.move(move);state.last=[[8-Number(move.from[1]),files.indexOf(move.from[0])],[8-Number(move.to[1]),files.indexOf(move.to[0])]];}
   } else {
     const move=checkersBot();if(move){const startPiece=state.checkers[move.from[0]][move.from[1]];const wasKing=startPiece.king;const path=move.steps.map(step=>[step.r,step.c]);if(state.undos.length)state.undos.at(-1).checkerMotions.push({from:[...move.from],path});queueBoardMotion(move.from,path);playGameSound();state.checkers=applyTurn(state.checkers,move,variant());const step=move.steps[move.steps.length-1];state.last=[move.from,[step.r,step.c]];finishCheckersTurn(move.steps.some(s=>s.capture),wasKing,!wasKing&&state.checkers[step.r][step.c].king);}
   }
   state.busy=false;const res=result();if(res){endGame(res);return;}
   const check=state.game==='chess'&&state.chess.isCheck();setStatus(check?'Шах! Твой ход':'Твой ход',check?'Твой король под атакой. Защити его.':state.game==='chess'?'Выбери фигуру и клетку для хода.':'Выбери шашку и подсвеченную клетку.');render();
 },430);
}
const pieceValue={p:100,n:320,b:330,r:500,q:900,k:0};
function chessEval(ch,bot){
 if(ch.isCheckmate())return ch.turn()===bot?-100000:100000;if(ch.isDraw())return 0;
 let score=0;const bishops={w:0,b:0};const board=ch.board();let material=0;for(const row of board)for(const p of row)if(p&&p.type!=='k')material+=pieceValue[p.type];
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(!p)continue;const center=3.5-(Math.abs(3.5-r)+Math.abs(3.5-c))/2;const advance=p.color==='w'?6-r:r-1;let val=pieceValue[p.type];
  if(p.type==='p')val+=advance*6+center*2;if(p.type==='n'||p.type==='b')val+=center*9;if(p.type==='r')val+=advance*2;
  if(p.type==='k')val+=material<1800?center*8:-center*8;if(p.type==='b')bishops[p.color]++;score+=(p.color===bot?1:-1)*val;
 }
 if(bishops[bot]>=2)score+=25;if(bishops[other(bot)]>=2)score-=25;return score;
}
function chessMoveScore(m){return (m.captured?pieceValue[m.captured]*10-pieceValue[m.piece]:0)+(m.promotion?8000:0)+(m.san.includes('#')?50000:m.san.includes('+')?60:0)+(m.flags.includes('k')||m.flags.includes('q')?35:0);}
function chessMoves(ch){return ch.moves({verbose:true}).sort((a,b)=>chessMoveScore(b)-chessMoveScore(a));}
const searchTimeout={};
function chessSearch(ch,depth,alpha,beta,bot,budget){
 if(performance.now()>budget.deadline)throw searchTimeout;if(depth===0||ch.isGameOver())return chessEval(ch,bot);
 const maximize=ch.turn()===bot;let best=maximize?-Infinity:Infinity;
 for(const m of chessMoves(ch)){let value;ch.move(m);try{value=chessSearch(ch,depth-1,alpha,beta,bot,budget);}finally{ch.undo();}
  if(maximize){best=Math.max(best,value);alpha=Math.max(alpha,best);}else{best=Math.min(best,value);beta=Math.min(beta,best);}if(beta<=alpha)break;
 }return best;
}
function chessBot(){
 const ch=state.chess,moves=chessMoves(ch);if(!moves.length)return null;if(state.level==='easy')return moves[Math.floor(Math.random()*moves.length)];
 const budget={deadline:performance.now()+(state.level==='hard'?1500:500)},limit=state.level==='hard'?4:2;let chosen=moves[0];
 for(let depth=1;depth<=limit;depth++){
  let best=-Infinity,candidates=[],alpha=-Infinity,complete=true;
  try{for(const m of moves){let score;ch.move(m);try{score=chessSearch(ch,depth-1,alpha,Infinity,other(state.human),budget);}finally{ch.undo();}
   if(score>best+.01){best=score;candidates=[m];}else if(Math.abs(score-best)<.01)candidates.push(m);alpha=Math.max(alpha,best);
  }}catch(error){if(error!==searchTimeout)throw error;complete=false;}
  if(!complete)break;if(candidates.length)chosen=candidates[Math.floor(Math.random()*candidates.length)];
 }return chosen;
}
function checkerEval(board,bot){let score=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(p){const advance=p.color==='w'?7-r:r;score+=(p.color===bot?1:-1)*(p.king?190+((r>1&&r<6&&c>1&&c<6)?8:0):100+advance*4+((c===0||c===7)?4:0));}}return score;}
function checkerSearch(board,turn,depth,alpha,beta,bot,budget){if(budget.left--<=0)return checkerEval(board,bot);const moves=legalTurns(board,turn,variant());if(!moves.length)return turn===bot?-100000:100000;if(!depth)return checkerEval(board,bot);const max=turn===bot;let best=max?-Infinity:Infinity;for(const m of moves){const value=checkerSearch(applyTurn(board,m,variant()),other(turn),depth-1,alpha,beta,bot,budget);if(max){best=Math.max(best,value);alpha=Math.max(alpha,best);}else{best=Math.min(best,value);beta=Math.min(beta,best);}if(beta<=alpha||budget.left<=0)break;}return best;}
function checkersBot(){const bot=other(state.human),moves=legalTurns(state.checkers,bot,variant());if(!moves.length)return null;if(state.level==='easy')return moves[Math.floor(Math.random()*moves.length)];const depth=state.level==='hard'?(variant()==='russian'?4:5):3;let best=-Infinity,candidates=[];for(const m of moves){const budget={left:2000};const score=checkerSearch(applyTurn(state.checkers,m,variant()),state.human,depth-1,-Infinity,Infinity,bot,budget);if(score>best){best=score;candidates=[m];}else if(score===best)candidates.push(m);}return candidates[Math.floor(Math.random()*candidates.length)];}

function switchGame(next){
 if(state.game===next)return;if(state.game==='sudoku'&&sudokuGenerating)stopSudokuGeneration();if(next==='sudoku')sudokuReturnGame=state.game;$('#puzzle-explanation').hidden=true;if(state.game==='sudoku')syncSudoku(true,true);if(state.game==='chess')syncClock();saveSession();stopMotions();state.serial++;state.busy=false;if($('#promotion-dialog').open)$('#promotion-dialog').close();pendingPromotion=null;
 const priorHuman=state.game==='puzzle'?state.savedHuman:state.human;state.game=next;
 if(!restoreSession(next)){state.human=priorHuman;state.savedHuman=priorHuman;if(next==='puzzle'){state.puzzleLevel=1;state.puzzleIndex=0;}if(next==='sudoku'){state.sudoku=null;state.sudokuLevel='beginner';}if(next==='chess'){state.clockChoice=0;state.clock=null;}restart();}else saveSession();
}
document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>switchGame(b.dataset.game)));
document.querySelectorAll('#difficulty button').forEach(b=>b.addEventListener('click',()=>{if(state.level!==b.dataset.value&&confirmDiscard()){state.level=b.dataset.value;restart();}}));
document.querySelectorAll('#color button').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.value==='white'?'w':'b';if(state.human!==c&&confirmDiscard()){state.human=c;restart();}}));
document.querySelectorAll('#palette button').forEach(b=>b.addEventListener('click',()=>{state.palette=b.dataset.value;updateLabels();saveSession();}));
$('#piece-style').addEventListener('change',e=>{state.style=e.target.value;updateLabels();saveSession();});
$('#sol-table-style').addEventListener('change',e=>{state.solTable=e.target.value;render();});
$('#sol-card-back').addEventListener('change',e=>{state.solBack=e.target.value;render();});
$('#clock-choice').addEventListener('change',e=>{const choice=Number(e.target.value);if(choice===Number(state.clockChoice||0))return;if(!confirmDiscard()){e.target.value=String(state.clockChoice||0);return;}state.clockChoice=choice;restart();});
document.querySelectorAll('[data-promote]').forEach(b=>b.addEventListener('click',()=>{if(!pendingPromotion)return;const target=pendingPromotion;pendingPromotion=null;$('#promotion-dialog').close();const move=state.chess.moves({square:target.from,verbose:true}).find(m=>m.to===target.to&&m.promotion===b.dataset.promote);if(move)performChessMove(move);}));
$('#promotion-close').addEventListener('click',()=>{pendingPromotion=null;$('#promotion-dialog').close();});
$('#promotion-dialog').addEventListener('cancel',()=>{pendingPromotion=null;});
$('#solitaire-hint').addEventListener('click',()=>{if(state.over)return;const hint=findSolHint(state.solitaire);if(!hint){setStatus('Ходов не найдено','Начни новую игру или верни предыдущий ход.');return;}if(hint.draw){setStatus('Подсказка','Открой карту из колоды или переверни её.');render();return;}selectSol(hint.from);state.solHintTarget=hint.to;const destination=hint.to.type==='foundation'?'в дом своей масти':'в столбец '+(hint.to.column+1);setStatus('Подсказка','Перемести '+cardName(hint.card)+' '+destination+'.');render();});
function hasProgress(){if(state.game==='sudoku')return !!state.sudoku&&(state.sudoku.moves>0||state.sudoku.elapsedMs>1000);if(state.game==='chess'){const used=state.clock&&((Number(state.clockChoice)||0)*1000-state.clock.w>1000||(Number(state.clockChoice)||0)*1000-state.clock.b>1000);return state.chess.history().length>0||state.busy||!!used;}if(state.game==='puzzle')return state.chess.history().length>0||state.busy;return state.undos.length>0||((state.game==='russian'||state.game==='checkers')&&(state.busy||state.turn!=='w'));}
function confirmDiscard(){return !hasProgress()||confirm('Начать заново? Текущая партия в этом режиме будет потеряна.');}
$('#restart').addEventListener('click',()=>{if(confirmDiscard())restart();});$('#new-game').addEventListener('click',()=>{if(confirmDiscard())restart();});$('#undo').addEventListener('click',undoMove);
$('#claim-repetition').addEventListener('click',()=>{const turn=prospectiveRepetition();if(!turn)return;const path=[turn.from,...turn.steps.map(s=>[s.r,s.c])].map(s=>pos(...s).toUpperCase()).join(' → ');if(confirm('Ход '+path+' приведёт к третьему повторению. Заявить ничью, не выполняя ход?'))endGame({title:'Ничья',detail:'Заявлено третье повторение после указанного хода: '+path+'.'});});
$('#offer-draw').addEventListener('click',()=>{if(state.busy||state.over||!['russian','checkers'].includes(state.game))return;const score=checkerEval(state.checkers,other(state.human));if(score<=30)endGame({title:'Ничья',detail:'Бот принял предложение ничьей.'});else{setStatus('Бот отклонил ничью','Соперник предпочитает продолжить игру.');render();}});
$('#puzzle-prev').addEventListener('click',()=>{if(!state.over&&!confirmDiscard())return;state.puzzleIndex=(state.puzzleIndex+activePuzzles().length-1)%activePuzzles().length;restart();});
$('#puzzle-next').addEventListener('click',()=>{if(!state.over&&!confirmDiscard())return;state.puzzleIndex=(state.puzzleIndex+1)%activePuzzles().length;restart();});
$('#puzzle-level').addEventListener('change',event=>{if(!state.over&&!confirmDiscard()){event.target.value=String(state.puzzleLevel);return;}state.puzzleLevel=Number(event.target.value);state.puzzleIndex=0;restart();});
$('#puzzle-explain').addEventListener('click',()=>{
 const panel=$('#puzzle-explanation');if(!panel.hidden){panel.hidden=true;return;}
 const temp=new Chess(state.chess.fen()),line=[];let tree=state.puzzleTree,firstDefenseCount=null;
 if(state.over){const moves=state.chess.history();panel.textContent='Выполненная последовательность: '+moves.join(' ') + '. Последний ход объявляет шах, от которого у короля нет защиты — это мат.';panel.hidden=false;return;}
 if(state.busy){panel.textContent='Дождитесь ответа соперника, затем откройте разбор.';panel.hidden=false;return;}
 if(tree){while(tree&&Object.keys(tree).length){const uci=Object.keys(tree)[0],branch=tree[uci];const player=temp.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});if(!player)break;line.push(player.san);if(firstDefenseCount===null)firstDefenseCount=temp.moves().length;if(branch.mate)break;if(!branch.reply)break;const reply=branch.reply;const defense=temp.move({from:reply.slice(0,2),to:reply.slice(2,4),promotion:reply[4]});if(!defense)break;line.push(defense.san);tree=branch.next;}}
 else{for(const move of temp.moves({verbose:true})){temp.move(move);if(temp.isCheckmate()){line.push(move.san);break;}temp.undo();}}
 panel.textContent=line.length?'Один из вариантов от текущей позиции: '+line.join(' → ')+'. '+(firstDefenseCount?'После первого хода у соперника '+firstDefenseCount+' допустимых ответов; каждый позволяет продолжить форсированный мат. Показан один вариант защиты. ':'')+'Ход со знаком # ставит мат: король под шахом и у соперника нет допустимого ответа.':'Продолжение не найдено; попробуйте начать задачу заново.';panel.hidden=false;
});
$('#puzzle-hint').addEventListener('click',()=>{if(state.over||state.busy){if(state.over)setStatus('Уже решено!','Выбери следующую задачу или начни эту заново.');return;}const ch=state.chess;let move=null;if(state.puzzleTree){const uci=Object.keys(state.puzzleTree)[0];move=ch.moves({verbose:true}).find(m=>m.from+m.to+(m.promotion||'')===uci);}else for(const candidate of ch.moves({verbose:true})){ch.move(candidate);const mate=ch.isCheckmate();ch.undo();if(mate){move=candidate;break;}}if(move){state.selected=boardCoord(move.from);setStatus('Подсказка','Попробуй сходить фигурой с клетки '+move.from.toUpperCase()+'.');render();}});
$('#rules-button').addEventListener('click',()=>{
 const chess=isChess(),russian=state.game==='russian',puzzle=state.game==='puzzle',solitaire=state.game==='solitaire',sudokuMode=state.game==='sudoku';
 $('#rules-title').textContent=sudokuMode?'Как играть в судоку':solitaire?'Пасьянс «Косынка»':puzzle?'Как решать головоломки':chess?'Как играть в шахматы':russian?'Русские шашки':'Английские шашки';
 $('#rules-content').innerHTML=sudokuMode?'<p>Заполни сетку 9 × 9 цифрами от 1 до 9. В каждой строке, каждом столбце и каждом квадрате 3 × 3 цифры не должны повторяться.</p><ul><li>Выбери пустую клетку, затем нажми цифру. Исходные цифры менять нельзя; неверный ввод подсвечивается и учитывается как ошибка.</li><li>В каждой партии разрешено три ошибки: при третьей игра заканчивается. Доступны три подсказки; ошибки и подсказки не возвращаются при отмене хода.</li><li>Включи «Заметки», чтобы записывать возможные варианты. Кнопка «Стереть» очищает выбранную клетку, а «Подсказка» заполняет её правильной цифрой.</li><li>Для каждой головоломки проверено единственное решение. Уровни определяются количеством исходных цифр, поэтому сложность логики внутри уровня может различаться.</li><li>Время идёт только при открытой вкладке. Статистика хранится в этом браузере; ошибки и подсказки учитываются даже после отмены хода.</li></ul>':solitaire?'<p>Цель — собрать четыре масти в домах: от туза до короля.</p><ul><li>Нажми на колоду, чтобы открыть одну карту. Когда колода закончится, нажми ещё раз, чтобы перевернуть открытые карты; количество проходов не ограничено.</li><li>Нажми на открытую карту или последовательность, затем на целевой столбец либо дом. На столбцы кладут карты на единицу младше и другого цвета. В пустой столбец можно положить короля или стопку, начинающуюся с короля.</li><li>В дом помещают карты одной масти по возрастанию, начиная с туза. Карту из дома можно вернуть на столбец.</li><li>Кнопка «Вернуть ход» отменяет последний ход или открытие карты. Не каждая случайная раздача обязательно имеет решение.</li></ul>':puzzle?'<p>Найди форсированный мат в указанное количество ходов. При задачах в два или три хода соперник отвечает между твоими ходами.</p><ul><li>Выбери фигуру, затем клетку назначения. Неверный ход автоматически отменяется.</li><li>Кнопка «Подсказка» выделит фигуру, которой можно поставить мат.</li><li>Кнопки «Назад» и «Далее» переключают задачи. Прогресс сохраняется в этом браузере.</li></ul>':chess?'<p>Выбери свою фигуру, затем нажми на подсвеченную клетку. Белые ходят первыми.</p><ul><li>Цель — поставить мат королю соперника.</li><li>Поддерживаются рокировка, взятие на проходе и ничья по правилам шахмат.</li><li><strong>Взятие на проходе:</strong> если пешка делает первый ход на две клетки и оказывается рядом с пешкой соперника, та может сразу следующим ходом взять её так, как если бы она прошла только одну клетку. Например: белая B2 → B4, чёрная A4 → B3, белая пешка с B4 снимается. Если соперник не взял сразу, право исчезает.</li><li>Пешка, достигшая последней горизонтали, превращается в выбранную вами фигуру.</li><li>Часы необязательны: выберите время в настройках. На другой вкладке и после закрытия сайта часы приостанавливаются. При истечении времени автоматически учитываются некоторые случаи недостатка материала, но не все турнирные исключения.</li></ul>':russian?'<p>Русские шашки, доска 8 × 8. Белые ходят первыми.</p><ul><li>Простая шашка ходит на одну клетку вперёд и бьёт вперёд и назад, перепрыгивая через соперника.</li><li>Дамка ходит по диагонали на любое количество свободных клеток. При взятии она перепрыгивает через одну шашку и может остановиться на любой свободной клетке за ней.</li><li>Взятие обязательно; при наличии выбора можно взять любым разрешённым способом. Если взятие продолжается, нужно бить дальше той же шашкой.</li><li>Побитые шашки снимаются в конце хода и до этого не дают пройти через себя ещё раз. При достижении последней горизонтали во время взятия простая сразу становится дамкой и продолжает бить как дамка.</li><li>Здесь действует упрощённое правило ничьей: тройное повторение, 15 ходов только дамками и несколько лимитов малых окончаний, включая три дамки против одной. Можно предложить боту ничью или заранее заявить ничью, если следующий допустимый ход приведёт к третьему повторению. Автоматическая ничья — приближение турнирных правил; случаи, требующие решения судьи, не реализованы.</li></ul>':'<p>Английские шашки, доска 8 × 8. Белые ходят первыми.</p><ul><li>Простая шашка ходит на одну клетку вперёд и бьёт только вперёд. Взятие обязательно.</li><li>Если можно бить дальше, продолжай ход той же шашкой.</li><li>Дойдя до края, шашка становится дамкой, и ход заканчивается. Дамка ходит и бьёт на одну клетку вперёд или назад.</li><li>Здесь действует упрощённое правило ничьей: тройное повторение позиции или 80 полуходов без взятия.</li></ul>';
 $('#rules-dialog').showModal();
});
$('#close-rules').addEventListener('click',()=>$('#rules-dialog').close());$('#close-rules-bottom').addEventListener('click',()=>$('#rules-dialog').close());

const getPreference=(key,fallback)=>{try{return localStorage.getItem(key)??fallback;}catch{return fallback;}};
const savePreference=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
let light=getPreference('hod-theme','dark')==='light';
function applyTheme(){document.body.classList.toggle('light-theme',light);$('#theme-toggle').innerHTML=light?'☾ <span>Тёмная тема</span>':'☀ <span>Светлая тема</span>';$('#theme-toggle').setAttribute('aria-label',light?'Включить тёмную тему':'Включить светлую тему');}
$('#theme-toggle').addEventListener('click',()=>{light=!light;savePreference('hod-theme',light?'light':'dark');applyTheme();});applyTheme();
const vibrationAvailable=typeof navigator.vibrate==='function';let vibrationEnabled=vibrationAvailable&&getPreference('hod-haptics','on')!=='off';
function applyHaptics(){$('#haptic-toggle').disabled=!vibrationAvailable;$('#haptic-toggle').setAttribute('aria-checked',String(vibrationEnabled));$('#haptic-desc').textContent=vibrationAvailable?'Вибрация при нажатиях':'Не поддерживается браузером';}
$('#haptic-toggle').addEventListener('click',()=>{vibrationEnabled=!vibrationEnabled;savePreference('hod-haptics',vibrationEnabled?'on':'off');applyHaptics();});
document.addEventListener('click',e=>{if(vibrationEnabled&&e.target.closest('button'))try{navigator.vibrate(12);}catch{} });applyHaptics();
// Pointer events support both mouse and touch, without replacing tap-to-move.
let activeDrag=null,suppressDragClick=false;
document.addEventListener('pointerdown',event=>{
 if(event.button!==0||state.busy||state.over||pendingPromotion)return;
 const piece=event.target.closest('.square .piece, .square .checker');const card=event.target.closest('[data-drag-source]');let source=null,element=null;
 if(piece){const square=piece.closest('.square');if(!square)return;const coords=boardCoord(square.dataset.pos);const value=isChess()?state.chess.get(square.dataset.pos):state.checkers[coords[0]][coords[1]];if(!value||value.color!==state.human)return;source={kind:'board',coords};element=piece;}
 else if(card&&state.game==='solitaire'){try{source={kind:'card',from:JSON.parse(card.dataset.dragSource)};element=card;}catch{return;}}
 if(!source)return;const rect=element.getBoundingClientRect();activeDrag={id:event.pointerId,startX:event.clientX,startY:event.clientY,source,element,rect,ghost:null};
});
document.addEventListener('pointermove',event=>{
 if(!activeDrag||activeDrag.id!==event.pointerId)return;const drag=activeDrag,dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
 if(!drag.ghost&&Math.hypot(dx,dy)>8){const ghost=drag.element.cloneNode(true);ghost.classList.add('drag-ghost');ghost.style.width=drag.rect.width+'px';ghost.style.height=drag.rect.height+'px';ghost.style.left=drag.rect.left+'px';ghost.style.top=drag.rect.top+'px';document.body.appendChild(ghost);drag.ghost=ghost;}
 if(drag.ghost){event.preventDefault();drag.ghost.style.transform=`translate(${dx}px, ${dy}px)`;}
},{passive:false});
document.addEventListener('pointerup',event=>{
 if(!activeDrag||activeDrag.id!==event.pointerId)return;const drag=activeDrag;activeDrag=null;if(!drag.ghost)return;
 drag.ghost.remove();suppressDragClick=true;setTimeout(()=>{suppressDragClick=false;},100);const under=document.elementFromPoint(event.clientX,event.clientY);if(!under)return;
 if(drag.source.kind==='board'){const target=under.closest('.square[data-pos]');if(!target)return;const from=drag.source.coords,to=boardCoord(target.dataset.pos);onSquare(...from);onSquare(...to);}
 else {const foundation=under.closest('[data-drop-foundation]'),column=under.closest('[data-drop-column]');const to=foundation?{type:'foundation',column:Number(foundation.dataset.dropFoundation)}:column?{type:'tableau',column:Number(column.dataset.dropColumn)}:null;if(!to)return;state.solSelected=drag.source.from;attemptSolMove(to);}
});
document.addEventListener('pointercancel',()=>{if(activeDrag?.ghost)activeDrag.ghost.remove();activeDrag=null;});
document.addEventListener('click',event=>{if(suppressDragClick){event.preventDefault();event.stopImmediatePropagation();suppressDragClick=false;}},true);

// Local-only session and statistics; failures in private browsing never block play.
const SESSION_KEY='hod-session-v2',PER_GAME='hod-session-v3-',STATS_KEY='hod-stats-v1';let restoringSession=false;
const SUDOKU_STATS_KEY='hod-sudoku-stats-v1';
function emptySudokuLevelStats(){return {started:0,solved:0,failed:0,abandoned:0,errors:0,hints:0,playedMs:0,solvedMs:0,bestMs:null,streak:0,bestStreak:0};}
function newSudokuStats(){return {version:1,epoch:Date.now()+'-'+Math.random(),levels:Object.fromEntries(SUDOKU_LEVELS.map(level=>[level.id,emptySudokuLevelStats()])),streak:0,bestStreak:0};}
function loadSudokuStats(){try{const parsed=JSON.parse(localStorage.getItem(SUDOKU_STATS_KEY)||'null');if(!parsed||parsed.version!==1||!parsed.epoch)return newSudokuStats();const base=newSudokuStats();for(const level of SUDOKU_LEVELS)base.levels[level.id]={...emptySudokuLevelStats(),...(parsed.levels?.[level.id]||{})};base.epoch=parsed.epoch;base.streak=Number(parsed.streak)||0;base.bestStreak=Number(parsed.bestStreak)||0;return base;}catch{return newSudokuStats();}}
let sudokuStats=loadSudokuStats();
function persistSudokuStats(){try{localStorage.setItem(SUDOKU_STATS_KEY,JSON.stringify(sudokuStats));}catch{}}
function trackSudokuStart(){const game=state.sudoku;if(!game)return;if(game.statsEpoch!==sudokuStats.epoch){const row=sudokuStats.levels[game.level];row.started++;game.statsEpoch=sudokuStats.epoch;game.statsBaseline=game.elapsedMs||0;game.statsPendingMs=0;persistSudokuStats();}}
function syncSudoku(force=false,flush=false){
 if(state.game!=='sudoku'||!state.sudoku||state.over||sudokuGenerating)return;if(document.hidden&&!force)return;const game=state.sudoku;const now=Date.now(),delta=Math.max(0,now-(game.lastTick||now));game.lastTick=now;
 if(game.statsEpoch!==sudokuStats.epoch)trackSudokuStart();game.elapsedMs+=delta;game.statsPendingMs=(game.statsPendingMs||0)+delta;
 if(game.statsPendingMs>=1000||flush){sudokuStats.levels[game.level].playedMs+=game.statsPendingMs;game.statsPendingMs=0;persistSudokuStats();}
}
function recordSudokuMetric(metric){trackSudokuStart();sudokuStats.levels[state.sudoku.level][metric]++;persistSudokuStats();}
function recordSudokuAbandoned(){trackSudokuStart();const row=sudokuStats.levels[state.sudoku.level];row.abandoned++;row.streak=0;sudokuStats.streak=0;persistSudokuStats();}
function finishSudokuLost(){if(state.over)return;syncSudoku(true,true);if(!state.credited){trackSudokuStart();const row=sudokuStats.levels[state.sudoku.level];row.failed++;row.streak=0;sudokuStats.streak=0;state.credited=true;persistSudokuStats();}state.sudoku.lost=true;state.over=true;setStatus('Игра окончена','Допущены три ошибки. Начни новую игру, чтобы попробовать снова.');}
function recordSudokuSolved(){if(state.credited)return;trackSudokuStart();state.credited=true;const game=state.sudoku,row=sudokuStats.levels[game.level],elapsed=Math.max(0,game.elapsedMs-(game.statsBaseline||0));row.solved++;row.solvedMs+=elapsed;row.bestMs=row.bestMs===null?elapsed:Math.min(row.bestMs,elapsed);row.streak++;row.bestStreak=Math.max(row.bestStreak,row.streak);sudokuStats.streak++;sudokuStats.bestStreak=Math.max(sudokuStats.bestStreak,sudokuStats.streak);persistSudokuStats();}
function appendSudokuStats(){
 const rows=SUDOKU_LEVELS.map(level=>({level,stats:sudokuStats.levels[level.id]}));const total=rows.reduce((a,r)=>{for(const key of ['started','solved','failed','abandoned','errors','hints','playedMs'])a[key]+=Number(r.stats[key])||0;return a;},{started:0,solved:0,failed:0,abandoned:0,errors:0,hints:0,playedMs:0});const rate=total.started?Math.round(total.solved/total.started*100):0;
 const summary='<div class="label">СУДОКУ · ВСЕ УРОВНИ</div><div class="stats-grid">'+[[total.started,'Начато'],[total.solved,'Решено'],[total.failed,'Проиграно: три ошибки'],[total.abandoned,'Незавершённых при новой игре'],[rate+'%','Доля решённых'],[formatSudokuTime(total.playedMs),'Общее время игры'],[total.errors,'Ошибок'],[total.hints,'Подсказок'],[sudokuStats.streak+' / '+sudokuStats.bestStreak,'Текущая / лучшая серия']].map(([n,label])=>'<div class="stat-item"><strong>'+n+'</strong><span>'+label+'</span></div>').join('')+'</div>';
 const table='<div class="label">ПО УРОВНЯМ · ТАБЛИЦУ МОЖНО ПРОКРУТИТЬ</div><div class="sudoku-stats-wrap"><table class="sudoku-stats-table"><thead><tr><th>Уровень</th><th>Начато</th><th>Решено</th><th>Доля</th><th>Проиграно</th><th>Брошено</th><th>Лучшее</th><th>Среднее</th><th>Время</th><th>Ошибки</th><th>Подсказки</th><th>Текущая серия</th><th>Лучшая серия</th></tr></thead><tbody>'+rows.map(({level,stats:r})=>'<tr><td>'+level.label+'</td><td>'+r.started+'</td><td>'+r.solved+'</td><td>'+(r.started?Math.round(r.solved/r.started*100):0)+'%</td><td>'+r.failed+'</td><td>'+r.abandoned+'</td><td>'+(r.bestMs===null?'—':formatSudokuTime(r.bestMs))+'</td><td>'+(r.solved?formatSudokuTime(r.solvedMs/r.solved):'—')+'</td><td>'+formatSudokuTime(r.playedMs)+'</td><td>'+r.errors+'</td><td>'+r.hints+'</td><td>'+r.streak+'</td><td>'+r.bestStreak+'</td></tr>').join('')+'</tbody></table></div><p class="dialog-hint">Начатая игра входит в общее число, даже если она ещё не завершена. Ошибки и подсказки учитываются и после отмены хода.</p>';
 $('#stats-content').insertAdjacentHTML('beforeend',summary+table);
}

function saveSession(){
 if(restoringSession||(state.game==='sudoku'&&(sudokuGenerating||!state.sudoku)))return;
 try{const {chess,serial,...data}=state;const moves=chess.history({verbose:true}).map(m=>({from:m.from,to:m.to,promotion:m.promotion}));const payload={version:2,data,moves,title:$('#status-title').textContent,detail:$('#status-detail').textContent};const json=JSON.stringify(payload,(_k,v)=>v instanceof Map?{__map:[...v]}:v);localStorage.setItem(PER_GAME+state.game,json);localStorage.setItem(SESSION_KEY,json);}catch{}
}
function restoreSession(game){
 try{const raw=localStorage.getItem(PER_GAME+game)||localStorage.getItem(SESSION_KEY);if(!raw)return false;const saved=JSON.parse(raw,(_k,v)=>v&&v.__map?new Map(v.__map):v);if(saved.version!==2||!saved.data||(game==='sudoku'&&!saved.data.sudoku)||saved.data.game!==game||!['chess','checkers','russian','solitaire','puzzle','sudoku'].includes(game))return false;
  restoringSession=true;const serial=state.serial;Object.assign(state,saved.data);state.epNotice=saved.data.epNotice||null;state.serial=serial+1;const wasBusy=state.busy;state.busy=false;state.chess=state.game==='puzzle'?new Chess(activePuzzle().fen):new Chess();for(const m of saved.moves||[])state.chess.move(m);state.positions=state.positions instanceof Map?state.positions:new Map();state.undos=Array.isArray(state.undos)?state.undos:[];if(state.clock)state.clock.last=Date.now();if(state.game==='sudoku'&&state.sudoku)state.sudoku.lastTick=Date.now();updateLabels();setStatus(saved.title||'Продолжай игру',saved.detail||'Партия восстановлена.');const oldLoss=state.game==='sudoku'&&!state.over&&state.sudoku.errors>=3;if(oldLoss)finishSudokuLost();render();restoringSession=false;if(oldLoss)saveSession();
  if(!state.over&&state.game==='chess'&&state.chess.turn()!==state.human)queueBot();else if(!state.over&&(state.game==='checkers'||state.game==='russian')&&state.turn!==state.human)queueBot();else if(!state.over&&state.game==='puzzle'&&wasBusy&&state.pendingPuzzleReply)queuePuzzleReply();return true;
 }catch{restoringSession=false;return false;}
}
function initialGame(){try{const saved=JSON.parse(localStorage.getItem(SESSION_KEY)||'null');return saved?.data?.game||'chess';}catch{return 'chess';}}
function readStats(){try{const v=JSON.parse(localStorage.getItem(STATS_KEY)||'{}');return {chess:v.chess||0,checkers:v.checkers||0,solitaire:v.solitaire||0,puzzles:Array.isArray(v.puzzles)?v.puzzles:[]};}catch{return {chess:0,checkers:0,solitaire:0,puzzles:[]};}}
function writeStats(data){try{localStorage.setItem(STATS_KEY,JSON.stringify(data));}catch{}}
function recordWin(game){if(state.credited)return;state.credited=true;const stats=readStats();if(game==='chess')stats.chess++;else if(game==='solitaire')stats.solitaire++;else stats.checkers++;writeStats(stats);}
function recordPuzzle(){const stats=readStats(),id=state.puzzleLevel+':'+state.puzzleIndex;if(!stats.puzzles.includes(id)){stats.puzzles.push(id);writeStats(stats);}}
function showStats(){if(state.game==='sudoku')syncSudoku(true,true);const a=readStats(),won=a.chess+a.checkers+a.solitaire;const medals=[[a.chess>0,'Первая победа в шахматах'],[a.checkers>0,'Первая победа в шашках'],[a.solitaire>0,'Первый собранный пасьянс'],[a.puzzles.length>0,'Первая решённая задача'],[a.puzzles.length>=5,'Пять решённых задач'],[won>=10,'Десять побед'],[Object.values(sudokuStats.levels).some(row=>row.solved>0),'Первое решённое судоку'],[Object.values(sudokuStats.levels).every(row=>row.solved>0),'Судоку: все семь уровней']];$('#stats-content').innerHTML='<div class="stats-grid">'+[[a.chess,'Побед в шахматах'],[a.checkers,'Побед в шашках'],[a.solitaire,'Собрано пасьянсов'],[a.puzzles.length,'Решено задач']].map(([n,label])=>'<div class="stat-item"><strong>'+n+'</strong><span>'+label+'</span></div>').join('')+'</div><div class="label">ДОСТИЖЕНИЯ</div><ul class="achievement-list">'+medals.map(([earned,label])=>'<li class="'+(earned?'earned':'')+'">'+(earned?'✦':'○')+' '+label+'</li>').join('')+'</ul>';appendSudokuStats();}
$('#stats-button').addEventListener('click',()=>{showStats();$('#stats-dialog').showModal();});$('#stats-close').addEventListener('click',()=>$('#stats-dialog').close());$('#stats-reset').addEventListener('click',()=>{if(confirm('Удалить всю статистику и достижения на этом устройстве?')){if(state.game==='sudoku')syncSudoku(true,true);writeStats({chess:0,checkers:0,solitaire:0,puzzles:[]});sudokuStats=newSudokuStats();persistSudokuStats();showStats();}});
const AudioEngine=window.AudioContext||window.webkitAudioContext;let soundsOn=!!AudioEngine&&getPreference('hod-sound','off')==='on',audioContext=null;
function updateSound(){$('#sound-toggle').disabled=!AudioEngine;$('#sound-toggle').setAttribute('aria-checked',String(soundsOn));$('#sound-desc').textContent=AudioEngine?'Короткие звуки игры':'Звуки не поддерживаются браузером';}
function playGameSound(){if(!soundsOn||!AudioEngine)return;try{audioContext??=new AudioEngine();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;oscillator.type='sine';oscillator.frequency.setValueAtTime(480,t);oscillator.frequency.exponentialRampToValueAtTime(270,t+.075);gain.gain.setValueAtTime(.045,t);gain.gain.exponentialRampToValueAtTime(.001,t+.1);oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(t);oscillator.stop(t+.11);}catch{}}
$('#sound-toggle').addEventListener('click',()=>{soundsOn=!soundsOn;savePreference('hod-sound',soundsOn?'on':'off');updateSound();if(soundsOn)playGameSound();});updateSound();
let lastClockSave=0;
setInterval(()=>{if(state.over||document.hidden)return;if(state.game==='sudoku'&&state.sudoku){syncSudoku();showSudokuMeta();}else if(state.game==='chess'&&state.clock){if(!syncClock())return;showClock();}else return;const now=Date.now();if(now-lastClockSave>1000){lastClockSave=now;saveSession();}},200);
document.addEventListener('visibilitychange',()=>{if(state.over)return;if(state.game==='sudoku'&&state.sudoku){if(document.hidden)syncSudoku(true,true);else state.sudoku.lastTick=Date.now();showSudokuMeta();saveSession();}else if(state.game==='chess'&&state.clock){if(document.hidden)syncClock(true);else state.clock.last=Date.now();showClock();saveSession();}});
window.addEventListener('pagehide',()=>{if(state.game==='sudoku'&&state.sudoku&&!document.hidden)syncSudoku(true,true);if(state.game==='chess'&&state.clock&&!document.hidden)syncClock();saveSession();});
if(!restoreSession(initialGame()))restart();
