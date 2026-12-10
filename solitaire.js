// Klondike, draw one, unlimited stock passes. Cards move by tapping source and target.
export const SUITS=['c','d','h','s'];
export const red = c => c.suit==='d'||c.suit==='h';
export const clone = game => JSON.parse(JSON.stringify(game));
export function newSolitaire(random=Math.random){
 const deck=[];for(const suit of SUITS)for(let rank=1;rank<=13;rank++)deck.push({suit,rank,up:false});
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 const tableau=Array.from({length:7},()=>[]);for(let c=0;c<7;c++)for(let r=0;r<=c;r++){const card=deck.pop();card.up=r===c;tableau[c].push(card);}
 return {stock:deck,waste:[],foundation:[[],[],[],[]],tableau};
}
export function draw(game){
 if(game.stock.length){const card=game.stock.pop();card.up=true;game.waste.push(card);return true;}
 if(game.waste.length){while(game.waste.length){const card=game.waste.pop();card.up=false;game.stock.push(card);}return true;}
 return false;
}
export function move(game,from,to){
 let source;if(from.type==='waste')source=game.waste;else if(from.type==='tableau')source=game.tableau[from.column];else if(from.type==='foundation')source=game.foundation[from.column];else return false;
 if(!source||!source.length)return false;
 let index=from.type==='tableau'?from.index:source.length-1;
 if(!Number.isInteger(index)||index<0||index>=source.length||!source[index].up)return false;
 const moving=source.slice(index);const card=moving[0];
 if(from.type==='tableau')for(let i=1;i<moving.length;i++){if(!moving[i].up||moving[i-1].rank!==moving[i].rank+1||red(moving[i-1])===red(moving[i]))return false;}
 if(to.type==='tableau'){
  if(from.type==='tableau'&&from.column===to.column)return false;
  const target=game.tableau[to.column];if(!target)return false;const top=target.at(-1);
  if(top?(!top.up||top.rank!==card.rank+1||red(top)===red(card)):card.rank!==13)return false;
  source.splice(index);target.push(...moving);
 }else if(to.type==='foundation'){
  if(moving.length!==1||from.type==='foundation'||to.column!==SUITS.indexOf(card.suit))return false;
  const target=game.foundation[to.column];if(card.rank!==target.length+1)return false;
  source.splice(index);target.push(card);
 }else return false;
 if(from.type==='tableau'&&source.length)source.at(-1).up=true;
 return true;
}
export const won = game => game.foundation.every(pile=>pile.length===13);
