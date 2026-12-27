const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage(),errors=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message))
await p.clock.install({time:new Date(2026,0,5,12)})
const url=require('url').pathToFileURL(process.cwd()+'/ButtonsToZeroClassic.html').href;await p.goto(url)
const at=async name=>{await p.waitForFunction(n=>!document.getElementById(n).hidden,name);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.screen')].filter(s=>!s.hidden).map(s=>s.id)),[name])}
const back=()=>p.click('.back:visible'),solve=()=>p.evaluate(()=>{for(let i=0;i<36;i++)while(plan[i])play(i)})

// First visit: Home, with nothing to continue. Difficulty is remembered and works from the keyboard.
await at('home');assert(await p.isHidden('#resume'))
await p.click('#levels button:nth-child(3)');await p.keyboard.press('ArrowRight');await p.reload()
assert.equal(await p.getAttribute('#levels button:nth-child(4)','aria-checked'),'true')
for(const name of ['stats','help','settings']){await p.click(`#menu [data-go=${name}]`);await at(name);await back();await at('home')}

// Help opened during a game returns to the same board. Browser back and forward follow the screens.
await p.click('#go0');await at('play');await p.locator('.tile').nth(0).click();const board=await p.evaluate(()=>stack.join()+board.join())
await p.click('#play [data-go=help]');await at('help');await p.goBack();await at('play');assert.equal(await p.evaluate(()=>stack.join()+board.join()),board)
await p.goBack();await at('home');await p.goForward();await at('play');await back();await at('home')
assert.match(await p.textContent('#resume'),/Classic, Easy · 1 move$/);await p.click('#resume');await at('play');assert.equal(await p.textContent('#count'),'1');await back()

// Packs: next puzzle moves on, Home leaves from two screens deep, and the final pack ends cleanly.
await p.click('#go1');await at('packs');await p.click('#puzzles button:nth-child(1)');assert(await p.isHidden('#fresh'));await solve()
await p.click('#actions button:nth-child(1)');assert.match(await p.textContent('#context'),/Puzzle 2 of 10/)
await solve();await p.click('#actions button:nth-child(3)');await at('home');assert.match(await p.textContent('#go1'),/2 of 10/);assert(await p.isHidden('#resume'))
await p.click('#go1');await p.click('#puzzles button:nth-child(10)');await solve();await p.click('#actions button:nth-child(1)')
assert.equal(await p.textContent('#title'),'Average pack');await back();await at('packs');assert.match(await p.textContent('#packs h2'),/Average/);await back()
await p.click('#levels button:nth-child(9)');await p.click('#go1');await p.click('#puzzles button:nth-child(10)');await solve();assert.equal(await p.textContent('#actions button:nth-child(1)'),'Home');await p.click('#actions button:nth-child(1)');await at('home')

// Stats add up, including a Daily streak that ends yesterday.
await p.evaluate(()=>{for(const x of ['01-04','01-03','01-01'])scores['day:2026-'+x]=99;save()})
await p.click('#menu [data-go=stats]');assert.deepEqual(await p.locator('#totals strong').allTextContents(),['4 of 90','4','2 days','3']);await back()
await p.click('#go2');await solve();await p.click('#actions button:nth-child(1)');await at('home');await p.click('#menu [data-go=stats]');assert.deepEqual(await p.locator('#totals strong').allTextContents(),['4 of 90','5','3 days','4']);await back()

// Settings persist, and each clear affects only its own data.
await p.click('#menu [data-go=settings]');assert.match(await p.textContent('#version'),/^\d+\.\d+\.\d+ · local copy$/)
await p.click('#confirm');await p.reload();assert.equal(await p.isChecked('#confirm'),false)
await p.click('#clearboards');await p.click('#actions .alt');assert(await p.isDisabled('#clearboards'));assert(await p.isEnabled('#clearscores'))
await p.click('#clearscores');await p.click('#actions .primary');assert(await p.isEnabled('#clearscores'))
await p.click('#clearscores');await p.click('#actions .alt');assert(await p.isDisabled('#clearscores'));await back();await at('home');assert(await p.isHidden('#resume'))
await p.click('#go0');await p.locator('.tile').nth(0).click();await p.click('#fresh');assert.equal(await p.evaluate(()=>modal.open),false);assert.equal(await p.textContent('#count'),'0')

// A page opened directly on another screen still has Home behind it. Unknown hashes show Home.
const q=await b.newPage();await q.goto(url+'#stats');await q.click('.back:visible');await q.waitForFunction(()=>!document.getElementById('home').hidden)
await q.goto(url+'#nowhere');await q.reload();assert(await q.isVisible('#home'))
assert.deepEqual(errors,[]);console.log('Screens and navigation verified.')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
