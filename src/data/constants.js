
export const CFG={rakeCorrida:.10,premio1:.70,premio2:.30,rakeAposta:.10,donoVencedor:.05,taxaVenda:.05,corridasDia:2,treinosDia:2,racao:30,treino:45,fadigaMax:70};

export const STATS=[["vel","Velocidade"],["est","Estamina"],["for","Força"],["res","Resistência"],["lar","Largada"],["foc","Foco"]];

export const RAR={Comum:{min:30,max:55},Raro:{min:42,max:68},"Épico":{min:56,max:82},"Lendário":{min:70,max:94}};

export const COATS=[{n:"Preto",c:"#26211f"},{n:"Tigrado",c:"#7a5532",s:"#2b1d14"},{n:"Fulvo",c:"#c99a62"},{n:"Azul",c:"#717986"},{n:"Branco e preto",c:"#ece6dc",s:"#1e1b1a"},{n:"Vermelho",c:"#9b4a26"}];

export const TRAPS=[{bg:"#d7263d",fg:"#fff"},{bg:"#1f6fd1",fg:"#fff"},{bg:"#f2f2f2",fg:"#111"},{bg:"#151515",fg:"#fff"},{bg:"#f28c28",fg:"#111"},{bg:"stripe",fg:"#d7263d"}];

export const GRADES=[{g:"A1",min:72,fee:250},{g:"A2",min:64,fee:180},{g:"A3",min:57,fee:130},{g:"A4",min:50,fee:90},{g:"A5",min:43,fee:60},{g:"A6",min:0,fee:40}];

export const TRACKS=["Estádio Vila Rica","Pista da Serra","Arena Litoral","Parque das Araucárias"];

export const PISOS=["Rápido","Normal","Pesado"];

export const N1=["Relâmpago","Faísca","Trovão","Bala","Cometa","Furacão","Sombra","Pimenta","Tufão","Flecha","Rajada","Vulto","Ventania","Brasa","Corisco","Estopim","Vendaval","Pólvora"];

export const N2=["do Sul","Dourado","Negro","Veloz","de Prata","Bravo","Real","Rubro","da Serra","Ligeiro","do Vale","Noturno"];

export const PLAYERS=["lobo_77","marina.bet","zeca_pista","ana_galgos","rodrigo09","kennel_br","tio_bento","juju.race","duda_fx","caio_k9","bia.trap1","nando_lebre"];

export const HANDLERS=[["Seu Jorge Almeida","Veterano, ótimo na largada"],["Carla Menezes","Fase excelente, 9 vitórias no mês"],["Tonho Ribeiro","Bom com galgos novos"],["Patrícia Lemos","Especialista em pista pesada"],["Mauro Sá","Calma no box, cão concentrado"]];

export const FAC={canil:{n:"Canil",fx:l=>`${2+l*2} vagas para galgos`,cost:[0,600,1500,3200],dias:[0,1,2,3]},pista:{n:"Pista de treino",fx:l=>`Treino rende +${(l-1)*8}% de progresso`,cost:[0,500,1300,2800],dias:[0,1,2,3]},clinica:{n:"Clínica veterinária",fx:l=>`Recupera ${15+l*10} de fadiga por noite`,cost:[0,550,1400,3000],dias:[0,1,2,3]},cozinha:{n:"Cozinha de ração",fx:l=>`Ração dá até +${2+l} pontos`,cost:[0,400,1100,2400],dias:[0,1,2,2]}};

export const PACKS=[{id:"canil",nome:"Pacote Canil",preco:150,qtd:1,odds:{Comum:68,Raro:26,"Épico":5,"Lendário":1}},{id:"campeao",nome:"Pacote Campeão",preco:420,qtd:2,odds:{Comum:30,Raro:46,"Épico":19,"Lendário":5}}];

export const KEY="pista-dos-galgos-v2";

export const LANEZ=i=>-3.5+i*1.4;

export const RKC={S:"#f0c75e",A:"#ec6a3c",B:"#e0a64a",C:"#a9c24c",D:"#5cbf6a",E:"#3fb0aa",F:"#5d8fd9",G:"#7d7a74"};

export const TIERN={bronze:"Bronze",prata:"Prata",ouro:"Ouro",especial:"Especial"};

export const RARK={Comum:0,Raro:1,"Épico":2,"Lendário":3};

export const SITE="https://oguilhermeleite.github.io/pista-dos-galgos/";
