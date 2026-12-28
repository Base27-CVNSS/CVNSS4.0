'use strict';
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q)), vi=window.CVNSS;
const rules=vi.rules();
const paths={
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 upload:'M12 16V3M7 8l5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5V4q0-2-2-2H5Q3 2 3 4v9q0 2 2 2',
 x:'M6 6l12 12M6 18 18 6',swap:'M3 8h17l-4-4M21 16H4l4 4',
 file:'M14 2H6Q4 2 4 4v16q0 2 2 2h12q2 0 2-2V8Zm0 0v6h6M8 12h8M8 16h6',
 tag:'M3 3h9l9 9q1 1 0 2l-7 7q-1 1-2 0l-9-9ZM8.5 8a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0',
 layers:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
 book:'M12 6C9 4 6 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15',
 shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8.5 12l2.5 2.5 5-5',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM7.8 12l3 3 5.7-6',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6ZM17 11h1',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
 edit:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1ZM14 5l5 5',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
 arrow:'M3 12h18m-7-7 7 7-7 7',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.5'
};
const icon=name=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
all('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i));
function el(tag,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
function btn(text,cls,action){const b=el('button',cls,text);b.onclick=action;return b}

for(let n=0;n<28;n++){
  let path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d','M0 '+(40+n*2.7)+' C95 '+(12+n*2.3)+' 120 '+(179-n*3.5)+' 240 '+(80-n*.7)+' S380 '+(22+n*6.1)+' 480 '+(94-n*1.4));
  path.setAttribute('opacity',.36+n/95);$('strands').append(path);
}
let timer;
function toast(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,3100)}
function download(name,data,type='application/json'){
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),6000);
}
all('[data-copy]').forEach(b=>b.onclick=async()=>{
  const target=$(b.dataset.copy),value=target.value??target.textContent;
  if (!value) return toast('Chưa có văn bản để sao chép.');
  const done=()=>{const orig=b.innerHTML;b.innerHTML=icon('check')+' Đã chép';if(b.classList.contains('icon'))b.innerHTML=icon('check');setTimeout(()=>b.innerHTML=orig,1600)};
  try {await navigator.clipboard.writeText(value);done()}
  catch {const t=el('textarea');t.value=value;(b.closest('dialog')||document.body).append(t);t.select();const ok=document.execCommand('copy');t.remove();if(ok)done();else toast('Chọn đoạn cần chép rồi nhấn Ctrl+C.')}
});
const examples=['Nguyễn Minh Anh đang nghiên cứu tiếng Việt tại Bến Tre.','Tiếng Việt có sáu thanh điệu. Mỗi thanh làm thay đổi cách đọc và nghĩa của từ.','Người thợ khéo léo xoay chiếc khuôn dưới ánh sáng.','Hòa và Hoà · kỹ và kĩ · Thủy và Thuỷ · long và lỗ.','Vườn bưởi ở Vĩnh Long được theo dõi qua ảnh chụp từ trên cao.'];
let pair,origin='cqn',wire='',idx=0,labels=[],range=null,category='PER',limit=36;
const fmt=n=>n.toLocaleString('vi-VN');
function explain(target,word){
  const a=vi.analyze(word);
  target.replaceChildren();
  if (!a){target.append(el('div','unmapped',word?'Chưa nhận diện được một âm tiết trong bảng. Giữ nguyên khi chuyển đổi.':'Nhập một tiếng để xem cách ghép mã.'));return}
  const parts=[
    ['Phụ âm đầu',a.onset||'∅',a.head||'∅',!a.onset?'Không có âm đầu':a.head===a.onset?'Giữ nguyên':'Đổi phụ âm'],
    ['Vần',a.rhyme,a.core,a.core===a.rhyme?'Giữ nguyên':rules.long[a.rhyme]?'Rút gọn vần dài':'Đổi phần vần'],
    ['Ký hiệu dấu',a.toneName,a.mark||'∅',a.mark==='p'?'Thêm p phân biệt':a.familyName],
    ['CVNSS 4.0','',a.cvnss,word]
  ];
  const eq=el('div','eq');
  parts.forEach(([label,source,dest,desc],i)=>{
    if(i)eq.append(el('span','',i===3?'=':'+'));
    const box=el('div','part c'+i),main=el('strong');
    if(source){main.append(el('span','',source));main.insertAdjacentHTML('beforeend',icon('arrow'))}
    main.append(document.createTextNode(dest));box.append(el('small','',label),main,el('small','',desc));eq.append(box);
  });
  target.append(eq);
  const stem=a.core.normalize('NFD').replace(/\p{M}/gu,'');
  if(stem!==a.core)target.append(el('p','sub','Khi ghi mã, phần vần '+a.core+' viết thành '+stem+'. Ký hiệu '+a.mark+' ở cuối giữ thông tin về dấu phụ và thanh.'));
  if(a.alternatives.length>1)target.append(el('p','sub','Cùng mã '+a.cvnss+' có thể đọc là '+a.alternatives.join(' hoặc ')+'. Hãy lưu cặp 1:1 để giữ cách viết gốc.'));
}
function analyses(){
  const list=$('chips');list.replaceChildren();
  const valid=pair.tokens.filter(t=>t.mapped);
  if(!valid.length){$('equation').replaceChildren(el('p','sub','Chưa có tiếng phù hợp để phân tích.'));return}
  idx=Math.min(idx,valid.length-1);
  valid.slice(0,limit).forEach((t,n)=>{
    const b=btn(t.cqn,'chip'+(n===idx?' active':''),()=>{
      idx=n;list.querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});explain($('equation'),t.cqn);
    });
    b.title=t.cqn+' · '+t.cvnss;b.setAttribute('aria-pressed',String(n===idx));list.append(b);
  });
  if(valid.length>limit)list.append(btn('Xem thêm','tiny',()=>{limit+=36;analyses()}));
  explain($('equation'),valid[idx].cqn);
}
function update(source,reset=true,raw=$(source).value){
  origin=source;
  pair=vi.parallel(raw,origin);
  const dest=source==='cqn'?'cvnss':'cqn';$(dest).value=pair[dest];
  wire=vi.encode(pair.cqn);
  const mapped=pair.tokens.filter(t=>t.mapped).length;
  ['cqn','cvnss'].forEach(id=>$(id+'Size').textContent=fmt(mapped)+' âm tiết · '+fmt(Array.from(pair[id]).length)+' ký tự');
  const ok=vi.decode(wire)===pair.cqn;
  $('verify').className='text '+(ok?'ok':'caution');
  $('verify').innerHTML=icon(ok?'check':'info')+(ok?'Khôi phục 1:1':'Kiểm tra lại');
  $('verify').title='Chi tiết bản lưu 1:1';
  const amb=pair.tokens.filter(t=>t.ambiguous).length;
  const kept=pair.tokens.filter(t=>!t.mapped&&/\p{L}/u.test(t.cqn)).length;
  const msgs=[];
  if(amb)msgs.push(fmt(amb)+' mã có nhiều cách viết. '+(source==='cvnss'?'Đang hiển thị cách đọc ưu tiên.':'Lưu cặp 1:1 để giữ đúng bản gốc.'));
  if(kept)msgs.push('Giữ nguyên '+fmt(kept)+' cụm chữ ngoài bảng hoặc được bảo vệ.');
  $('warning').hidden=!msgs.length;$('warning').textContent=msgs.join(' ');
  idx=0;limit=36;analyses();
  if(reset){labels=[];range=null;resetMeta()}
}
function sample(n){
  $('cqn').value=examples[n];update('cqn');
  if(n===0||n===4){
    for(const [key,label] of (n===0?[['Nguyễn Minh Anh','PER'],['Bến Tre','LOC']]:[['bưởi','CROP'],['Vĩnh Long','LOC']])){
      const start=pair.cqn.indexOf(key);labels.push({start,end:start+key.length,label});
    }
  }
}
for(const id of ['cqn','cvnss'])$(id).oninput=()=>update(id);
$('examples').onchange=e=>{if(e.target.value!=='')sample(+e.target.value);e.target.value=''};
$('clear').onclick=()=>{$('cqn').value='';update('cqn');$('cqn').focus()};
$('swap').onclick=()=>{$('panels').classList.toggle('flipped');$($('panels').classList.contains('flipped')?'cvnss':'cqn').focus()};
$('openText').onclick=()=>$('file').click();
function importRecord(r){
  vi.validate(r);
  for(const name of ['cqn','cvnss'])$(name).value=r[name];
  update(r.input,true,r[r.input]);
  labels=r.entities.map(e=>({label:e.label,start:e.cqn.start,end:e.cqn.end}));
  for(const {label} of labels)if(!cats.has(label))cats.set(label,label);
  $('recordId').value=r.id||'vi-001';$('sentiment').value=r.sentiment||'';$('intent').value=r.intent||'';
  $('task').value=['sft','preference'].includes(r.task)?r.task:'text';
  if(r.task==='sft')$('ansA').value=r.response.cqn;
  if(r.task==='preference'){
    $('winner').value=r.winner;$('reason').value=r.reason;
    $('ansA').value=(r.winner==='A'?r.chosen:r.rejected).cqn;
    $('ansB').value=(r.winner==='B'?r.chosen:r.rejected).cqn;
  }
  taskUI();
  const checks=['self','lead','independent'];
  for(let i=0;i<3;i++)$('review'+i).checked=checks.slice(0,i+1).every(k=>r.qa?.[k]===true);
  refreshQa();
  if(r.task||labels.length)location.hash='gan-nhan';
  toast('Đã khôi phục cặp và '+labels.length+' nhãn.');
}
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value='';
  const json=/\.jsonl?$/i.test(file.name);
  if(file.size>(json?20*1024*1024:256*1024))return toast('Tệp lớn. Hãy dùng CLI để xử lý theo dòng.');
  try{
    const t=await file.text();
    if(json){importRecord(JSON.parse(t));return}
    const field=$('panels').classList.contains('flipped')?'cvnss':'cqn';
    $(field).value=t;update(field,true,t);toast('Đã nhập TXT vào cột đầu tiên.');
  }catch{toast('Kiểm tra TXT UTF-8 hoặc một bản ghi JSON/JSONL hợp lệ của SDK.')}
};
$('readWire').onclick=()=>{
  const w=$('importWire').value,t=vi.decode(w);
  if(!w||vi.encode(t)!==w){$('wireMsg').textContent='Mã 1:1 không hợp lệ. Kiểm tra lại chuỗi hoặc nhập bản mã dễ đọc ở cột CVNSS.';return}
  $('cqn').value=t;update('cqn');$('info').close();$('importWire').value='';$('wireMsg').textContent='';toast('Đã khôi phục bản CQN.');
};
$('verify').onclick=()=>{
  const exact=vi.toCQN(pair.cvnss)===pair.cqn;
  $('details').replaceChildren(el('p','',exact?'Bản mã dễ đọc hiện khôi phục đúng câu CQN đang hiển thị.':'Mã dễ đọc có thể làm thay đổi cách viết. Bản lưu có thông tin bổ sung để khôi phục đúng câu CQN.'));
  $('details').append(el('p','', 'SDK kiểm tra câu CQN bằng cách mã hóa rồi giải mã. Chuỗi dưới đây có thể có dấu ~ của SDK. Lưu JSON để giữ cả hai cột.'));
  if(origin==='cvnss')$('details').append(el('p','','Với mã nhập từ ngoài, kiểm tra này chỉ áp dụng cho cách đọc CQN được chọn. Hãy soát lại câu gốc trước khi gán nhãn.'));
  $('wire').textContent=wire;$('info').showModal();
};
$('closeInfo').onclick=()=>$('info').close();
$('saveWire').onclick=$('downloadPair').onclick=()=>{if(!pair.cqn.trim())return toast('Chưa có văn bản.');download('cvnss-pair.json',JSON.stringify(vi.annotate(pair[origin],labels,origin),null,2))};
$('try').oninput=()=>explain($('formulaResult'),$('try').value.trim());
for(const w of ['người','tuyết','sách','long','kỹ'])$('trylist').append(btn(w,'tiny',()=>{$('try').value=w;$('try').oninput()}));
$('try').oninput();
all('.samples').forEach(e=>e.dataset.words.split(' ').forEach(w=>e.append(el('code','',w+' → '+vi.toCVNSS(w)))));
for(const [title,rows] of [
  ['Âm chính',rules.longGroups.map(([src,dst,ending])=>[ending==='y'?'oa (oay)':src,dst])],
  ['Chữ cuối trong 56 vần',Object.entries(rules.tails)]
]){
  const boxes=el('div','samples');
  for(const [a,b] of rows)boxes.append(el('code','',a+' → '+b));
  $('longDetails').append(el('h3','',title),boxes);
}
const split=t=>t.split(' ');
const longWords=split('khuyết chuyền biệt thiệp tiếc biển niềm tiếng chiều yết yến yếm yểng yêu suốt thuốc nguồn buồm chuông muối trượt mướp được vườn bướm đường hươu người xuất tuần khuâng khuây huớt huỡn uơi thoắt ngoặp ngoặc khoăn oăm loăng loét xoẹc hoen ngoém nhoeng ngoèo hoạt ngoáp khoác đoàn ngoạm hoàng ngoáo ngoài loay');
const pWords=split('sang xanh xoay leng khoen ngoem ngoeo nhoeng minh doanh trong oai loan ngoam oao hoang chung huynh');
const categories=['Tất cả','Vần dài','Dấu','Phụ âm','Thêm P'];
const groups=[
  {name:'Vần dài',desc:'Dòng trên là vần gốc, dòng giữa là vần CVN, dòng cuối là tiếng mẫu. Bước tiếp theo là ghi dấu.',rows:Object.entries(rules.long).map(([a,b],i)=>[a,b,longWords[i]])},
  {name:'Ký hiệu dấu',desc:'Mỗi hàng ứng với một nhóm dấu phụ. Đọc theo thứ tự ngang, sắc, huyền, hỏi, ngã và nặng.',rows:rules.marks.flatMap((s,g)=>Array.from(s,(m,i)=>[rules.tones[i],m,split('câu bến đồng biển lễ viện thư nắng vườn phở chữ nhựa long lá bà tủi xã mẹ')[g*6+i],rules.families[g]]))},
  {name:'Phụ âm và nguyên âm',desc:'Nhận diện đúng vị trí đầu hoặc cuối trước khi đổi chữ. Hai vần ay và ây giữ nguyên.',rows:[...Object.entries(rules.initials).map(([a,b],i)=>[a,b,split('phố qua kem khi dừa đèn gió ghế ngõ nghe')[i],'Đầu']),...Object.entries(rules.finals).map(([a,b],i)=>[a,b,split('làng xanh sách')[i],'Cuối']),['y','i','mỹ','Đơn'],['uy','y','thúy','Vần'],['ay','ay','hay','Vần'],['ây','ây','mây','Vần']]},
  {name:'Vần thêm P',desc:'Chỉ dùng khi vần đã rút có thanh ngang và không dấu phụ.',rows:rules.p.map((v,i)=>[v,v+'p',pWords[i]])}
];
let filter=0;
function showRule(tile,row){
  all('.selected.tile').forEach(n=>n.classList.remove('selected'));tile.classList.add('selected');
  const [a,b,w,extra]=row, info=vi.analyze(w);
  $('match').replaceChildren(el('b','',w+' → '+vi.toCVNSS(w)),document.createTextNode('　'+(extra?extra+' · ':'')+a+' → '+b+'　'+(info?'Vần '+info.rhyme+' · '+info.familyName+' · Thanh '+info.toneName+(info.mark?' · Ký hiệu '+info.mark:' · Không thêm ký hiệu') : '')));
}
function tables(){
  const s=$('search').value.trim().toLowerCase();$('tables').replaceChildren();$('filters').replaceChildren();
  categories.forEach((label,n)=>$('filters').append(btn(label,'tiny'+(filter===n?' active':''),()=>{filter=n;tables()})));
  let count=0;
  groups.forEach(({name,desc,rows},i)=>{
    if(filter&&filter!==i+1)return;
    const arr=rows.filter(r=>[...r,vi.toCVNSS(r[2])].some(v=>v.toLowerCase().includes(s)));
    if(!arr.length)return;count+=arr.length;
    const box=el('article','card pad c'+i),grid=el('div','tiles'+(i===1?' matrix':''));
    box.append(el('h2','',name+' · '+arr.length),el('p','sub',desc),grid);
    for(const r of arr){
      const [a,b,w,extra]=r,button=btn('','tile',()=>showRule(button,r));
      button.append(el('small','',a),el('b','',b),el('em','',extra||w));button.title=w+' → '+vi.toCVNSS(w);grid.append(button);
    }
    $('tables').append(box);
  });
  if(count)$('tables').querySelector('.tile').click();else $('match').textContent='Không có kết quả. Thử vần khác hoặc chọn Tất cả.';
}
$('search').oninput=tables;$('print').onclick=()=>window.print();tables();
const cats=new Map([['PER','Người'],['LOC','Địa điểm'],['ORG','Tổ chức'],['TIME','Thời gian'],['CROP','Cây trồng']]);
const color=k=>'c'+Math.max(0,Array.from(cats.keys()).indexOf(k)%5);
const reviewNames=['Người gán nhãn tự soát','Trưởng nhóm kiểm tra','QA độc lập xác nhận'];
reviewNames.forEach((name,i)=>{
  const label=el('label'),check=el('input');check.type='checkbox';check.id='review'+i;label.append(check,name);$('reviews').append(label);
  check.onchange=()=>{
    for(let j=i+1;j<3;j++)$('review'+j).checked=false;
    refreshQa();
  };
});
function refreshQa(reset=false){
  for(let n=0;n<3;n++){
    const box=$('review'+n);if(reset)box.checked=false;
    box.disabled=n>0&&!$('review'+(n-1)).checked;
  }
  $('preview').hidden=true;$('showRecord').innerHTML=icon('code')+'Xem bản ghi JSON';
}
function taskUI(){
  const task=$('task').value;
  $('answers').hidden=task==='text';$('blabel').hidden=$('pref').hidden=task!=='preference';
  $('aLabel').textContent=task==='sft'?'Câu trả lời chuẩn':'Câu trả lời A';
}
function resetMeta(){
  for(const id of ['intent','sentiment','ansA','ansB','reason','winner'])$(id).value='';
  $('task').value='text';$('recordId').value='vi-001';taskUI();refreshQa(true);
}
all('.fields input,.fields select,#answers textarea,#answers input,#answers select').forEach(x=>x.oninput=()=>{taskUI();refreshQa(true)});
function drawCats(){
  const box=$('labels');box.replaceChildren();
  for(const [key,name] of cats){
    const b=btn(name+(key===name?'':' · '+key),'label '+color(key)+(key===category?' selected':''),()=>{category=key;drawCats();markRange()});
    b.setAttribute('aria-pressed',String(category===key));box.append(b);
  }
  const extra=el('input');extra.placeholder='Nhãn khác';extra.setAttribute('aria-label','Mã nhãn mới');extra.maxLength=28;
  const add=()=>{
    const text=extra.value.trim().toUpperCase();if(!text)return toast('Nhập tên nhãn mới.');
    if(!cats.has(text))cats.set(text,text);category=text;drawCats();markRange();
  };
  extra.onkeydown=e=>{if(e.key==='Enter')add()};box.append(extra,btn('+ Thêm','text',add));
}
function markRange(){
  all('.word').forEach(n=>n.classList.toggle('chosen',!!range&&+n.dataset.n>=range[0]&&+n.dataset.n<=range[1]));
  $('applyTag').disabled=!range;$('applyTag').textContent='Thêm nhãn'+(range?' '+category:'');
  if(!range){$('selectionText').textContent='Kéo qua cụm từ hoặc chọn tiếng đầu và tiếng cuối.';return}
  const [a,b]=range.map(n=>pair.tokens[n]);
  $('selectionText').textContent=pair.cqn.slice(a.source[0],b.source[1])+'  ↔  '+pair.cvnss.slice(a.target[0],b.target[1]);
}
function pickToken(n){range=range&&range[0]===range[1]&&n!==range[0]?[Math.min(range[0],n),Math.max(range[0],n)]:[n,n];markRange()}
function renderText(id,key,side){
  const div=$(id);div.replaceChildren();let cursor=0;
  if(!pair.tokens.length)div.append(el('span','sub','Nhập văn bản trong mục Chuyển đổi.'));
  pair.tokens.forEach((t,i)=>{
    const [a,b]=t[side],node=el('span','word',t[key]);
    const hit=labels.find(l=>t.source[0]>=l.start&&t.source[1]<=l.end);
    if(hit){node.className+=' marked '+color(hit.label);node.title=hit.label}
    node.dataset.n=i;node.tabIndex=0;node.setAttribute('role','button');node.setAttribute('aria-label',t[key]+(hit?', '+hit.label:''));
    node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();pickToken(i)}};
    div.append(pair[key].slice(cursor,a),node);cursor=b;
  });
  div.append(pair[key].slice(cursor));
  div.onclick=e=>{
    const selection=window.getSelection(),node=e.target.closest('.word');
    if(selection&&!selection.isCollapsed&&div.contains(selection.anchorNode)&&div.contains(selection.focusNode)){
      const r=selection.getRangeAt(0),list=Array.from(div.querySelectorAll('.word')).filter(w=>r.intersectsNode(w));
      if(list.length){range=[+list[0].dataset.n,+list.at(-1).dataset.n];selection.removeAllRanges();markRange();return}
    }
    if(node)pickToken(+node.dataset.n);
  };
}
function renderTags(){
  drawCats();renderText('sentenceCqn','cqn','source');renderText('sentenceCode','cvnss','target');markRange();
  $('tagrows').replaceChildren();
  labels.forEach(({start,end,label},i)=>{
    const projected=vi.project(pair,start,end);
    const tr=el('tr'),kind=el('td');kind.append(el('span','entity '+color(label),label));tr.append(kind);
    for(const loc of [projected.cqn,projected.cvnss]){
      const td=el('td','',loc.text);td.append(el('small','','['+loc.start+', '+loc.end+')'));tr.append(td);
    }
    const remove=btn('','icon',()=>{labels.splice(i,1);range=null;refreshQa(true);renderTags()});remove.innerHTML=icon('x');remove.setAttribute('aria-label','Xóa nhãn '+projected.cqn.text);
    const td=el('td');td.append(remove);tr.append(td);$('tagrows').append(tr);
  });
  $('tagHint').textContent=(labels.length?labels.length+' nhãn · Vị trí UTF-16 bắt đầu từ 0, không gồm điểm cuối. JSONL có thêm chỉ số theo điểm mã Unicode.':'Chưa có nhãn thực thể.')+' Sửa văn bản sẽ đặt lại nhãn và trạng thái duyệt.';
  $('resetTags').disabled=!labels.length;
}
$('applyTag').onclick=()=>{
  if(!range)return;
  const start=pair.tokens[range[0]].source[0],end=pair.tokens[range[1]].source[1];
  if(labels.some(l=>l.start<end&&start<l.end))return toast('Cụm đã có nhãn. Xóa nhãn cũ trước khi chọn lại.');
  labels.push({start,end,label:category});labels.sort((a,b)=>a.start-b.start);range=null;refreshQa(true);renderTags();
};
$('resetTags').onclick=()=>{labels=[];range=null;refreshQa(true);renderTags()};
function record(){
  const r=vi.annotate(pair[origin],labels,origin);
  const val=id=>$(id).value.trim();
  if(!val('recordId')||!pair.cqn.trim())throw Error('Cần mã mẫu và văn bản.');
  r.id=val('recordId');r.task=val('task');r.sentiment=val('sentiment')||null;r.intent=val('intent')||null;
  if(r.task==='text'&&!labels.length&&!r.intent&&!r.sentiment)throw Error('Thêm nhãn, cảm xúc hoặc ý định trước khi xuất.');
  const response=id=>{if(!val(id))throw Error('Vui lòng điền đủ câu trả lời.');const cqn=$(id).value;return {cqn,cvnss:vi.toCVNSS(cqn),wire:vi.encode(cqn)}};
  if(r.task==='sft')r.response=response('ansA');
  if(r.task==='preference'){
    const A=response('ansA'),B=response('ansB');
    if(!val('winner')||!val('reason')||val('ansA')===val('ansB'))throw Error('Cần hai câu khác nhau, lựa chọn và lý do.');
    r.chosen=val('winner')==='A'?A:B;r.rejected=val('winner')==='A'?B:A;r.reason=val('reason');r.winner=val('winner');
  }
  r.qa={roundtrip:vi.decode(r.wire)===r.cqn,self:$('review0').checked,lead:$('review1').checked,independent:$('review2').checked,source:'manual_checklist'};
  r.status=r.qa.independent&&r.qa.roundtrip?'reviewed':'draft';
  if(!r.qa.roundtrip)throw Error('Khôi phục không khớp, chưa thể xuất.');
  vi.validate(r);return r;
}
$('export').onclick=()=>{try{const r=record();download('cvnss-'+r.id.replace(/[^a-z0-9_-]/gi,'_')+'.jsonl',JSON.stringify(r)+'\n','application/x-ndjson');toast(r.status==='draft'?'Đã xuất một bản nháp JSONL.':'Đã xuất một bản ghi JSONL.')}catch(e){toast(e.message)}};
$('showRecord').onclick=()=>{try{
  const p=$('preview');p.textContent=JSON.stringify(record(),null,2);p.hidden=!p.hidden;$('showRecord').innerHTML=icon('code')+(p.hidden?'Xem bản ghi JSON':'Ẩn bản ghi JSON');
}catch(e){toast(e.message)}};
for(const [title,detail] of [
 ['Văn bản · NER, cảm xúc và ý định','Với hóa đơn, gắn mã nhà cung cấp và số tiền theo đúng vùng chữ. Với hợp đồng, tách bên ký khỏi điều khoản. Với tiêu đề tin, xác định đối tượng được nói đến trước khi đánh giá cảm xúc. Giữ nguyên các mã giao dịch.'],
 ['LLM · câu trả lời chuẩn và cặp ưu tiên','Ở chế độ SFT, đặt yêu cầu ở ô Chữ Quốc Ngữ và viết câu trả lời đã duyệt. Với cặp ưu tiên, so sánh hai câu cùng yêu cầu theo tính đúng, mức liên quan và độ rõ. Ghi lý do chọn. Xuất cả hai biểu diễn, kiểm tra dữ kiện độc lập trước khi dùng làm mẫu chuẩn.'],
 ['Ảnh · hộp, đa giác và mô tả','Trong công cụ ảnh, khoanh vùng từng quả bưởi hoặc biển báo. Dùng cùng image_id và region_id để liên kết hộp, lớp đối tượng và hai bản chú thích. Giữ tọa độ pixel, đa giác và mặt nạ trong tệp hình học gốc.'],
 ['Âm thanh · bản chép lời và người nói','Mỗi lượt thoại có audio_id, speaker_id, thời điểm bắt đầu và kết thúc. Giữ bản chép lời gốc kể cả từ địa phương. Căn chỉnh ký tự trên câu chép, giữ mốc thời gian của âm thanh. Đo sai số nhận dạng trên bản chữ đã quy định.'],
 ['Video và robot · hành động theo thời gian','Liên kết clip_id, track_id và khoảng khung hình với hành động như “gắp quả”, “đặt vào khay”. Với dữ liệu giao thông, tách người đi bộ khỏi xe. Giữ quỹ đạo, điểm khớp và dữ liệu cảm biến ở công cụ chuyên dụng.'],
 ['Giới hạn của bản thực hành','Trang này gán nhãn phần chữ, bao gồm chú thích ảnh và bản chép âm thanh đã có. Gán vùng ảnh, phân đoạn âm thanh, theo dõi video, quản lý người duyệt và phân quyền cần hệ thống riêng. Với dữ liệu y tế, tài chính hoặc giám sát, dùng mã giả và chuyên gia phù hợp. CVNSS vẫn có thể đọc lại, không bảo vệ danh tính.']
]){
  const d=el('details');d.append(el('summary','',title),el('p','',detail));$('usecases').append(d);
}
for(const [api,desc] of [
 ['toCVNSS(text) / toCQN(code)','Mã dễ đọc và cách đọc ưu tiên. Dùng candidates(code) với một tiếng để xem các khả năng.'],
 ['encode(text) / decode(wire)','Khôi phục chuỗi CQN gốc, kể cả Unicode tổ hợp. Giữ nguyên chuỗi wire khi truyền.'],
 ['parallel(text, from)','Cặp văn bản và khoảng ký tự từng tiếng. from là cqn (mặc định) hoặc cvnss.'],
 ['project(pair, start, end, from)','Chiếu vùng chọn trọn tiếng sang hai cột, có chỉ số UTF-16 và điểm mã.'],
 ['annotate(text, labels, from)','Bản ghi có cặp chữ, chuỗi lưu, liên kết và thực thể. Mỗi nhãn có start, end, label và from riêng, mặc định theo CQN.'],
 ['validate(record)','Kiểm tra lại mã lưu, hai bản chữ, vị trí và nội dung nhãn. Trả về true hoặc báo lỗi.'],
 ['analyze(word) / rules()','Phân tích một tiếng hoặc lấy dữ liệu để tái tạo bảng tuần hoàn.']
]){const tr=el('tr');tr.append(el('td','',api),el('td','',desc));$('api').append(tr)}
const stats=vi.audit();
$('audit').textContent='Bảng sinh theo quy tắc có '+fmt(stats.spellings)+' dạng chữ và '+fmt(stats.codes)+' mã thuần, trong đó '+fmt(stats.ambiguousCodes)+' mã có nhiều cách viết. Đây là tổ hợp theo quy tắc, bao gồm cả tiếng hiếm hoặc không có nghĩa. Kiểm thử vòng về đo tính toàn vẹn của chuỗi, không đo độ chính xác ngôn ngữ.';
$('checkSdk').onclick=()=>{
  $('checkSdk').disabled=true;$('auditResult').textContent='Đang kiểm tra…';
  setTimeout(()=>{const v=vi.verifyBijection();$('auditResult').textContent=v.ok?'Đã khôi phục đúng '+fmt(v.size)+' dạng chữ và kiểm tra lại '+fmt(stats.codes)+' mã thuần.':'Phát hiện '+v.errors.length+' lỗi.';$('checkSdk').disabled=false},40);
};
function route(){
  const key=all('.view').find(s=>s.id===location.hash.slice(1))?.id||'chuyen-doi';
  all('.view').forEach(s=>s.hidden=key!==s.id);
  all('nav a').forEach(link=>{const yes=link.hash==='#'+key;link.classList.toggle('active',yes);if(yes)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
  if(key==='gan-nhan')renderTags();
  document.title=$(key).querySelector('h1').textContent+' · CVNSS 4.0';
  window.scrollTo(0,0);
}
sample(0);route();window.addEventListener('hashchange',route);
