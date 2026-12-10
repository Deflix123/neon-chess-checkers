// English and Russian 8×8 checkers. Russian captured pieces remain on the board
// as blockers until the complete capture sequence has ended.
export const other = c => c === 'w' ? 'b' : 'w';
const inside = (r,c) => r>=0 && r<8 && c>=0 && c<8;
export function initialBoard(){return Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=> (r+c)%2===1 && (r<3 || r>4) ? {color:r<3?'b':'w',king:false} : null));}
export const copyBoard = b => b.map(row=>row.map(p=>p?{...p}:null));
const allDirs=[[-1,-1],[-1,1],[1,-1],[1,1]];
const wasCaptured=(taken,r,c)=>taken.some(([tr,tc])=>tr===r&&tc===c);
function jumpPaths(board,r,c,path,taken,results,variant){
  const p=board[r][c], russian=variant==='russian'; let extended=false;
  const directions=(p.king||russian)?allDirs:allDirs.filter(([dr])=>dr===(p.color==='w'?-1:1));
  for(const [dr,dc] of directions){
    if(russian && p.king){
      let nr=r+dr,nc=c+dc;
      while(inside(nr,nc)&&!board[nr][nc]){nr+=dr;nc+=dc;}
      if(!inside(nr,nc)||board[nr][nc].color===p.color||wasCaptured(taken,nr,nc))continue;
      const mr=nr,mc=nc;nr+=dr;nc+=dc;
      while(inside(nr,nc)&&!board[nr][nc]){
        extended=true;
        const next=copyBoard(board);next[r][c]=null;next[nr][nc]={...p};
        jumpPaths(next,nr,nc,[...path,{r:nr,c:nc,capture:[mr,mc]}],[...taken,[mr,mc]],results,variant);
        nr+=dr;nc+=dc;
      }
    } else {
      const mr=r+dr,mc=c+dc,nr=r+2*dr,nc=c+2*dc;
      if(!inside(nr,nc)||!board[mr][mc]||board[mr][mc].color===p.color||wasCaptured(taken,mr,mc)||board[nr][nc])continue;
      extended=true;const next=copyBoard(board);next[r][c]=null;
      if(!russian)next[mr][mc]=null;
      const crowned=!p.king&&((nr===0&&p.color==='w')||(nr===7&&p.color==='b'));
      next[nr][nc]={...p,king:p.king||crowned};
      const steps=[...path,{r:nr,c:nc,capture:[mr,mc]}];
      if(crowned&&!russian)results.push(steps);
      else jumpPaths(next,nr,nc,steps,[...taken,[mr,mc]],results,variant);
    }
  }
  if(!extended&&path.length)results.push(path);
}
export function legalTurns(board,color,variant='english'){
  const jumps=[],moves=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=board[r][c];if(!p||p.color!==color)continue;
    const paths=[];jumpPaths(board,r,c,[],[],paths,variant);
    for(const steps of paths)jumps.push({from:[r,c],steps});
    const directions=p.king?allDirs:allDirs.filter(([dr])=>dr===(color==='w'?-1:1));
    for(const [dr,dc] of directions){let nr=r+dr,nc=c+dc;
      while(inside(nr,nc)&&!board[nr][nc]){
        moves.push({from:[r,c],steps:[{r:nr,c:nc,capture:null}]});
        if(!(variant==='russian'&&p.king))break;
        nr+=dr;nc+=dc;
      }
    }
  }
  return jumps.length?jumps:moves;
}
export function applyStep(board,from,step,removeCapture=true){
  const b=copyBoard(board),p=b[from[0]][from[1]];b[from[0]][from[1]]=null;
  if(step.capture&&removeCapture)b[step.capture[0]][step.capture[1]]=null;
  b[step.r][step.c]={...p,king:p.king||(p.color==='w'&&step.r===0)||(p.color==='b'&&step.r===7)};
  return b;
}
export function applyTurn(board,turn,variant='english'){
  let b=board,from=turn.from;for(const step of turn.steps){b=applyStep(b,from,step,variant!=='russian');from=[step.r,step.c];}
  if(variant==='russian')for(const step of turn.steps)if(step.capture)b[step.capture[0]][step.capture[1]]=null;
  return b;
}
