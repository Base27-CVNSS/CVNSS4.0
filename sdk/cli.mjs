#!/usr/bin/env node
import vi from './cvnss.mjs';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
const [command,path]=process.argv.slice(2);
const modes={encode:vi.encode,decode:vi.decode,plain:vi.toCVNSS,read:vi.toCQN};
const batch=['pairs','annotate','validate'];
const write=async s=>{if(!process.stdout.write(s))await once(process.stdout,'drain')};
let line=0;
try {
  if(command==='test'){
    const result=vi.verifyBijection();
    await write(JSON.stringify({...vi.audit(),...result})+'\n');
    if(!result.ok)process.exitCode=1;
  } else if(!Object.hasOwn(modes,command)&&!batch.includes(command)){
    console.error('node cli.mjs encode|decode|plain|read|pairs|annotate|validate|test [file|-]');
    if(command!=='--help')process.exitCode=2;
  } else {
    const input=path&&path!=='-'?createReadStream(path):process.stdin;
    input.setEncoding('utf8');
    if(Object.hasOwn(modes,command)){
      let data='';
      for await (const chunk of input)data+=chunk;
      await write(modes[command](data));
    } else {
      let records=0;
      for await (const row of createInterface({input,crlfDelay:Infinity})){
        line++;if(!row.trim())continue;
        if(command==='validate')vi.validate(JSON.parse(row));
        else {
          const example=command==='pairs'?{text:row}:JSON.parse(row);
          const {id=String(line),text,labels=[],from='cqn'}=example;
          const out={id,...vi.annotate(text,labels,from)};
          vi.validate(out);await write(JSON.stringify(out)+'\n');
        }
        records++;
      }
      if(!records)throw Error('Không có bản ghi.');
      if(command==='validate')await write(JSON.stringify({ok:true,records})+'\n');
    }
  }
} catch(error){
  console.error((line?'Dòng '+line+' · ':'')+error.message);
  process.exitCode=1;
}
