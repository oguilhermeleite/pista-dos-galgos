// Gerador pseudoaleatório com semente (mulberry32).
// Mesma semente = mesma sequência de números, em qualquer navegador ou no servidor.
// Só usa operações inteiras de 32 bits, que dão o mesmo resultado em todo motor JS.

export function mulberry32(seed){
  let a=seed>>>0;
  return function(){
    a=(a+0x6D2B79F5)>>>0;
    let t=a;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return((t^(t>>>14))>>>0)/4294967296;
  };
}

// Deriva uma semente de 32 bits a partir de um texto (ex.: "2026-12-08#18:30").
export function seedFromString(str){
  let h=0x811c9dc5;
  for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}
  return h>>>0;
}

// Semente nova para uma prova (no Passo 5 quem gera é o servidor).
export function novaSemente(){return(Math.random()*4294967296)>>>0}

// Fluxos independentes a partir da mesma semente: um para montar o grid, outro para a corrida.
export const FLUXO={grid:0x9E3779B9,corrida:0};
