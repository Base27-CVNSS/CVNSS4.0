// Node.js ESM entry. For classic browser scripts use cvnss.js directly.
import vi from './cvnss.js';
export default vi;
export const {
  VERSION, encode, decode, encodeStrict, decodeStrict, toCVNSS, toCQN,
  analyze, candidates, parallel, project, annotate, validate, rules,
  audit, verifyBijection, fromCqn, fromCvss
}=vi;
