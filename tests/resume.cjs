const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage(),errors=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message))
await p.clock.install({time:new Date(2026,0,5,12)})
const url=require('url').pathToFileURL(process.cwd()+'/ButtonsToZeroClassic.html').href;await p.goto(url)
const state=()=>p.evaluate(()=>({mode,d,number,board:board.join(),plan:plan.join(),stack:stack.join(),moves,marked}))
const back=()=>p.click('.back:visible'),tile=i=>p.locator('.tile').nth(i).click()
const level=i=>p.click(`#levels button:nth-child(${i+1})`),next=()=>p.evaluate(()=>plan.findIndex(v=>v))
const same=async(want,why)=>assert.deepEqual(await state(),want,why)

// An untouched Classic board survives a reload, as do taps, penalties and an outlined hint.
await level(3);await p.click('#go0');let classic=await state();assert.equal(classic.d,3);await p.reload();await same(classic,'untouched classic')
await tile(await next());await tile(7);await p.click('#hint');classic=await state();assert.equal(classic.moves,8)
await p.reload();await same(classic,'classic reload');assert.match(await p.textContent('#msg'),/restored/)

// Each difficulty and mode keeps its own board.
await back();await level(5);await p.click('#go0');await tile(0);await back();await level(3);await p.click('#go0');await same(classic,'difficulty change')
await back();await p.click('#go1');await p.click('#puzzles button:nth-child(4)');await tile(10);const pack=await state();assert.deepEqual([pack.mode,pack.d,pack.number],[1,3,3])
await back();assert.match(await p.textContent('#puzzles button:nth-child(4)'),/In progress/);assert.doesNotMatch(await p.textContent('#puzzles button:nth-child(5)'),/In progress/)
await back();await p.click('#go2');await tile(20);const daily=await state()
await back();await p.click('#go0');await same(classic,'classic after detour')
await back();await p.click('#go1');await p.click('#puzzles button:nth-child(4)');await same(pack,'pack after detour');await back();await back()
await p.click('#go2');await same(daily,'daily after detour');await p.reload();await same(daily,'daily reload')

// Restart stays at zero moves. Undo keeps the hint penalty.
await p.click('#restart');assert.equal((await state()).moves,0);await p.reload();assert.equal((await state()).moves,0)
await back();await p.click('#go0');await p.click('#undo');assert.equal((await state()).moves,classic.moves-1)
await p.click('#restart');const restarted=await state();await p.reload();await same(restarted,'restart')

// Winning clears the save and records the score. New asks first, then replaces the board.
while(await next()>=0)await tile(await next())
assert.equal(await p.textContent('#modal h2'),'Perfect!');await p.reload();const after=await state()
assert.equal(after.moves,0);assert.equal(after.d,3);assert.equal(await p.textContent('#best'),'12')
await tile(0);await p.click('#fresh');await p.click('#actions .alt');assert.equal((await state()).moves,1)
await p.click('#fresh');await p.click('#actions .primary');assert.equal((await state()).moves,0);assert.notEqual((await state()).board,after.board)

// Yesterday's Daily is dropped when the date changes.
await back();await p.click('#go2');await tile(1);await p.clock.setSystemTime(new Date(2026,0,6,12));await p.reload()
assert.equal((await state()).moves,0);assert.deepEqual(await p.evaluate(()=>[key,Object.keys(boards).filter(k=>k.startsWith('day:')).length]),['day:2026-01-06',0])

// Saves from the version before the landing page still open.
await p.evaluate(()=>{const start=Array(36).fill(0);start[0]=3;start[9]=3;localStorage.setItem('btz.boards.v1',JSON.stringify({mode:0,places:[{d:1,number:0},{d:4,number:6}],boards:{'classic:1':{start,stack:[5],moves:7,marked:-1}}}))})
await p.goto(url+'#home');await p.reload();assert.equal(await p.getAttribute('#levels button:nth-child(2)','aria-checked'),'true')
await p.click('#resume');const old=await state();assert.deepEqual([old.mode,old.d,old.moves,old.stack],[0,1,7,'5'])

// Damaged saves are ignored and never break the game or the scores.
const zeros=Array(36).fill(0),three=zeros.slice();three[0]=3
for(const bad of ['{','null','[]','5','{"mode":9,"d":99,"number":-1,"level":"x","boards":[]}','{"mode":0,"places":[{"d":99}],"boards":{"classic:0":null}}',
...[{start:zeros,stack:[],moves:6},{start:three,stack:[99],moves:1},{start:three,stack:[0,0,0],moves:3}].map(x=>JSON.stringify({mode:0,boards:{'classic:0':x}}))]){
await p.evaluate(v=>localStorage.setItem('btz.boards.v1',v),bad);await p.evaluate(()=>location.hash='#play');await p.reload();const s=await state()
assert.equal(s.mode,0,bad);assert.equal(s.moves,0,bad);assert(/[1-3]/.test(s.board),bad);assert.equal(await p.evaluate(()=>scores['classic:3']),12)
await p.evaluate(v=>localStorage.setItem('btz.boards.v1',v),bad);await p.evaluate(()=>location.hash='#settings');await p.reload();assert(await p.isVisible('#settings'),bad)}
assert.deepEqual(errors,[]);console.log('Unfinished boards verified.')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
