const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch({channel:'chrome'});try{const p=await b.newPage();await p.goto(require('url').pathToFileURL(process.cwd()+'/previous/ButtonsToZero.html').href)
for(const [width,height] of [[375,667],[844,390],[1366,768]]){await p.setViewportSize({width,height});console.log(await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,grid.offsetWidth]))}
console.log(await p.evaluate(()=>{for(let l=0;l<9;l++)for(let t=0;t<10;t++){level.value=l;fresh();let a=board.join();play(0);if(won){modal.close();reset()}else $('undo').click();if(a!==board.join()||moves)throw 'undo';play(1);while(!won&&moves<1500){$('hint').click();grid.children[marked].click()}if(!won)throw 'hint';modal.close();reset();if(a!==board.join())throw 'reset'}return '90 solved'}))}finally{await b.close()}})()

