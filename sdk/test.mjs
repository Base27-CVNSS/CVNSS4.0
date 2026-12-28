import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vi,{parallel,annotate,validate} from './cvnss.mjs';
const directory=fileURLToPath(new URL('.',import.meta.url));
const call=(args,input='')=>spawnSync(process.execPath,['cli.mjs',...args],{cwd:directory,input,encoding:'utf8'});
test('CommonJS and ESM agree',()=>assert.equal(createRequire(import.meta.url)('./cvnss.js'),vi));
test('56 long rhymes, one distinct example per rhyme',()=>{
  const src='khuyết chuyền biệt thiệp tiếc biển niềm tiếng chiều yết yến yếm yểng yêu suốt thuốc nguồn buồm chuông muối trượt mướp được vườn bướm đường hươu người xuất tuần khuâng khuây huớt huỡn uơi thoắt ngoặp ngoặc khoăn oăm loăng loét xoẹc hoen ngoém nhoeng ngoèo hoạt ngoáp khoác đoàn ngoạm hoàng ngoáo ngoài loay';
  const dst='kydb chyld bidf thiff tisb bilq nivd tizb chiwd idb ilb ivb izq iwy sudb thusb wuld buvd chuzy mujb trudh mufx dush vulk buvx duzk huwo wujk xadb tald kazy kajy hodx holw ojo thadx wafh wash kalo avo lazo ledj xesr help wevj nhezp wewl hodr wofj kosj doll wovr hozl wowj wojl lajp';
  assert.deepEqual(src.split(' ').map(w=>vi.analyze(w).rhyme),Object.keys(vi.rules().long));
  assert.equal(src.split(' ').length,56);
  assert.equal(vi.toCVNSS(src),dst);assert.equal(vi.toCQN(dst),src);
});
test('18 tone markers',()=>{
  const s='câu bến đồng biển lễ viện thư nắng vườn phở chữ nhựa long lá bà tủi xã mẹ';
  assert.equal(s.split(' ').map(w=>vi.analyze(w).mark).join(''),'ybdqgfoxkvwhpjlzsr');
});
test('18 p rhymes and near collisions',()=>{
  const s='sang xanh xoay leng khoen ngoem ngoeo nhoeng minh doanh trong oai loan ngoam oao hoang chung huynh';
  assert.deepEqual(s.split(' ').map(w=>vi.analyze(w).core),vi.rules().p);
  for(const w of s.split(' '))assert.equal(vi.analyze(w).mark,'p');
  assert.equal(vi.toCVNSS('long lỗ xoay xá mai tốc sách hát lúc ép'),'logp log xajp xaj mai tocb sakj hat luc ep');
});
test('shared i and u, case and short rhymes',()=>{
  const s='Nguyễn Thị Mỹ ghi gì gìn GIẾNG giết già ghế nghề ở Sài Gòn quỷ quần quyền quốc';
  const c='Wylg Thir Mis gi jil jinl JIZB jidb jal geb wed ov Sail Gonl qyz qand qyld qocb';
  assert.equal(vi.toCVNSS(s),c);assert.equal(vi.toCQN(c),s);
});
test('alternate spelling is explicit',()=>{
  assert.equal(vi.toCVNSS('Hòa Hoà í ý tỉ tỷ'),'Hoal Hoal ij ij tiz tiz');
  assert.deepEqual(vi.candidates('Hoal'),['Hòa','Hoà']);
  for(const s of ['i y í ý tỉ tỷ sĩ sỹ','Hoà Hòa','thủy thuỷ', 'Hòa','ThUỷ','ế','LÍ LÝ','nghề ~~~{0041}', '', 'Tiếng Việt'.normalize('NFD')]){
    assert.equal(vi.decode(vi.encode(s)),s);
  }
});
test('mixed text and literals',()=>{
  const mixed='🌐 https://vidf.vn/khoa?a=2 ~ abc+tre@viet.vn abc_123 @@@ ㊙\r\n';
  assert.equal(vi.toCVNSS(mixed),mixed);assert.equal(vi.decode(vi.encode(mixed)),mixed);
});
test('UTF-16 / Unicode code points and two directions',()=>{
  const text='🌿 Nguyễn An ở Bến Tre.';
  const p=parallel(text);
  const start=text.indexOf('Bến'),end=text.indexOf('.');
  const region=vi.project(p,start,end);
  assert.equal(region.cqn.start,start);assert.equal(region.cqn.codePoints[0],start-1);
  assert.equal(region.cvnss.text,'Benb Tre');
  assert.equal(p.cvnss.slice(region.cvnss.start,region.cvnss.end),region.cvnss.text);
  assert.deepEqual(vi.project(p,region.cvnss.start,region.cvnss.end,'cvnss'),region);
  assert.deepEqual(parallel(p.cvnss,'cvnss'),p);
  assert.equal(validate(annotate(p.cvnss,[{...region.cvnss,label:'LOC',from:'cvnss'}],'cvnss')),true);
});
test('repeated phrases and combining marks',()=>{
  const t='Việt Việt Việt'.normalize('NFD'),p=parallel(t);
  const s=vi.project(p,...p.tokens[1].source);
  assert.equal(s.cvnss.start,5);assert.equal(s.cqn.start,'Việt '.normalize('NFD').length);
});
test('split tokens, overlap and invalid sides rejected',()=>{
  assert.throws(()=>vi.project(parallel('Việt'),0,2),RangeError);
  assert.throws(()=>annotate('An đi',[{start:0,end:2,label:'A'},{start:0,end:5,label:'B'}]),RangeError);
  assert.throws(()=>parallel('x','bad'),TypeError);
});
test('wrong stored code and stale label offsets rejected',()=>{
  const r=annotate('An đi',[{start:0,end:2,label:'PER'}]);
  assert.throws(()=>validate({...r,wire:'invalid'}));
  r.entities[0].cvnss.start=1;assert.throws(()=>validate(r));
});
test('all generated spellings and plain codes',()=>{
  const v=vi.verifyBijection();assert.equal(v.size,vi.audit().spellings);assert.deepEqual(v.errors,[]);assert.equal(v.ok,true);
});
test('25,000 deterministic mixed Unicode strings',()=>{
  let seed=104219;const pick=l=>l[(seed=Math.imul(1664525,seed)+1013904223>>>0)%l.length];
  const values=['~',' ','~{0049}', '🪷','Ấ','Ư','Ỹ','anh','ị','Ẻ','Hoà','Tiếng'.normalize('NFD'),'́','Z','QuY','~{','0234}', 'http://', 'www.', 'a@b.vn', '_', 'A90','@', 'C', 'Ӏ', 'a','\r\n','\u0000','\ud800','\udc00','\u200c','1','ᄒ','Ɓ','🌱','.',',','?','n','𝗲','ac','#','à','~{1064}'];
  for(let i=0;i<25000;i++){
    const t=Array.from({length:i%17},()=>pick(values)).join('');
    assert.equal(vi.decode(vi.encode(t)),t);
  }
});
test('CLI preserves whitespace, CRLF, literal markers and accents',()=>{
  const t='Hoà\r\n🪷\tTiếng  Việt ~~\n';
  const wire=call(['encode'],t);assert.equal(wire.status,0);assert.equal(call(['decode'],wire.stdout).stdout,t);
});
test('CLI JSONL labels and failure on invalid region',()=>{
  const out=call(['annotate','examples.jsonl']);assert.equal(out.status,0);
  assert.equal(out.stdout,readFileSync(directory+'sample.jsonl','utf8').replaceAll('\r\n','\n'));
  assert.equal(JSON.parse(call(['validate'],out.stdout).stdout).records,3);
  assert.equal(call(['annotate'],'{"text":"An","labels":[{"label":"PER","start":1,"end":2}]}').status,1);
});
test('model-ready examples keep one column and exclude recovery data',()=>{
  const run=(...args)=>spawnSync(process.execPath,['prepare.mjs',...args],{cwd:directory,encoding:'utf8'});
  for(const side of ['cqn','cvnss']){
    const gen=run(side,'llm-demo.jsonl','--include-drafts');
    assert.equal(gen.status,0);
    const [sft,pref,text]=gen.stdout.trim().split('\n').map(x=>JSON.parse(x));
    assert.equal(sft.messages[1].content,side==='cqn'?'Bến Tre.':'Benb Tre.');
    assert.ok(pref.chosen.includes('12')&&pref.rejected.includes('21'));
    assert.equal(text.sentiment,'positive');assert.doesNotMatch(gen.stdout,/"wire"|"alignment"|"reason"/);
    assert.equal(run(side,'llm-demo.jsonl').stdout,'');
  }
});
