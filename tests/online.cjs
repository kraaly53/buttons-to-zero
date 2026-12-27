// Serves a stamped copy of the site with PHP, as the deploy does.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process')
const site=fs.mkdtempSync(path.join(os.tmpdir(),'btz-')),port=8900+process.pid%1000,url='http://127.0.0.1:'+port+'/'
const source=fs.readFileSync('ButtonsToZeroClassic.html','utf8')
const deploy=id=>fs.writeFileSync(site+'/index.html',source.replace('__BUILD__',id).replace('__BUILT__','2026-01-05'))
deploy('aaaaaaa');fs.copyFileSync('btz-save.php',site+'/btz-save.php')
const php=spawn('php',['-S','127.0.0.1:'+port,'-t',site],{stdio:'ignore'});
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
for(let i=0;i<50;i++){try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}}
const api=url+'btz-save.php',post=async body=>{const r=await fetch(api,{method:'POST',body:typeof body==='string'?body:JSON.stringify(body)});return [r.status,await r.json()]}
const get=async id=>(await fetch(api+'?id='+id)).json()

// Server: cleaning, merging and resets.
const id='12345678-1234-4123-8123-123456789abc'
assert.equal(await get(id),null);assert.deepEqual(await post({id,resets:0,scores:{}}),[200,{scores:{},resets:0}]);assert.equal(await get(id),null)
assert.deepEqual((await post({id,resets:0,scores:{'classic:0':5,'classic:3':11,'classic:9':50,'pack:1:2':6,'pack:1:10':9,'day:2026-01-05':27,'day:2026-02-30':27,'day:2999-01-01':27,'day:1999-01-01':27,x:5,'classic:1':'7','classic:2':1e9}}))[1].scores,{'classic:0':5,'pack:1:2':6,'day:2026-01-05':27})
assert.deepEqual((await post({id,resets:0,scores:{'classic:0':9,'pack:1:2':8,'classic:4':20}}))[1].scores,{'classic:0':5,'pack:1:2':6,'day:2026-01-05':27,'classic:4':20})
assert.deepEqual((await post({id,resets:1,scores:{'classic:1':6}}))[1],{scores:{'classic:1':6},resets:1})
assert.deepEqual((await post({id,resets:0,scores:{'classic:0':3}}))[1],{scores:{'classic:1':6},resets:1})
for(const bad of ['{','5','{}',{id:'../../etc/passwd'},{id:['a']},{id:id+'\n0'}])assert.equal((await post(bad))[0],400)
assert.equal((await post('x'.repeat(200000)))[0],413)
await Promise.all(Array.from({length:10},(_,i)=>post({id,resets:1,scores:{['pack:0:'+i]:3}})));assert.equal(Object.keys((await get(id)).scores).length,11)
const stored=fs.readdirSync(site+'/btz-saves').filter(f=>f.endsWith('.php'));assert.equal(stored.length,1);assert(!stored[0].includes(id))
const direct=await fetch(url+'btz-saves/'+stored[0]);assert.equal(direct.status,404);assert.equal(await direct.text(),'')

// Two devices share a Save ID and keep the better score for each puzzle.
const errors=[],device=async()=>{const p=await (await b.newContext()).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));await p.goto(url);return p}
const scores=p=>p.evaluate(()=>scores),settled=(p,f,arg)=>p.waitForFunction(f,arg)
const one=await device(),two=await device()
const win=(p,l,extra=0)=>p.evaluate(([l,extra])=>{open(0,l);for(let i=0;i<extra;i++){$('hint').click();marked=-1}for(let i=0;i<36;i++)while(plan[i])play(i);$('actions').lastChild.click()},[l,extra])
await win(one,0,1);await win(one,1);await win(two,0);await win(two,2)
const oneId=await one.evaluate(()=>cloud.id),twoId=await two.evaluate(()=>cloud.id);assert.notEqual(oneId,twoId)
await one.waitForFunction(()=>cloud.synced&&!syncTimer&&!syncing);assert.deepEqual((await get(oneId)).scores,{'classic:0':9,'classic:1':6})
await two.evaluate(()=>go('settings'));const load=async v=>{await two.fill('#joinid',v);await two.click('#join button')}
await load('nonsense');assert.match(await two.textContent('#joinnote'),/look like/)
await load('00000000-0000-4000-8000-000000000000');await settled(two,()=>/No scores/.test($('joinnote').textContent));assert.equal(await two.evaluate(()=>cloud.id),twoId)
await load(' '+oneId.toUpperCase()+' ');await settled(two,()=>/Loaded/.test($('joinnote').textContent)&&!syncTimer&&!syncing&&cloud.synced)
const best={'classic:0':3,'classic:1':6,'classic:2':9};assert.deepEqual(await scores(two),best)
await one.reload();await settled(one,()=>Object.keys(scores).length===3);assert.deepEqual(await scores(one),best)

// A reset on one device clears the other, and offline results are sent later.
await one.evaluate(()=>go('settings'));await one.click('#clearscores');await one.click('#actions .alt');await settled(one,()=>!syncTimer&&!syncing)
assert.deepEqual(await get(oneId),{scores:{},resets:1});await two.reload();await settled(two,()=>cloud.resets===1);assert.deepEqual(await scores(two),{})
await two.context().setOffline(true);await win(two,4);await settled(two,()=>syncFailed);assert.deepEqual(await scores(two),{'classic:4':15})
await two.context().setOffline(false);await settled(two,()=>!syncFailed&&!syncing);assert.deepEqual((await get(oneId)).scores,{'classic:4':15})

// Updates: Home reloads itself. A game in progress asks, and keeps its board.
const check=p=>p.evaluate(()=>{lastCheck=0;return checkForUpdate()}).catch(()=>{}),isBuild=(p,v)=>p.waitForFunction(v=>build===v,v)
await one.goto(url);await check(one);assert.equal(await one.isHidden('#update'),true)
await two.evaluate(()=>{open(0,5);play(3)});const board=await two.evaluate(()=>board.join())
deploy('bbbbbbb');await check(one);await isBuild(one,'bbbbbbb');assert.equal(new URL(one.url()).search,'');assert.equal(await one.isVisible('#home'),true)
await check(two);await two.click('#later');assert(await two.isHidden('#update'));assert.equal(await two.evaluate(()=>build),'aaaaaaa')
await two.evaluate(()=>{postponed=false;offerUpdate()});await two.click('#updatenow');await isBuild(two,'bbbbbbb');assert.equal(await two.evaluate(()=>board.join()),board);assert(await two.isVisible('#play'))
assert.match(await two.textContent('#version'),/^\d+\.\d+\.\d+ · build bbbbbbb/)
// A stuck cache serving the old page must not cause a reload loop.
await one.evaluate(()=>{history.replaceState(null,'','?v=ccccccc#home')});let loads=0;one.on('load',()=>loads++);deploy('ccccccc');await check(one);await one.waitForSelector('#update:not([hidden])');assert.equal(loads,0)
assert.deepEqual(errors,[]);console.log('Online save and updates verified.')
}finally{await b.close();php.kill();fs.rmSync(site,{recursive:true,force:true})}})().catch(e=>{console.error(e);php.kill();process.exitCode=1})
