const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch({channel:'chrome'});try{const p=await b.newPage();p.on('pageerror',console.error);await p.goto(require('url').pathToFileURL(process.cwd()+'/ButtonsToZeroClassic.html').href)
for(const [width,height] of [[375,667],[844,390],[1366,768]]){await p.setViewportSize({width,height});console.log(await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,grid.offsetWidth,grid.offsetHeight]))}
console.log(await p.evaluate(()=>{let set=new Set();switchMode(1)
for(d=0;d<9;d++)for(number=0;number<10;number++){fresh();set.add(board.join());let a=board.join();play(0);$('undo').click();if(board.join()!=a)throw 'undo';for(let i=0;i<36;i++)while(plan[i])play(i);if(!won||moves!==3*(d+1)||modal.querySelector('h2').textContent!=='Perfect!')throw 'solve';modal.close()}
switchMode(2);let q=board.join();fresh();if(q!==board.join())throw 'daily';play(3);while(!won&&moves<500){$('hint').click();play(marked)}if(!won)throw 'hint';if(set.size!==90)throw Error('Duplicate puzzle');return set.size}))
await p.reload();console.log(await p.evaluate(()=>Object.keys(scores).length));await p.click('#records');await p.click('#actions .alt');await p.click('#actions .alt');console.log(await p.evaluate(()=>Object.keys(scores).length))
}finally{await b.close()}})()

