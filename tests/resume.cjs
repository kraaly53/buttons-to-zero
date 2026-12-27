const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.clock.install({time:new Date(2026,0,5,12)})
await p.goto(require('url').pathToFileURL(process.cwd()+'/ButtonsToZeroClassic.html').href)
const state=()=>p.evaluate(()=>({mode,d,number,board:board.join(),plan:plan.join(),stack:stack.join(),moves,marked}))
const tab=n=>p.click(`nav button:nth-child(${n})`),tile=i=>p.locator('.tile').nth(i).click()
const next=()=>p.evaluate(()=>plan.findIndex(v=>v))
const same=async(want,why)=>assert.deepEqual(await state(),want,why)

// An untouched Classic board survives a reload, as do taps, penalties and an outlined hint.
await p.selectOption('#level','3');let classic=await state();await p.reload();await same(classic,'untouched classic')
await tile(await next());await tile(7);await p.click('#hint');classic=await state();assert.equal(classic.moves,8)
await p.reload();await same(classic,'classic reload');assert.match(await p.textContent('#msg'),/restored/)

// Each difficulty and mode keeps its own board and place.
await p.selectOption('#level','5');await tile(0);await p.selectOption('#level','3');await same(classic,'difficulty change')
await tab(2);await p.click('#fresh');await p.click('#extra button:nth-child(4)');await tile(10);const pack=await state()
await tab(3);await tile(20);const daily=await state()
await tab(1);await same(classic,'classic after detour');await tab(2);await same(pack,'pack after detour')
await p.click('#fresh');assert.match(await p.textContent('#extra button:nth-child(4)'),/In progress/)
assert.doesNotMatch(await p.textContent('#extra button:nth-child(5)'),/In progress/);await p.click('#actions button')
await tab(3);await same(daily,'daily after detour');await p.reload();await same(daily,'daily reload')

// Replay daily and Restart go back to zero moves and stay there.
await p.click('#fresh');assert.equal((await state()).moves,0);await p.reload();assert.equal((await state()).moves,0)
await tab(1);const undo=classic.moves-1;await p.click('#undo');assert.equal((await state()).moves,undo)
await p.click('#restart');const restarted=await state();assert.equal(restarted.moves,0);await p.reload();await same(restarted,'restart')

// Resetting scores leaves the board. Winning clears the save, and New puzzle replaces the board.
await tile(await next());const beforeReset=await state();await p.click('#records');await p.click('#actions .alt');await p.click('#actions .alt');await p.reload();await same(beforeReset,'score reset')
while(await next()>=0)await tile(await next())
assert.equal(await p.textContent('#modal h2'),'Perfect!');await p.reload();let after=await state()
assert.equal(after.moves,0);assert.equal(after.d,3);assert.equal(await p.textContent('#best'),'12')
await tile(0);await p.click('#fresh');assert.equal((await state()).moves,0);assert.notEqual((await state()).board,after.board)

// Yesterday's daily is dropped when the date changes.
await tab(3);await tile(1);await p.clock.setSystemTime(new Date(2026,0,6,12));await p.reload()
assert.equal((await state()).moves,0);assert.deepEqual(await p.evaluate(()=>[key,Object.keys(boards).filter(k=>k.startsWith('day:')).length]),['day:2026-01-06',0])

// Damaged saves are ignored and never break the game or the scores.
const zeros=Array(36).fill(0),three=zeros.slice();three[0]=3
for(const bad of ['{','null','[]','5','{"mode":9,"places":[{"d":99,"number":0}],"boards":[]}',
JSON.stringify({mode:0,boards:{'classic:0':{start:zeros,stack:[],moves:0}}}),
JSON.stringify({mode:0,boards:{'classic:0':{start:three,stack:[99],moves:1}}}),
JSON.stringify({mode:0,boards:{'classic:0':{start:three,stack:[0,0,0],moves:3}}})]){
await p.evaluate(v=>localStorage.setItem('btz.boards.v1',v),bad);await p.reload();const s=await state()
assert.equal(s.mode,0,bad);assert.equal(s.moves,0,bad);assert(/[1-3]/.test(s.board),bad);assert.equal(await p.evaluate(()=>scores['classic:3']),12)}
assert.deepEqual(errors,[]);console.log('Unfinished boards verified.')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
