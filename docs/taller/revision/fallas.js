// Prueba del revisor: rompe la escena a propósito, de a una cosa, y mira si lo nota
const {execFile}=require('child_process');const L=[
['two PCs merged',"torre('de repuesto 1', 134, 9","torre('de repuesto 1', 141, 9",'1'],
['magazine floating',"hoja('revista', 71, 211, 12","hoja('revista', 71, 211, 18",'2'],
['PC reappears by itself',"T('piso', 5, 'busca un tornillo que se le cayó'","T('piso', 5, 'busca un tornillo que se le cayó', { fin: () => { donde.pc = 'entrada'; } }",'9'],
['people ignore depth',"d = S * 1.5 - (Yp + 0.5 - OY)","d = 1e8",'16'],
['one arm missing',"if (n === 'brazoA') { r(1,","if (n === 'brazoA') { if (1) return; r(1,",'5'],
['no legs when seated',"if (!sentada) { for","if (1) { for",'17'],
['stray shoes beside body',"alfa = 1; } }\n    } else {","alfa = 1; } }\n    } if (1) {",'18'],
['dashed cables',"duenio === PISO ? 4 : 1","duenio === PISO ? 0 : 1",'14'],
['wifi backwards',"[112, 3, Math.PI / 2]","[112, 3, -Math.PI / 2]",'20'],
['whiteboard out of reach',"tablero: { p: [13, 46]","tablero: { p: [13, 112]",'19'],
['walks through chair',"va: [37, 162]","va: [60, 177]",'7'],
['plans ignore other people',">= AIRE; });",">= 0; });",'8'],
['flat wrench',"caja(164, 2, 62, 3, 2, 16","caja(164, 2, 62, 3, 0.2, 16",'21'],
['people walk through furniture',"if (!libre[n]) return;","if (n < 0 || n >= N * N) return;",'7'],
];const run=f=>new Promise(r=>execFile('node',[__dirname+'/revisar.js','f'],{env:{...process.env,FALLA:JSON.stringify(f),PASOS:'4500'},timeout:60000},(e,o,x)=>{console.log((o.trim()||'CRASH '+f[0]+' '+x.slice(0,300)).split('\n').filter(l=>/CAUGHT|MISSED|CRASH|ERR/.test(l)).join('\n'));r()}));
(async()=>{const c=L.filter(f=>!process.argv[2]||f[0].includes(process.argv[2]));await Promise.all([1,2,3,4].map(async()=>{while(c.length)await run(c.shift())}))})()
