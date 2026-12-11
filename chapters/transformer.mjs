import {run as attend, softmax} from './attention.mjs';
import {run as tokenize} from './tokenizer.mjs';
import {multiply} from './matrix.mjs';
function normalize(row) {
  const mean = row.reduce((a,b) => a+b,0)/row.length;
  const variance = row.reduce((sum,x) => sum+(x-mean)**2,0)/row.length;
  return row.map(x => (x-mean)/Math.sqrt(variance+0.00001));
}
export function run(text, position, rounds) {
  const {ids,vocabulary} = tokenize(text);
  const {vectors,mixed} = attend(text);
  const features = mixed.map((row,i) => {
    const x = normalize(row.map((v,j) => v+vectors[i][j]));
    const hidden = multiply(x, [[1,-1],[0,1],[1,0],[-1,1]]).map(v => Math.max(0,v));
    const delta = multiply(hidden, [[1,0,-1,0],[0,1,0,-1]]);
    return normalize(x.map((v,j) => v+delta[j]));
  });
  const head = Array.from({length:4}, () => vocabulary.map(() => 0));
  for (let epoch=0; epoch<rounds; epoch++) {
    for (let i=0; i<ids.length-1; i++) {
      const probs = softmax(multiply(features[i],head));
      for (let j=0; j<head.length; j++) {
        for (let k=0; k<vocabulary.length; k++) {
          const error = Number(ids[i+1]===k)-probs[k];
          head[j][k] += 0.04*features[i][j]*error;
        }
      }
    }
  }
  return {vocabulary, probabilities:softmax(multiply(features[position],head)), head};
}
