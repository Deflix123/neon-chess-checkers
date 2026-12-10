import {Chess} from './vendor/chess.js';
import {initialBoard, copyBoard, legalTurns, applyStep, applyTurn, other} from './checkers.js';
import {newSolitaire, draw as solDraw, move as solMove, won as solWon, clone as solClone, SUITS} from './solitaire.js';

const $ = s => document.querySelector(s);
const boardEl=$('#board');
const state={game:'chess',level:'medium',human:'w',savedHuman:'w',puzzleIndex:0,solitaire:null,solSelected:null,undos:[],palette:'violet',style:'classic',chess:new Chess(),checkers:initialBoard(),turn:'w',selected:null,paths:null,stepIndex:0,taken:[],last:[],busy:false,over:false,serial:0,quiet:0,positions:new Map()};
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
 '8/6p1/2k5/2r3Pp/P4P2/5K1P/2br4/2B5 b - - 2 36'
];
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
  $('#game-title').innerHTML=(state.game==='solitaire'?'Пасьянс «Косынка»':state.game==='puzzle'?'Головоломки':state.game==='chess'?'Шахматы':state.game==='russian'?'Русские шашки':'Английские шашки')+' <span>✦</span>';
  $('#human-sub').textContent=state.game==='solitaire'?'Собери все четыре масти':'Играешь '+(state.human==='w'?'белыми':'чёрными');
  const puzzle=state.game==='puzzle',solitaire=state.game==='solitaire';
  $('#opponent-name').textContent=solitaire?'Пасьянс для одного':puzzle?'Шахматная задача':'Неоновый бот';
  $('#opponent-tag').textContent=solitaire?'КОСЫНКА':puzzle?'МАТ В 1':'БОТ';
  $('#bot-sub').textContent=solitaire?'Раздача по одной карте':puzzle?'Найди мат в один ход':names[state.level]+' уровень · '+(state.human==='w'?'чёрные':'белые');
  $('#difficulty-group').hidden=puzzle||solitaire;$('#color-group').hidden=puzzle||solitaire;$('#puzzle-controls').hidden=!puzzle;
  $('#puzzle-count').textContent='Задача '+(state.puzzleIndex+1)+' из '+puzzles.length;
  $('#new-game span:first-child').textContent=puzzle?'Начать задачу заново':'Новая игра';
  $('#restart-note').textContent=solitaire?'Новая игра перемешает и раздаст карты заново.':puzzle?'Цвет и положение фигур заданы условием задачи.':'Смена игры, цвета или уровня начнёт новую партию.';
  $('#difficulty-hint').textContent=hints[state.level];
  $('#rules-note').textContent=state.game==='solitaire'?'Нажми на карту, затем на стопку. Открой колоду, нажав на рубашку.':state.game==='puzzle'?'Найди ход, который сразу поставит мат. Неверный ход можно попробовать снова.':state.game==='chess'?'Нажми на фигуру, затем на подсвеченную клетку. Превращение пешки — в ферзя.':state.game==='russian'?'Русские шашки: простые бьют назад, дамки ходят по всей диагонали.':'Английские шашки: взятие обязательно, а дамка ходит на одну клетку.';
  document.querySelectorAll('[data-game]').forEach(b=>b.classList.toggle('active',b.dataset.game===state.game));
  document.querySelectorAll('#difficulty button').forEach(b=>b.classList.toggle('active',b.dataset.value===state.level));
  document.querySelectorAll('#color button').forEach(b=>b.classList.toggle('active',b.dataset.value===(state.human==='w'?'white':'black')));
  document.querySelectorAll('#palette button').forEach(b=>b.classList.toggle('active',b.dataset.value===state.palette));
  $('#piece-style').value=state.style; palette();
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
 pendingSolMotion='move';state.solSelected=null;if(solWon(state.solitaire)){state.over=true;setStatus('Пасьянс собран!','Все четыре масти на своих местах.');}else setStatus('Отличный ход','Продолжай собирать карты по мастям.');render();return true;
}
function selectSol(source){state.solSelected=source;setStatus('Карта выбрана','Теперь нажми на стопку назначения.');render();}
function renderSolitaire(){
 const root=$('#solitaire'),game=state.solitaire;root.innerHTML='';
 const label=document.createElement('p');label.className='sol-label';label.textContent='КОЛОДА · ОТКРЫТАЯ КАРТА                    ДОМА ПО МАСТЯМ';root.appendChild(label);
 const top=document.createElement('div');top.className='sol-top';
 const stock=game.stock.length?cardButton(game.stock.at(-1),''):slot('Перевернуть колоду','↻');stock.setAttribute('aria-label',game.stock.length?'Взять карту из колоды, осталось '+game.stock.length:'Перевернуть колоду');
 if(game.stock.length){const count=document.createElement('span');count.className='sol-stock-count';count.textContent=game.stock.length;stock.appendChild(count);}
 stock.addEventListener('click',()=>{if(state.over)return;rememberUndo();const action=game.stock.length?'draw':'recycle';if(!solDraw(game)){state.undos.pop();setStatus('Колода пуста','Карт для переворота больше нет.');}else {pendingSolMotion=action;setStatus('Карта открыта','Выбери карту и стопку назначения.');}state.solSelected=null;render();});top.appendChild(stock);
 const waste=game.waste.at(-1);const wasteEl=waste?cardButton(waste,'открытая карта'):slot('Открытая карта пуста','');if(state.solSelected?.type==='waste')wasteEl.classList.add('selected-card');wasteEl.addEventListener('click',()=>{if(!state.over&&waste)selectSol({type:'waste'});});top.appendChild(wasteEl);
 const spacer=document.createElement('div');top.appendChild(spacer);
 game.foundation.forEach((pile,column)=>{const card=pile.at(-1),button=card?cardButton(card,'дом '+suitName[SUITS[column]]):slot('Дом '+suitName[SUITS[column]],suitSymbol[SUITS[column]]);if(state.solSelected?.type==='foundation'&&state.solSelected.column===column)button.classList.add('selected-card');button.addEventListener('click',()=>{if(state.over)return;if(state.solSelected){if(state.solSelected.type==='foundation'&&state.solSelected.column===column){state.solSelected=null;render();}else attemptSolMove({type:'foundation',column});}else if(card)selectSol({type:'foundation',column});});top.appendChild(button);});root.appendChild(top);
 const table=document.createElement('div');table.className='sol-tableau';game.tableau.forEach((pile,column)=>{const el=document.createElement('div');el.className='sol-column';if(!pile.length){const empty=slot('Пустой столбец '+(column+1),'＋');empty.addEventListener('click',()=>attemptSolMove({type:'tableau',column}));el.appendChild(empty);}pile.forEach((card,index)=>{const b=cardButton(card,'столбец '+(column+1));if(state.solSelected?.type==='tableau'&&state.solSelected.column===column&&index>=state.solSelected.index)b.classList.add('selected-card');b.addEventListener('click',()=>{if(state.over||!card.up)return;if(state.solSelected){if(state.solSelected.type==='tableau'&&state.solSelected.column===column){selectSol({type:'tableau',column,index});}else attemptSolMove({type:'tableau',column});}else selectSol({type:'tableau',column,index});});el.appendChild(b);});table.appendChild(el);});root.appendChild(table);
}
function getLegalSquares(){
 if(!state.selected)return [];
 if(isChess())return state.chess.moves({square:pos(...state.selected),verbose:true}).map(m=>[8-Number(m.to[1]),files.indexOf(m.to[0])]);
 return (state.paths||[]).map(p=>[p.steps[state.stepIndex].r,p.steps[state.stepIndex].c]);
}
function render(){
 const solitaire=state.game==='solitaire';$('#chess-board-shell').hidden=solitaire;$('#solitaire').hidden=!solitaire;
 if(solitaire){const motion=pendingSolMotion;const before=motion?captureCardRects():null;pendingSolMotion='';renderSolitaire();if(before)runCardMotions(before,motion);$('#turn-indicator').style.visibility=state.over?'hidden':'visible';$('#undo').disabled=state.undos.length===0;return;}
 const oldRects=pendingBoardMotions.length?captureBoardRects():null;
 boardEl.innerHTML=''; const legal=getLegalSquares();const reversed=state.human==='b';
 for(let vr=0;vr<8;vr++) for(let vc=0;vc<8;vc++){
   const r=reversed?7-vr:vr,c=reversed?7-vc:vc;let p=isChess()?state.chess.get(pos(r,c)):state.checkers[r][c];
   const cell=document.createElement('button');cell.type='button';cell.setAttribute('role','gridcell');cell.className='square '+((r+c)%2?'dark':'light');cell.dataset.pos=pos(r,c);
   if(same(state.selected,[r,c]))cell.classList.add('selected');
   if(state.last.some(x=>same(x,[r,c])))cell.classList.add('last');
   if(state.taken.some(x=>same(x,[r,c])))cell.classList.add('captured-piece');
   if(legal.some(x=>same(x,[r,c])))cell.classList.add('legal');if(p)cell.classList.add('has-piece');
   cell.setAttribute('aria-label',pos(r,c)+(p?', '+(p.color==='w'?'белая ':'чёрная ')+(isChess()?({k:'король',q:'ферзь',r:'ладья',b:'слон',n:'конь',p:'пешка'}[p.type]):p.king?'дамка':'шашка'):''));
   if(p){const piece=document.createElement('span');piece.setAttribute('aria-hidden','true');piece.className=(isChess()?'piece ':'checker ')+(p.color==='w'?'white':'black');piece.textContent=isChess()?glyph[p.color][p.type]:(p.king?'♛':'');cell.appendChild(piece);}
   if(vc===0){const el=document.createElement('span');el.className='coord rank';el.textContent=8-r;cell.appendChild(el)}
   if(vr===7){const el=document.createElement('span');el.className='coord file';el.textContent=files[c];cell.appendChild(el)}
   cell.addEventListener('click',()=>onSquare(r,c));boardEl.appendChild(cell);
 }
 if(oldRects)runBoardMotions(oldRects);
 $('#turn-indicator').style.visibility=(!state.busy&&!state.over)?'visible':'hidden';
 $('#undo').disabled=state.undos.length===0;
}
function restart(){
 stopMotions();state.serial++;state.undos=[];state.solSelected=null;state.solitaire=state.game==='solitaire'?newSolitaire():null;state.chess=state.game==='puzzle'?new Chess(puzzles[state.puzzleIndex]):new Chess();if(state.game==='puzzle')state.human=state.chess.turn();state.checkers=initialBoard();state.turn='w';state.selected=null;state.paths=null;state.stepIndex=0;state.taken=[];state.last=[];state.busy=false;state.over=false;state.quiet=0;state.positions=new Map();
 state.positions.set(checkersKey(),'1'); updateLabels();
 if(state.game==='solitaire')setStatus('Собери пасьянс','Нажми на колоду или выбери карту и стопку.');
 else if(state.game==='puzzle')setStatus('Мат в один ход','Ход '+(state.human==='w'?'белых':'чёрных')+'. Найди решение.');
 else setStatus(state.human==='w'?'Твой ход':'Ход бота',state.human==='w'?'Выбери фигуру, чтобы начать игру':'Бот играет белыми и ходит первым.');
 render(); if(state.game!=='puzzle'&&state.game!=='solitaire'&&state.human==='b')queueBot();
}
function onSquare(r,c){
 if(state.busy||state.over)return;
 if(isChess()){
   const p=state.chess.get(pos(r,c));
   if(state.selected){const move=state.chess.moves({square:pos(...state.selected),verbose:true}).find(m=>m.to===pos(r,c));
     if(move){const from=state.selected;rememberUndo();queueChessMotion(move);state.chess.move({from:pos(...from),to:pos(r,c),promotion:'q'});state.last=[from,[r,c]];state.selected=null;if(state.game==='puzzle'){if(state.chess.isCheckmate()){state.over=true;setStatus('Верно, мат!','Задача решена. Переходи к следующей.');}else{state.chess.undo();state.undos.pop();pendingBoardMotions=[];queueBoardMotion(from,[[r,c]],true);state.last=[];setStatus('Пока не мат','Попробуй другой ход — позиция восстановлена.');}render();}else afterHuman();return;}}
   state.selected=p&&p.color===state.human?[r,c]:null;render();return;
 }
 const p=state.checkers[r][c];
 if(state.selected && state.paths){
   const matching=state.paths.filter(path=>path.steps[state.stepIndex].r===r&&path.steps[state.stepIndex].c===c);
   if(matching.length){const step=matching[0].steps[state.stepIndex];if(state.stepIndex===0)rememberUndo();const currentUndo=state.undos.at(-1);if(state.stepIndex===0)currentUndo.checkerMotions.push({from:[...state.selected],path:[[r,c]]});else currentUndo.checkerMotions.at(-1).path.push([r,c]);queueBoardMotion(state.selected,[[r,c]]);state.checkers=applyStep(state.checkers,state.selected,step,variant()!=='russian');if(step.capture&&variant()==='russian')state.taken.push(step.capture);state.last=[state.selected,[r,c]];state.selected=[r,c];state.paths=matching;state.stepIndex++;
     if(matching[0].steps.length>state.stepIndex){setStatus('Продолжай взятие','Этой шашкой нужно побить дальше.');render();return;}
     const captured=matching[0].steps.some(s=>s.capture);if(variant()==='russian')for(const [tr,tc] of state.taken)state.checkers[tr][tc]=null;finishCheckersTurn(captured);afterHuman();return;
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
 state.undos.push({moves:isChess()&&state.game!=='puzzle'?state.chess.history({verbose:true}).map(m=>({from:m.from,to:m.to,promotion:m.promotion})):null,
  solitaire:state.game==='solitaire'?solClone(state.solitaire):null,checkers:copyBoard(state.checkers),checkerMotions:[],turn:state.turn,quiet:state.quiet,positions:new Map(state.positions),last:state.last.map(sq=>[...sq])});
}
function undoMove(){
 if(!state.undos.length)return;
 const previous=state.undos.pop();stopMotions();if(state.game==='solitaire')pendingSolMotion='undo';
 if(state.game==='puzzle'&&state.last.length===2)queueBoardMotion(state.last[1],[state.last[0]]);
 if(state.game==='chess')for(const move of state.chess.history({verbose:true}).slice(previous.moves.length)){
  const actual=state.chess.get(move.to);if(!actual||actual.color!==move.color||actual.type!==(move.promotion||move.piece))continue;
  const from=boardCoord(move.from),to=boardCoord(move.to);queueBoardMotion(to,[from]);
  if(move.piece==='k'&&Math.abs(to[1]-from[1])===2){const side=to[1]>from[1];queueBoardMotion([from[0],side?5:3],[[from[0],side?7:0]]);}
 }
 if(state.game==='checkers'||state.game==='russian')for(const motion of previous.checkerMotions){
  const end=motion.path.at(-1),current=state.checkers[end[0]][end[1]],original=previous.checkers[motion.from[0]][motion.from[1]];
  if(current&&original&&current.color===original.color)queueBoardMotion(end,[...motion.path.slice(0,-1).reverse(),motion.from]);
 }
 state.serial++;state.busy=false;state.over=false;
 if(state.game==='solitaire'){state.solitaire=solClone(previous.solitaire);state.solSelected=null;}
 else if(state.game==='puzzle')state.chess=new Chess(puzzles[state.puzzleIndex]);
 else if(state.game==='chess'){state.chess=new Chess();for(const move of previous.moves)state.chess.move(move);}
 else {state.checkers=copyBoard(previous.checkers);state.turn=previous.turn;state.quiet=previous.quiet;state.positions=new Map(previous.positions);}
 state.selected=null;state.paths=null;state.stepIndex=0;state.taken=[];state.last=previous.last;
 if(state.game==='solitaire')setStatus('Ход отменён','Продолжай собирать пасьянс.');
 else if(state.game==='puzzle')setStatus('Ход отменён','Найди мат в один ход.');
 else if(state.game==='chess'&&state.chess.isCheck())setStatus('Ход отменён — шах!','Твой король под атакой. Защити его.');
 else setStatus('Ход отменён','Попробуй другой ход.');
 render();
}
function checkersKey(){return state.turn+':'+state.checkers.map(row=>row.map(p=>!p?'.':p.color+(p.king?'K':'M')).join(',')).join('/');}
function finishCheckersTurn(captured){state.turn=other(state.turn);state.selected=null;state.paths=null;state.stepIndex=0;state.taken=[];state.quiet=captured?0:state.quiet+1;const key=checkersKey();state.positions.set(key,Number(state.positions.get(key)||0)+1);}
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
 if(state.quiet>=80)return {title:'Ничья',detail:'80 полуходов без взятия — игра закончена вничью.'};
 return null;
}
function afterHuman(){const res=result();if(res){endGame(res);return;}queueBot();}
function endGame(res){state.over=true;state.busy=false;setStatus(res.title,res.detail);render();}
function queueBot(){
 state.busy=true;state.selected=null;setStatus('Бот думает','Секунду, соперник выбирает ход…');render();const serial=state.serial;
 setTimeout(()=>{if(serial!==state.serial)return;
   if(state.game==='chess'){
     const move=chessBot();if(move){queueChessMotion(move);state.chess.move(move);state.last=[[8-Number(move.from[1]),files.indexOf(move.from[0])],[8-Number(move.to[1]),files.indexOf(move.to[0])]];}
   } else {
     const move=checkersBot();if(move){const path=move.steps.map(step=>[step.r,step.c]);if(state.undos.length)state.undos.at(-1).checkerMotions.push({from:[...move.from],path});queueBoardMotion(move.from,path);state.checkers=applyTurn(state.checkers,move,variant());const step=move.steps[move.steps.length-1];state.last=[move.from,[step.r,step.c]];finishCheckersTurn(move.steps.some(s=>s.capture));}
   }
   state.busy=false;const res=result();if(res){endGame(res);return;}
   const check=state.game==='chess'&&state.chess.isCheck();setStatus(check?'Шах! Твой ход':'Твой ход',check?'Твой король под атакой. Защити его.':state.game==='chess'?'Выбери фигуру и клетку для хода.':'Выбери шашку и подсвеченную клетку.');render();
 },430);
}
const pieceValue={p:100,n:320,b:330,r:500,q:900,k:0};
function chessEval(ch,bot){if(ch.isCheckmate())return ch.turn()===bot?-100000:100000;if(ch.isDraw())return 0;let score=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=ch.get(pos(r,c));if(p){const center=3.5-(Math.abs(3.5-r)+Math.abs(3.5-c))/2;const advance=p.color==='w'?6-r:r-1;const val=pieceValue[p.type]+(p.type==='p'?advance*5:0)+(p.type==='n'||p.type==='b'?center*6:0);score+=(p.color===bot?1:-1)*val;}}return score;}
function chessMoves(ch){return ch.moves({verbose:true}).sort((a,b)=>((b.captured?pieceValue[b.captured]:0)+(b.promotion?800:0))-((a.captured?pieceValue[a.captured]:0)+(a.promotion?800:0)));}
function chessSearch(ch,depth,alpha,beta,bot){if(depth===0||ch.isGameOver())return chessEval(ch,bot);const maximize=ch.turn()===bot;let best=maximize?-Infinity:Infinity;const moves=chessMoves(ch);for(const m of moves){ch.move(m);const v=chessSearch(ch,depth-1,alpha,beta,bot);ch.undo();if(maximize){best=Math.max(best,v);alpha=Math.max(alpha,best);}else{best=Math.min(best,v);beta=Math.min(beta,best);}if(beta<=alpha)break;}return best;}
function chessBot(){const ch=state.chess,moves=chessMoves(ch);if(!moves.length)return null;if(state.level==='easy')return moves[Math.floor(Math.random()*moves.length)];const depth=state.level==='hard'?3:2;let best=-Infinity,candidates=[];for(const m of moves){ch.move(m);const score=chessSearch(ch,depth-1,-Infinity,Infinity,other(state.human));ch.undo();if(score>best+0.01){best=score;candidates=[m];}else if(Math.abs(score-best)<0.01)candidates.push(m);}return candidates[Math.floor(Math.random()*candidates.length)];}
function checkerEval(board,bot){let score=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(p){const advance=p.color==='w'?7-r:r;score+=(p.color===bot?1:-1)*(p.king?180:100+advance*4);}}return score;}
function checkerSearch(board,turn,depth,alpha,beta,bot,budget){if(budget.left--<=0)return checkerEval(board,bot);const moves=legalTurns(board,turn,variant());if(!moves.length)return turn===bot?-100000:100000;if(!depth)return checkerEval(board,bot);const max=turn===bot;let best=max?-Infinity:Infinity;for(const m of moves){const value=checkerSearch(applyTurn(board,m,variant()),other(turn),depth-1,alpha,beta,bot,budget);if(max){best=Math.max(best,value);alpha=Math.max(alpha,best);}else{best=Math.min(best,value);beta=Math.min(beta,best);}if(beta<=alpha||budget.left<=0)break;}return best;}
function checkersBot(){const bot=other(state.human),moves=legalTurns(state.checkers,bot,variant());if(!moves.length)return null;if(state.level==='easy')return moves[Math.floor(Math.random()*moves.length)];const depth=state.level==='hard'?(variant()==='russian'?4:5):3;let best=-Infinity,candidates=[];for(const m of moves){const budget={left:2000};const score=checkerSearch(applyTurn(state.checkers,m,variant()),state.human,depth-1,-Infinity,Infinity,bot,budget);if(score>best){best=score;candidates=[m];}else if(score===best)candidates.push(m);}return candidates[Math.floor(Math.random()*candidates.length)];}

