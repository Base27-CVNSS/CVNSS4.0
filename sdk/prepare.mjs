#!/usr/bin/env node
// Prepare a single representation for downstream use. No model calls.
import {createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {once} from 'node:events';
import {validate} from './cvnss.mjs';
const [column,file,...flags]=process.argv.slice(2);
const ids=new Set();
let line=0,done=0,skipped=0;
try {
  if(!['cqn','cvnss'].includes(column)||!file||flags.some(f=>!['--include-drafts'].includes(f)))
    throw Error('node prepare.mjs cqn|cvnss records.jsonl [--include-drafts]');
  const input=file==='-'?process.stdin:createReadStream(file,{encoding:'utf8'});
  for await (const row of createInterface({input,crlfDelay:Infinity})){
    line++; if(!row.trim())continue;
    const r=JSON.parse(row);validate(r);
    if(!r.id||typeof r.id!=='string'||!r.id.trim()||ids.has(r.id))throw Error('Thiếu hoặc trùng mã mẫu.');
    ids.add(r.id);
    const reviewed=r.status==='reviewed'&&['self','lead','independent'].every(k=>r.qa?.[k]===true);
    if(!reviewed&&!flags.includes('--include-drafts')){skipped++;continue}
    const text=r[column],task=r.task||'text';
    const output={id:r.id,task,column};
    if(task==='sft'){
      output.messages=[{role:'user',content:text},{role:'assistant',content:r.response[column]}];
    }else if(task==='preference'){
      const chosen=r.chosen[column],rejected=r.rejected[column];
      if(chosen===rejected)throw Error('Hai đáp án trùng nhau sau chuyển đổi.');
      Object.assign(output,{prompt:text,chosen,rejected});
    }else if(task==='text'){
      const entities=r.entities.map(e=>({label:e.label,...e[column]}));
      Object.assign(output,{text,entities,unit:r.unit,sentiment:r.sentiment??null,intent:r.intent??null});
    }else throw Error('Tác vụ không được hỗ trợ.');
    if(!process.stdout.write(JSON.stringify(output)+'\n'))await once(process.stdout,'drain');
    done++;
  }
  console.error(JSON.stringify({exported:done,skipped}));
  if(!done)throw Error('Không có mẫu phù hợp. Dùng --include-drafts nếu đang thử trên dữ liệu nháp.');
}catch(e){console.error((line?'Dòng '+line+' · ':'')+e.message);process.exitCode=1}
