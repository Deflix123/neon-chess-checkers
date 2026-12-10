import {Chess} from './vendor/chess.js';
import {initialBoard, copyBoard, legalTurns, applyStep, applyTurn, other} from './checkers.js';

const $ = s => document.querySelector(s);
const boardEl=$('#board');
const state={game:'chess',level:'medium',human:'w',savedHuman:'w',puzzleIndex:0,undos:[],palette:'violet',style:'classic',chess:new Chess(),checkers:initialBoard(),turn:'w',selected:null,paths:null,stepIndex:0,taken:[],last:[],busy:false,over:false,serial:0,quiet:0,positions:new Map()};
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
function palette(){const colors={violet:['#e4d9ef','#6c508f'],aqua:['#d8ece7','#3d807d'],sunset:['#f4dfd9','#aa607e']}[state.palette];boardEl.style.setProperty('--light',colors[0]);boardEl.style.setProperty('--dark',colors[1]);boardEl.className='board piece-style-'+state.style;}
function updateLabels(){
  $('#game-title').innerHTML=(state.game==='puzzle'?'Головоломки':state.game==='chess'?'Шахматы':state.game==='russian'?'Русские шашки':'Английские шашки')+' <span>✦</span>';
  $('#human-sub').textContent='Играешь '+(state.human==='w'?'белыми':'чёрными');
  const puzzle=state.game==='puzzle';
  $('#opponent-name').textContent=puzzle?'Шахматная задача':'Неоновый бот';
  $('#opponent-tag').textContent=puzzle?'МАТ В 1':'БОТ';
  $('#bot-sub').textContent=puzzle?'Найди мат в один ход':names[state.level]+' уровень · '+(state.human==='w'?'чёрные':'белые');
  $('#difficulty-group').hidden=puzzle;$('#color-group').hidden=puzzle;$('#puzzle-controls').hidden=!puzzle;
  $('#puzzle-count').textContent='Задача '+(state.puzzleIndex+1)+' из '+puzzles.length;
  $('#new-game span:first-child').textContent=puzzle?'Начать задачу заново':'Новая игра';
  $('#restart-note').textContent=puzzle?'Цвет и положение фигур заданы условием задачи.':'Смена игры, цвета или уровня начнёт новую партию.';
  $('#difficulty-hint').textContent=hints[state.level];
  $('#rules-note').textContent=state.game==='puzzle'?'Найди ход, который сразу поставит мат. Неверный ход можно попробовать снова.':state.game==='chess'?'Нажми на фигуру, затем на подсвеченную клетку. Превращение пешки — в ферзя.':state.game==='russian'?'Русские шашки: простые бьют назад, дамки ходят по всей диагонали.':'Английские шашки: взятие обязательно, а дамка ходит на одну клетку.';
  document.querySelectorAll('[data-game]').forEach(b=>b.classList.toggle('active',b.dataset.game===state.game));
  document.querySelectorAll('#difficulty button').forEach(b=>b.classList.toggle('active',b.dataset.value===state.level));
  document.querySelectorAll('#color button').forEach(b=>b.classList.toggle('active',b.dataset.value===(state.human==='w'?'white':'black')));
  document.querySelectorAll('#palette button').forEach(b=>b.classList.toggle('active',b.dataset.value===state.palette));
  $('#piece-style').value=state.style; palette();
}
function getLegalSquares(){
 if(!state.selected)return [];
 if(isChess())return state.chess.moves({square:pos(...state.selected),verbose:true}).map(m=>[8-Number(m.to[1]),files.indexOf(m.to[0])]);
 return (state.paths||[]).map(p=>[p.steps[state.stepIndex].r,p.steps[state.stepIndex].c]);
}
function render(){
 boardEl.innerHTML=''; const legal=getLegalSquares();const reversed=state.human==='b';
 for(let vr=0;vr<8;vr++) for(let vc=0;vc<8;vc++){
   const r=reversed?7-vr:vr,c=reversed?7-vc:vc;let p=isChess()?state.chess.get(pos(r,c)):state.checkers[r][c];
   const cell=document.createElement('button');cell.type='button';cell.setAttribute('role','gridcell');cell.className='square '+((r+c)%2?'dark':'light');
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
 $('#turn-indicator').style.visibility=(!state.busy&&!state.over)?'visible':'hidden';
 $('#undo').disabled=state.undos.length===0;
}
function restart(){
 state.serial++;state.undos=[];state.chess=state.game==='puzzle'?new Chess(puzzles[state.puzzleIndex]):new Chess();if(state.game==='puzzle')state.human=state.chess.turn();state.checkers=initialBoard();state.turn='w';state.selected=null;state.paths=null;state.stepIndex=0;state.taken=[];state.last=[];state.busy=false;state.over=false;state.quiet=0;state.positions=new Map();
 state.positions.set(checkersKey(),'1'); updateLabels();
 if(state.game==='puzzle')setStatus('Мат в один ход','Ход '+(state.human==='w'?'белых':'чёрных')+'. Найди решение.');
 else setStatus(state.human==='w'?'Твой ход':'Ход бота',state.human==='w'?'Выбери фигуру, чтобы начать игру':'Бот играет белыми и ходит первым.');
 render(); if(state.game!=='puzzle'&&state.human==='b')queueBot();
}
function onSquare(r,c){
 if(state.busy||state.over)return;
 if(isChess()){
   const p=state.chess.get(pos(r,c));
   if(state.selected){const move=state.chess.moves({square:pos(...state.selected),verbose:true}).find(m=>m.to===pos(r,c));
     if(move){const from=state.selected;rememberUndo();state.chess.move({from:pos(...from),to:pos(r,c),promotion:'q'});state.last=[from,[r,c]];state.selected=null;if(state.game==='puzzle'){if(state.chess.isCheckmate()){state.over=true;setStatus('Верно, мат!','Задача решена. Переходи к следующей.');}else{state.chess.undo();state.undos.pop();state.last=[];setStatus('Пока не мат','Попробуй другой ход — позиция восстановлена.');}render();}else afterHuman();return;}}
   state.selected=p&&p.color===state.human?[r,c]:null;render();return;
 }
 const p=state.checkers[r][c];
 if(state.selected && state.paths){
   const matching=state.paths.filter(path=>path.steps[state.stepIndex].r===r&&path.steps[state.stepIndex].c===c);
   if(matching.length){const step=matching[0].steps[state.stepIndex];if(state.stepIndex===0)rememberUndo();state.checkers=applyStep(state.checkers,state.selected,step,variant()!=='russian');if(step.capture&&variant()==='russian')state.taken.push(step.capture);state.last=[state.selected,[r,c]];state.selected=[r,c];state.paths=matching;state.stepIndex++;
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
  checkers:copyBoard(state.checkers),turn:state.turn,quiet:state.quiet,positions:new Map(state.positions),last:state.last.map(sq=>[...sq])});
}
function undoMove(){
 if(!state.undos.length)return;
 const previous=state.undos.pop();state.serial++;state.busy=false;state.over=false;
 if(state.game==='puzzle')state.chess=new Chess(puzzles[state.puzzleIndex]);
 else if(state.game==='chess'){state.chess=new Chess();for(const move of previous.moves)state.chess.move(move);}
 else {state.checkers=copyBoard(previous.checkers);state.turn=previous.turn;state.quiet=previous.quiet;state.positions=new Map(previous.positions);}
 state.selected=null;state.paths=null;state.stepIndex=0;state.taken=[];state.last=previous.last;
 if(state.game==='puzzle')setStatus('Ход отменён','Найди мат в один ход.');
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
     const move=chessBot();if(move){state.chess.move(move);state.last=[[8-Number(move.from[1]),files.indexOf(move.from[0])],[8-Number(move.to[1]),files.indexOf(move.to[0])]];}
   } else {
     const move=checkersBot();if(move){state.checkers=applyTurn(state.checkers,move,variant());const step=move.steps[move.steps.length-1];state.last=[move.from,[step.r,step.c]];finishCheckersTurn(move.steps.some(s=>s.capture));}
   }
   state.busy=false;const res=result();if(res){endGame(res);return;}
   const check=state.game==='chess'&&state.chess.isCheck();setStatus(check?'Шах! Твой ход':'Твой ход',check?'Твой король под атакой. Защити его.':state.game==='chess'?'Выбери фигуру и клетку для хода.':'Выбери шашку и подсвеченную клетку.');render();
 },180);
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
 const chess=isChess(),russian=state.game==='russian',puzzle=state.game==='puzzle';
 $('#rules-title').textContent=puzzle?'Как решать головоломки':chess?'Как играть в шахматы':russian?'Русские шашки':'Английские шашки';
 $('#rules-content').innerHTML=puzzle?'<p>В каждой задаче найди ход, который сразу ставит мат королю соперника. Цвет хода указан под доской.</p><ul><li>Выбери фигуру, затем клетку назначения. Неверный ход автоматически отменяется.</li><li>Кнопка «Подсказка» выделит фигуру, которой можно поставить мат.</li><li>Кнопки «Назад» и «Далее» переключают задачи. Прогресс не сохраняется после обновления страницы.</li></ul>':chess?'<p>Выбери свою фигуру, затем нажми на подсвеченную клетку. Белые ходят первыми.</p><ul><li>Цель — поставить мат королю соперника.</li><li>Поддерживаются рокировка, взятие на проходе и ничья по правилам шахмат.</li><li>Пешка, достигшая последней горизонтали, автоматически превращается в ферзя.</li></ul>':russian?'<p>Русские шашки, доска 8 × 8. Белые ходят первыми.</p><ul><li>Простая шашка ходит на одну клетку вперёд и бьёт вперёд и назад, перепрыгивая через соперника.</li><li>Дамка ходит по диагонали на любое количество свободных клеток. При взятии она перепрыгивает через одну шашку и может остановиться на любой свободной клетке за ней.</li><li>Взятие обязательно; при наличии выбора можно взять любым разрешённым способом. Если взятие продолжается, нужно бить дальше той же шашкой.</li><li>Побитые шашки снимаются в конце хода и до этого не дают пройти через себя ещё раз. При достижении последней горизонтали во время взятия простая сразу становится дамкой и продолжает бить как дамка.</li><li>Здесь действует упрощённое правило ничьей: тройное повторение позиции или 80 полуходов без взятия; остальные специальные правила ничьей не реализованы.</li></ul>':'<p>Английские шашки, доска 8 × 8. Белые ходят первыми.</p><ul><li>Простая шашка ходит на одну клетку вперёд и бьёт только вперёд. Взятие обязательно.</li><li>Если можно бить дальше, продолжай ход той же шашкой.</li><li>Дойдя до края, шашка становится дамкой, и ход заканчивается. Дамка ходит и бьёт на одну клетку вперёд или назад.</li><li>Здесь действует упрощённое правило ничьей: тройное повторение позиции или 80 полуходов без взятия.</li></ul>';
 $('#rules-dialog').showModal();
});
$('#close-rules').addEventListener('click',()=>$('#rules-dialog').close());$('#close-rules-bottom').addEventListener('click',()=>$('#rules-dialog').close());
restart();
