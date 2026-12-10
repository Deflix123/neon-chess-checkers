// Sudoku is generated from scratch. All tentative removals are checked for a unique solution.
export const SUDOKU_LEVELS=[
 {id:'beginner',label:'Начинающий',clues:46},
 {id:'amateur',label:'Любитель',clues:40},
 {id:'advanced',label:'Продвинутый',clues:36},
 {id:'professional',label:'Профессиональный',clues:32},
 {id:'expert',label:'Эксперт',clues:29},
 {id:'master',label:'Мастер',clues:27},
 {id:'genius',label:'Гений',clues:25}
];
const FULL=511;
const digits=[1,2,3,4,5,6,7,8,9];
const boxOf=i=>Math.floor(Math.floor(i/9)/3)*3+Math.floor(i%9/3);
function shuffled(values,random){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function masks(board){const rows=Array(9).fill(0),cols=Array(9).fill(0),boxes=Array(9).fill(0);for(let i=0;i<81;i++){const n=board[i];if(!n)continue;const r=Math.floor(i/9),c=i%9,b=boxOf(i),bit=1<<(n-1);if((rows[r]|cols[c]|boxes[b])&bit)return null;rows[r]|=bit;cols[c]|=bit;boxes[b]|=bit;}return {rows,cols,boxes};}
function optionsAt(board,mask){let best=-1,bestBits=0,bestCount=10;for(let i=0;i<81;i++){if(board[i])continue;const bits=FULL&~(mask.rows[Math.floor(i/9)]|mask.cols[i%9]|mask.boxes[boxOf(i)]);let n=0;for(let k=bits;k;k&=k-1)n++;if(!n)return {index:i,bits:0};if(n<bestCount){best=i;bestBits=bits;bestCount=n;if(n===1)break;}}return {index:best,bits:bestBits};}
function add(mask,index,bit){mask.rows[Math.floor(index/9)]^=bit;mask.cols[index%9]^=bit;mask.boxes[boxOf(index)]^=bit;}
function fillSolution(board,mask,random){const {index,bits}=optionsAt(board,mask);if(index<0)return true;if(!bits)return false;for(const number of shuffled(digits.filter(n=>bits&(1<<(n-1))),random)){const bit=1<<(number-1);board[index]=number;add(mask,index,bit);if(fillSolution(board,mask,random))return true;add(mask,index,bit);board[index]=0;}return false;}
// Stop after two solutions: generation only needs to distinguish unique from non-unique.
export function countSudokuSolutions(input,limit=2){const board=[...input],mask=masks(board);if(!mask)return 0;function search(){const {index,bits}=optionsAt(board,mask);if(index<0)return 1;if(!bits)return 0;let count=0;for(let n=1;n<=9&&count<limit;n++){const bit=1<<(n-1);if(!(bits&bit))continue;board[index]=n;add(mask,index,bit);count+=search();add(mask,index,bit);board[index]=0;}return count;}return search();}
export function createSudoku(level,random=Math.random,onAttempt=()=>{}){
 const settings=SUDOKU_LEVELS.find(item=>item.id===level);if(!settings)throw new Error('Unknown Sudoku level');
 for(let attempt=1;;attempt++){
  onAttempt(attempt);const solution=Array(81).fill(0);fillSolution(solution,masks(solution),random);
  const puzzle=[...solution],order=shuffled(Array.from({length:81},(_,i)=>i),random);let left=81;
  for(const index of order){const value=puzzle[index];puzzle[index]=0;if(countSudokuSolutions(puzzle)!==1)puzzle[index]=value;else left--;if(left===settings.clues)break;}
  // A greedy attempt can get stuck; start with an independently generated solution instead.
  if(left!==settings.clues)continue;
  return {level,puzzle,solution,grid:[...puzzle],notes:Array(81).fill(0),selected:null,noteMode:false,elapsedMs:0,lastTick:Date.now(),statsPendingMs:0,statsEpoch:null,statsBaseline:0,errors:0,hints:0,moves:0};
 }
}
export function isSudokuSolved(game){return game.grid.every((value,index)=>value===game.solution[index]);}
export function sudokuPeers(index){const row=Math.floor(index/9),col=index%9,result=[];for(let i=0;i<81;i++){const r=Math.floor(i/9),c=i%9;if(i!==index&&(r===row||c===col||(Math.floor(r/3)===Math.floor(row/3)&&Math.floor(c/3)===Math.floor(col/3))))result.push(i);}return result;}
