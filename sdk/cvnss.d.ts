export as namespace CVNSS;
export type Side='cqn'|'cvnss';
export type Span=[number,number];
export interface Token { cqn:string;cvnss:string;source:Span;target:Span;mapped:boolean;ambiguous:boolean }
export interface Pair { cqn:string;cvnss:string;tokens:Token[] }
export interface Label { start:number;end:number;label:string;from?:Side }
export interface Segment { start:number;end:number;text:string;codePoints:Span }
export interface Projection { cqn:Segment;cvnss:Segment }
export interface ParallelRecord {
  schema:'cvnss.parallel/1'; sdk:string; input:Side; unit:'UTF-16 [start,end)';
  cqn:string; cvnss:string; wire:string; alignment:[number,number,number,number][];
  entities:(Projection & {label:string})[]
}
export interface Analysis {
  onset:string; head:string; rhyme:string; core:string; family:number; tone:number;
  mark:string; code:string; cqn:string; cvnss:string; toneName:string; familyName:string;
  alternatives:string[]
}
export const VERSION:string;
export function encode(text:string):string;
export function decode(wire:string):string;
export const encodeStrict:typeof encode;
export const decodeStrict:typeof decode;
export function toCVNSS(text:string):string;
export function toCQN(code:string):string;
export function candidates(token:string):string[];
export function analyze(token:string):Analysis|null;
export function parallel(input:string,from?:Side):Pair;
export function project(pair:Pair,start:number,end:number,from?:Side):Projection;
export function annotate(input:string,labels?:Label[],from?:Side):ParallelRecord;
export function validate(record:unknown):true;
export function audit():{version:string;spellings:number;codes:number;ambiguousCodes:number;longRhymes:number;pRhymes:number};
export function verifyBijection():{ok:boolean;size:number;errors:string[]};
export function rules():{initials:Record<string,string>;finals:Record<string,string>;tails:Record<string,string>;longGroups:[string,string,string][];long:Record<string,string>;p:string[];tones:string[];marks:string[];families:string[]};
export function fromCqn(text:string):{cqn:string;cvss:string};
export function fromCvss(text:string):{cqn:string;cvss:string};
declare const CVNSS:{
  VERSION:typeof VERSION;encode:typeof encode;decode:typeof decode;encodeStrict:typeof encode;
  decodeStrict:typeof decode;toCQN:typeof toCQN;toCVNSS:typeof toCVNSS;analyze:typeof analyze;
  parallel:typeof parallel;project:typeof project;annotate:typeof annotate;validate:typeof validate;
  candidates:typeof candidates;audit:typeof audit;rules:typeof rules;verifyBijection:typeof verifyBijection;
  fromCqn:typeof fromCqn;fromCvss:typeof fromCvss
};
export default CVNSS;
