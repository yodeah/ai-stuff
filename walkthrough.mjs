import {run as tokenize} from './chapters/tokenizer.mjs';
import {run as route} from './chapters/matrix.mjs';
import {run as count} from './chapters/bigram.mjs';
import {run as embed} from './chapters/embedding.mjs';
import {run as attend} from './chapters/attention.mjs';
import {run as train} from './chapters/transformer.mjs';
import {run as decode} from './chapters/decoding.mjs';
import {run as evaluate} from './chapters/evaluation.mjs';

const rounded = xs => xs.map(x=>Number(x.toFixed(2))).join(' · ');
export function trace(chapter, alternate){
 const a=alternate?'lamp':'bell', b=alternate?'dims':'rings';
 const text=alternate?'lamp dims lamp glows lamp glows':'bell rings bell fades bell rings';
 const {tokens,ids,vocabulary}=tokenize(text);
 const prefix=['Read the excerpt',text,'Treat the spaces as boundaries between words.'];
 if(chapter===0)return [prefix,['Build the lookup',vocabulary.join(' · '),'Assign the first distinct word ID 0, then allocate consecutive IDs.'],['Encode the sequence',ids.join(' · '),'Look up each occurrence. The repeated word keeps its original ID.']];
 if(chapter===1){const x=alternate?4:2;return [['Source powers','['+x+', 1]','Source A is adjustable. Source B supplies one unit.'],['Weight each path',x+' × 2 + 1 × 1','Follow the two incoming paths into receiver one.'],['Collect both sums',rounded(route(x).output),'Receiver two uses the other column, with weights 1 and 3.']];}
 if(chapter===2){const r=count(text,0);return [prefix,['Collect successors',tokens.filter((_,i)=>tokens[i-1]===a).join(' · '),'Keep the word immediately after each occurrence of '+a+'.'],['Normalize the row',r.probabilities[vocabulary.indexOf(b)].toFixed(2),'This is the observed probability of '+b+' after '+a+'. Divide its count by all three observations.']];}
 if(chapter===3){const i=alternate?4:2;const row=embed(text)[i];return [prefix,['Select a position',a+' @ '+i,'Positions start at zero. This word has vocabulary ID 0.'],['Build its vector',rounded(row),'The first pair encodes identity. The second pair depends on the selected position.']];}
 if(chapter===4){const i=alternate?2:1,r=attend(text);return [prefix,['Apply the causal mask',tokens.slice(0,i+1).join(' · '),'From position '+i+', only these positions can contribute.'],['Weight the connections',rounded(r.weights[i]),'Each share weights the corresponding visible vector. Their sum before rounding is one.'],['Mix the vectors',rounded(r.mixed[i]),'Multiply each visible vector by its share and add coordinate by coordinate.']];}
 if(chapter===5){const r=train(text,0,alternate?4:1);return [prefix,['Predict before training',rounded(train(text,0,0).probabilities),'Zero output weights give each vocabulary entry an equal share.'],['Use a training target',a+' → '+b,'The following word supplies the target. The update uses target minus predicted probability.'],['Inspect the fitted head',rounded(r.probabilities),'Probabilities after '+(alternate?4:1)+' full passes, in vocabulary order: '+vocabulary.join(', ')+'.']];}
 if(chapter===6){const t=alternate?2:0.5,r=decode(text,0,t);return [prefix,['Set temperature',String(t),'Raise each next-word probability to the power 1/T and normalize.'],['Read the distribution',rounded(r.adjusted),'Vocabulary order: '+vocabulary.join(', ')+'.'],['Sample one token',r.word,'Walk across the cumulative shares until the total passes the fixed draw of 0.5.']];}
 const sample=alternate?'lamp dims lamp dims lamp glows':'bell rings bell rings bell rings';
 const r=evaluate(sample);return [['Split the sequence',sample,'The first four tokens train the model. The final two are held out.'],['Predict from context',r.trials.map(t=>t.context+' → '+t.predicted).join(' / '),'Use the preceding actual word for each prediction. Counts come only from the training prefix.'],['Compare with the targets',r.trials.filter(t=>t.actual===t.predicted).length+' / '+r.trials.length+' correct','Held-out targets: '+r.trials.map(t=>t.actual).join(', ')+'. One changed ending can shift accuracy sharply on a tiny sample.']];
}
