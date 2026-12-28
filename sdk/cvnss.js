/*!
 * CVNSS 4.0 – Parallel SDK 1.0.0 | MIT (see LICENSE)
 * Reworked from the user-supplied CVNSS.js (5.1.0-embed, MIT).
 * Orthography: Kiều Trường Lâm & Trần Tư Bình, 11-12-2025.
 * https://chuvietnhanh.sourceforge.net/TomGonCongThucCVNSS.htm
 * The reversible wire format and annotation schema are SDK extensions.
 *
 * MIT License
 * 
 * Copyright (c) 2026 CVNSS Parallel SDK contributors.
 * Includes adaptations of user-provided CVNSS Bijective Codec, version
 * 5.1.0-embed, marked MIT. The source header did not list a copyright holder.
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(function (root, make) {
  'use strict';
  const api = make();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.CVNSS = api; root.CVNSSConverter = api; }
})(globalThis, function () {
  'use strict';
  const VERSION = '1.0.0';
  const words = s => s.trim().split(/\s+/);
  const groups = words('aáàảãạ ăắằẳẵặ âấầẩẫậ eéèẻẽẹ êếềểễệ iíìỉĩị oóòỏõọ ôốồổỗộ ơớờởỡợ uúùủũụ ưứừửữự yýỳỷỹỵ');
  const tones = ['ngang','sắc','huyền','hỏi','ngã','nặng'];
  const marks = ['ybdqgf','oxkvwh','pjlzsr'];
  const families = ['Nón','Trăng / móc','Không dấu phụ'];
  const initials = {ph:'f',qu:'q',k:'c',kh:'k',d:'z',đ:'d',gi:'j',gh:'g',ng:'w',ngh:'w'};
  const finals = {ng:'g',nh:'h',ch:'k'};
  const tails = {t:'d',p:'f',c:'s',n:'l',m:'v',ng:'z',o:'w',u:'w',i:'j',y:'j'};
  const longGroups = [
    ['uyê','y','t n'],['iê','i','t p c n m ng u'],['yê','i','t n m ng u'],
    ['uô','u','t c n m ng i'],['ươ','ư','t p c n m ng u i'],
    ['uâ','â','t n ng y'],['uơ','ơ','t n i'],['oă','ă','t p c n m ng'],
    ['oe','e','t c n m ng o'],['oa','o','t p c n m ng o i'],['oa','a','y']
  ];
  const long = Object.fromEntries(longGroups.flatMap(([nucleus,short,last]) =>
    words(last).map(c => [nucleus+c,short+tails[c]])));
  const p = words('ag ah aj eg el ev ew ez ih oah og oj ol ov ow oz ug yh');
  const short = words('a ac ach ai am an ang anh ao ap at au ay ă ăc ăm ăn ăng ăp ăt â âc âm ân âng âp ât âu ây e ec em en eng eo ep et ê êch êm ên ênh êp êt êu i ia ic ich im in inh ip it iu o oa oach oanh oc oe oi om on ong ooc oong op ot ô ôc ôi ôm ôn ông ôp ôt ơ ơi ơm ơn ơng ơp ơt u ua uc uê uêch uênh ui um un ung uơ uôp up ut uy uya uych uyn uynh uyp uyt uyu ư ưa ưc ưi ưm ưn ưng ưp ưt ưu y');
  const onsets = ['',...Object.keys(initials),...words('ch nh th tr b c g h l m n r s t v x')];
  const strip = s => s.normalize('NFD').replace(/\p{M}/gu,'');
  const front = r => /^[eêi]/.test(r);
  const clean = s => {
    if (typeof s !== 'string') throw new TypeError('Cần truyền chuỗi văn bản.');
    return s;
  };
  function upperLike(ref, value) {
    if (ref === ref.toUpperCase()) return value.toUpperCase();
    return ref[0] !== ref[0].toLowerCase() ? value[0].toUpperCase()+value.slice(1) : value;
  }
  function addTone(r, index, t) {
    const set = groups.find(g => g[0] === r[index]);
    return r.slice(0,index) + set[t] + r.slice(index+1);
  }
  function shrink(r) {
    if (long[r]) return long[r];
    if (r === 'uôp') return 'uf'; // additional rhyme from 5.1
    return (r==='y' ? 'i' : r.replace(/^uy/,'y')).replace(/ng$|nh$|ch$/,s=>finals[s]);
  }
  const forward = new Map(), reverse = new Map();
  function add(word, info, priority) {
    const old = forward.get(word);
    if (old) {
      if (old.code !== info.code) throw new Error('Xung đột vần ' + word);
      return;
    }
    forward.set(word,info);
    if (!reverse.has(info.code)) reverse.set(info.code,[]);
    reverse.get(info.code).push({word,priority});
  }
  // Generate the inventory once. Keep all alternate spellings, even when
  // several of them have the same readable code. Never overwrite a match.
  for (const r of [...short,...Object.keys(long)]) {
    const core = shrink(r);
    const family = /[âêô]/.test(r) ? 0 : /[ăơư]/.test(r) ? 1 : 2;
    const toneIndex = long[r] ? (r.startsWith('uyê') ? 2 : 1)
      : /^(?:oanh|oach|oo|uê|uơ|uô|uy.+)/.test(r) ? 1 : 0;
    for (const t of (/(?:ch|[cpt])$/.test(r) ? [1,5] : [0,1,2,3,4,5])) {
      const mark = family===2 && ((!t && !p.includes(core)) || (t===1 && /[cpt]$/.test(core))) ? '' : marks[family][t];
      for (const onset of onsets) {
        if (['c','g','ng'].includes(onset) && (front(r)||r==='y')) continue;
        if (['k','gh','ngh'].includes(onset) && !(front(r)|| (r==='y'&&onset==='k'))) continue;
        if (r.startsWith('yê') && onset) continue;
        if (onset==='gi' && (r.startsWith('ê') && /^(êm|ên|êng|êt|êp|êu)$/.test(r) || ['y','ia','iu'].includes(r))) continue;
        if (onset==='qu' && (r==='y'||/^u(?!y)/.test(r))) continue;
        const sharedI = onset==='gi' && /^i/.test(r);
        const sharedU = onset==='qu' && /^uy/.test(r);
        const prefix = sharedI || sharedU ? onset[0] : onset;
        const head = initials[onset] || onset;
        const info = {onset, head, rhyme:r, core, family, tone:t, mark, code:head+strip(core)+mark};
        const preferY = ['', 'h','k','l','m','t','s'].includes(onset);
        const priority = Number((r==='i' && preferY) || (r==='y' && !preferY) || (!onset && r.startsWith('iê')));
        // qu already contains u. Use qy for quy, qi for qui.
        const idx = sharedU && r==='uy' ? 1 : toneIndex;
        const word = prefix + addTone(r,idx,t);
        add(word,info,priority);
        if (t && ['oa','oe','uy'].includes(r) && !sharedU)
          add(prefix + addTone(r,1,t),info,2);
      }
    }
  }
  for (const items of reverse.values()) items.sort((a,b)=>a.priority-b.priority);
  const key = s => s.normalize('NFC').toLowerCase();
  function candidates(token) {
    return (reverse.get(clean(token).toLowerCase())||[]).map(x=>upperLike(token,x.word));
  }
  const readWord = token => candidates(token)[0] || token;
  function analyze(token) {
    const n = key(clean(token)), row = forward.get(n);
    if (!row) return null;
    const cvnss = upperLike(token,row.code);
    return {...row, cqn:token, cvnss, toneName:tones[row.tone], familyName:families[row.family],
      alternatives:candidates(cvnss)};
  }
  // Protect ordinary links, e-mail, identifiers and numbers in display mode.
  const scanner = /(?:https?:\/\/|www\.)[^\s<>]+|(?<![\p{L}\p{M}\p{N}_.+-])[\p{L}\p{M}\p{N}_.+-]+@[\p{L}\p{M}\p{N}.-]+\.[\p{L}]{2,}|[\p{L}\p{N}\p{M}_]+/giu;
  function parallel(input, from='cqn') {
    clean(input);
    if (!['cqn','cvnss'].includes(from)) throw new TypeError('Cột nguồn không hợp lệ.');
    const back = from==='cvnss';
    const tokens = [];
    let output='', cursor=0;
    for (const m of input.matchAll(scanner)) {
      const word=back ? readWord(m[0]) : m[0], row=forward.get(key(word));
      const code=back ? m[0] : row ? upperLike(word,row.code) : word;
      const next=back ? word : code;
      output += input.slice(cursor,m.index);
      cursor=m.index+m[0].length;
      const a=[m.index,cursor], b=[output.length,output.length+next.length];
      tokens.push({cqn:word,cvnss:code,source:back?b:a,target:back?a:b,
        mapped:back ? reverse.has(code.toLowerCase()) : !!row,ambiguous:(reverse.get(code.toLowerCase())?.length||0)>1});
      output += next;
    }
    output += input.slice(cursor);
    return back ? {cqn:output,cvnss:input,tokens} : {cqn:input,cvnss:output,tokens};
  }
  const toCVNSS = input => parallel(input).cvnss;
  const toCQN = input => clean(input).replace(scanner, readWord);
  function hex(word) {
    let out='';
    for (let i=0;i<word.length;i++) out+=word.charCodeAt(i).toString(16).padStart(4,'0');
    return out;
  }
  function unhex(s) {
    return s.replace(/[0-9a-f]{4}/g, h=>String.fromCharCode(parseInt(h,16)));
  }
  // Wire format v1. Tildes are doubled. An atom gets a suffix only when
  // the plain decoder cannot reproduce the input UTF-16 code units.
  function encode(input) {
    const escape=s=>s.replace(/~/g,'~~');
    const pack=(word,code)=>readWord(code)===word ? code : code+'~{'+hex(word)+'}';
    let output='', offset=0;
    for (const {cqn,cvnss,source,mapped} of parallel(input).tokens) {
      output+=escape(input.slice(offset,source[0]));
      output+=mapped ? pack(cqn,cvnss) : escape(cqn).replace(/[\p{L}\p{N}\p{M}_]+/gu,w=>pack(w,w));
      offset=source[1];
    }
    return output+escape(input.slice(offset));
  }
  function decode(input) {
    return clean(input).replace(/~~|[\p{L}\p{N}\p{M}_]+(?:~\{(?:[a-f0-9]{4})+\})?/gu, part=>{
      if (part==='~~') return '~';
      const n=part.indexOf('~');
      return n<0 ? readWord(part) : unhex(part.slice(n+2,-1));
    });
  }
  function project(pair,start,end,from='cqn') {
    if (!['cqn','cvnss'].includes(from)) throw new TypeError('Cột nguồn không hợp lệ.');
    const [a,b]=from==='cqn'?['source','target']:['target','source'];
    const first=pair.tokens.find(t=>t[a][0]===start), last=pair.tokens.find(t=>t[a][1]===end);
    if (!first||!last||start>=end) throw new RangeError('Hãy chọn trọn tiếng, từ đầu đến cuối cụm.');
    const span=(field,side)=> {
      const start=first[side][0],end=last[side][1],text=pair[field].slice(start,end);
      const cp=Array.from(pair[field].slice(0,start)).length;
      return {start,end,text,codePoints:[cp,cp+Array.from(text).length]};
    };
    return {cqn:span('cqn','source'),cvnss:span('cvnss','target')};
  }
  function annotate(input,labels=[],from='cqn') {
    const pair=parallel(input,from), cqn=pair.cqn;
    const entities=labels.map(({start,end,label,from})=>{
      if (!clean(label).trim()) throw new TypeError('Thiếu tên nhãn.');
      return {label:label.trim(),...project(pair,start,end,from)};
    }).sort((a,b)=>a.cqn.start-b.cqn.start);
    if (entities.some((e,i)=>i>0 && e.cqn.start<entities[i-1].cqn.end)) throw new RangeError('Nhãn bị chồng lấn.');
    return {schema:'cvnss.parallel/1',sdk:VERSION,input:from,unit:'UTF-16 [start,end)',cqn,cvnss:pair.cvnss,wire:encode(cqn),
      alignment:pair.tokens.map(t=>[...t.source,...t.target]),entities};
  }
  // Recompute both offset spaces from the declared input before trusting a
  // saved record. This checks internal consistency, not source authenticity.
  function validate(record) {
    const bad=()=>{throw new TypeError('Cặp chữ, mã lưu hoặc vị trí nhãn không khớp.')};
    if(!record||record.schema!=='cvnss.parallel/1'||!['cqn','cvnss'].includes(record.input)||
       !Array.isArray(record.entities)||!Array.isArray(record.alignment))bad();
    const labels=record.entities.map(e=>({start:e.cqn.start,end:e.cqn.end,label:e.label}));
    const expected=annotate(record[record.input],labels,record.input);
    for(const field of ['cqn','cvnss','wire','unit'])if(record[field]!==expected[field])bad();
    if(JSON.stringify(expected.alignment)!==JSON.stringify(record.alignment)||decode(record.wire)!==record.cqn)bad();
    for(const [i,e] of record.entities.entries()){
      const right=expected.entities[i];
      if(e.label!==right.label)bad();
      for(const f of ['cqn','cvnss']){
        for(const k of ['text','start','end'])if(e[f]?.[k]!==right[f][k])bad();
        if(JSON.stringify(e[f]?.codePoints)!==JSON.stringify(right[f].codePoints))bad();
      }
    }
    const answer=a=>{if(!a||toCVNSS(a.cqn)!==a.cvnss||encode(a.cqn)!==a.wire||!a.cqn.trim())bad()};
    if(record.task==='sft')answer(record.response);
    if(record.task==='preference'){
      answer(record.chosen);answer(record.rejected);
      if(!['A','B'].includes(record.winner)||!record.reason?.trim()||record.chosen.cqn.trim()===record.rejected.cqn.trim())bad();
    }
    return true;
  }
  function verifyBijection() {
    const errors=[];
    for (const [word,r] of forward) {
      if (decode(encode(word))!==word || toCVNSS(word)!==r.code) errors.push(word);
    }
    for (const code of reverse.keys()) if (toCVNSS(toCQN(code))!==code) errors.push(code);
    return {ok:!errors.length,size:forward.size,errors};
  }
  const audit=()=>({version:VERSION,spellings:forward.size,codes:reverse.size,
    ambiguousCodes:[...reverse.values()].filter(row=>row.length>1).length,longRhymes:Object.keys(long).length,pRhymes:p.length});
  const rules=()=>JSON.parse(JSON.stringify({initials,finals,tails,longGroups,long,p,tones,marks,families}));
  const fromCqn = input=>({cqn:input,cvss:toCVNSS(input)});
  const fromCvss = input=>({cqn:toCQN(input),cvss:input});
  return Object.freeze({VERSION,encode,decode,encodeStrict:encode,decodeStrict:decode,toCVNSS,toCQN,
    analyze,candidates,parallel,project,annotate,validate,rules,audit,verifyBijection,fromCqn,fromCvss});
});