document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>{if(state.game!==b.dataset.game){if(state.game!=='puzzle'&&b.dataset.game==='puzzle')state.savedHuman=state.human;if(state.game==='puzzle'&&b.dataset.game!=='puzzle')state.human=state.savedHuman;state.game=b.dataset.game;restart();}}));
document.querySelectorAll('#difficulty button').forEach(b=>b.addEventListener('click',()=>{if(state.level!==b.dataset.value){state.level=b.dataset.value;restart();}}));
document.querySelectorAll('#color button').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.value==='white'?'w':'b';if(state.human!==c){state.human=c;restart();}}));
document.querySelectorAll('#palette button').forEach(b=>b.addEventListener('click',()=>{state.palette=b.dataset.value;updateLabels();}));
$('#piece-style').addEventListener('change',e=>{state.style=e.target.value;updateLabels();});
$('#restart').addEventListener('click',restart);$('#new-game').addEventListener('click',restart);$('#undo').addEventListener('click',undoMove);
$('#puzzle-prev').addEventListener('click',()=>{state.puzzleIndex=(state.puzzleIndex+puzzles.length-1)%puzzles.length;restart();});
$('#puzzle-next').addEventListener('click',()=>{state.puzzleIndex=(state.puzzleIndex+1)%puzzles.length;restart();});
$('#puzzle-hint').addEventListener('click',()=>{if(state.over){setStatus('Уже решено!','Выбери следующую задачу или начни эту заново.');return;}const ch=state.chess;const moves=ch.moves({verbose:true});for(const move of moves){ch.move(move);const mate=ch.isCheckmate();ch.undo();if(mate){state.selected=[8-Number(move.from[1]),files.indexOf(move.from[0])];setStatus('Подсказка','Попробуй сходить фигурой с клетки '+move.from.toUpperCase()+'.');render();return;}}});
$('#rules-button').addEventListener('click',()=>{
 const chess=isChess(),russian=state.game==='russian',puzzle=state.game==='puzzle',solitaire=state.game==='solitaire';
 $('#rules-title').textContent=solitaire?'Пасьянс «Косынка»':puzzle?'Как решать головоломки':chess?'Как играть в шахматы':russian?'Русские шашки':'Английские шашки';
 $('#rules-content').innerHTML=solitaire?'<p>Цель — собрать четыре масти в домах: от туза до короля.</p><ul><li>Нажми на колоду, чтобы открыть одну карту. Когда колода закончится, нажми ещё раз, чтобы перевернуть открытые карты; количество проходов не ограничено.</li><li>Нажми на открытую карту или последовательность, затем на целевой столбец либо дом. На столбцы кладут карты на единицу младше и другого цвета. В пустой столбец можно положить короля или стопку, начинающуюся с короля.</li><li>В дом помещают карты одной масти по возрастанию, начиная с туза. Карту из дома можно вернуть на столбец.</li><li>Кнопка «Вернуть ход» отменяет последний ход или открытие карты. Не каждая случайная раздача обязательно имеет решение.</li></ul>':puzzle?'<p>В каждой задаче найди ход, который сразу ставит мат королю соперника. Цвет хода указан под доской.</p><ul><li>Выбери фигуру, затем клетку назначения. Неверный ход автоматически отменяется.</li><li>Кнопка «Подсказка» выделит фигуру, которой можно поставить мат.</li><li>Кнопки «Назад» и «Далее» переключают задачи. Прогресс не сохраняется после обновления страницы.</li></ul>':chess?'<p>Выбери свою фигуру, затем нажми на подсвеченную клетку. Белые ходят первыми.</p><ul><li>Цель — поставить мат королю соперника.</li><li>Поддерживаются рокировка, взятие на проходе и ничья по правилам шахмат.</li><li>Пешка, достигшая последней горизонтали, автоматически превращается в ферзя.</li></ul>':russian?'<p>Русские шашки, доска 8 × 8. Белые ходят первыми.</p><ul><li>Простая шашка ходит на одну клетку вперёд и бьёт вперёд и назад, перепрыгивая через соперника.</li><li>Дамка ходит по диагонали на любое количество свободных клеток. При взятии она перепрыгивает через одну шашку и может остановиться на любой свободной клетке за ней.</li><li>Взятие обязательно; при наличии выбора можно взять любым разрешённым способом. Если взятие продолжается, нужно бить дальше той же шашкой.</li><li>Побитые шашки снимаются в конце хода и до этого не дают пройти через себя ещё раз. При достижении последней горизонтали во время взятия простая сразу становится дамкой и продолжает бить как дамка.</li><li>Здесь действует упрощённое правило ничьей: тройное повторение позиции или 80 полуходов без взятия; остальные специальные правила ничьей не реализованы.</li></ul>':'<p>Английские шашки, доска 8 × 8. Белые ходят первыми.</p><ul><li>Простая шашка ходит на одну клетку вперёд и бьёт только вперёд. Взятие обязательно.</li><li>Если можно бить дальше, продолжай ход той же шашкой.</li><li>Дойдя до края, шашка становится дамкой, и ход заканчивается. Дамка ходит и бьёт на одну клетку вперёд или назад.</li><li>Здесь действует упрощённое правило ничьей: тройное повторение позиции или 80 полуходов без взятия.</li></ul>';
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
restart();
