const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch({channel:'chrome'});try{const p=await b.newPage();p.on('pageerror',console.error);await p.goto(require('url').pathToFileURL(process.cwd()+'/ButtonsToZeroClassic.html').href)
console.log(await p.evaluate(()=>{let set=new Set();go('play');mode=1
for(d=0;d<9;d++)for(number=0;number<10;number++){fresh();set.add(board.join());let a=board.join();play(0);$('undo').click();if(board.join()!=a)throw 'undo';for(let i=0;i<36;i++)while(plan[i])play(i);if(!won||moves!==3*(d+1)||modal.querySelector('h2').textContent!=='Perfect!')throw 'solve';modal.close()}
mode=2;fresh();let q=board.join();fresh();if(q!==board.join())throw 'daily';play(3);while(!won&&moves<500){$('hint').click();play(marked)}if(!won)throw 'hint';if(set.size!==90)throw Error('Duplicate puzzle');return set.size}))
await p.reload();console.log(await p.evaluate(()=>Object.keys(scores).length));await p.evaluate(()=>go('settings'));await p.click('#clearscores');await p.click('#actions .alt');console.log(await p.evaluate(()=>Object.keys(scores).length))
}finally{await b.close()}})()

