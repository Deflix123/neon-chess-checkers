// English/American checkers: mandatory captures; men move and capture forwards;
// kings move one square in either direction; crowning ends the turn.
export const other = c => c === 'w' ? 'b' : 'w';
const inside = (r,c) => r>=0 && r<8 && c>=0 && c<8;
export function initialBoard(){return Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=> (r+c)%2===1 && (r<3 || r>4) ? {color:r<3?'b':'w',king:false} : null));}
export const copyBoard = b => b.map(row=>row.map(p=>p?{...p}:null));
function dirs(p){return p.king ? [-1,1] : [p.color==='w'?-1:1];}
function jumpPaths(board,r,c,path,results){
  const p=board[r][c]; let extended=false;
  for(const dr of dirs(p)) for(const dc of [-1,1]){
    const mr=r+dr,mc=c+dc,nr=r+2*dr,nc=c+2*dc;
    if(!inside(nr,nc) || !board[mr][mc] || board[mr][mc].color===p.color || board[nr][nc]) continue;
    extended=true; const next=copyBoard(board); next[r][c]=null; next[mr][mc]=null;
    const crowned=!p.king && (nr===0 && p.color==='w' || nr===7 && p.color==='b');
    next[nr][nc]={...p,king:p.king||crowned};
    const steps=[...path,{r:nr,c:nc,capture:[mr,mc]}];
    if(crowned) results.push(steps); else jumpPaths(next,nr,nc,steps,results);
  }
  if(!extended && path.length) results.push(path);
}
export function legalTurns(board,color){
  const jumps=[],moves=[];
  for(let r=0;r<8;r++) for(let c=0;c<8;c++){
    const p=board[r][c]; if(!p || p.color!==color) continue;
    const paths=[]; jumpPaths(board,r,c,[],paths);
    for(const steps of paths) jumps.push({from:[r,c],steps});
    for(const dr of dirs(p)) for(const dc of [-1,1]){
      const nr=r+dr,nc=c+dc;if(inside(nr,nc)&&!board[nr][nc]) moves.push({from:[r,c],steps:[{r:nr,c:nc,capture:null}]});
    }
  }
  return jumps.length?jumps:moves;
}
export function applyStep(board,from,step){
  const b=copyBoard(board),p=b[from[0]][from[1]];b[from[0]][from[1]]=null;
  if(step.capture)b[step.capture[0]][step.capture[1]]=null;
  b[step.r][step.c]={...p,king:p.king||(p.color==='w'&&step.r===0)||(p.color==='b'&&step.r===7)};
  return b;
}
export function applyTurn(board,turn){let b=board,from=turn.from;for(const step of turn.steps){b=applyStep(b,from,step);from=[step.r,step.c];}return b;}
