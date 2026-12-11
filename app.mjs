import {predict} from './chapters/mini-model.mjs';
import {initPath,chapterResources} from './learning-path.mjs';
import {trace} from './walkthrough.mjs';
import {diagram} from './diagrams.mjs';
import {run as decode} from './chapters/decoding.mjs';
import {run as evaluate} from './chapters/evaluation.mjs';
import { deepDives } from "./deep-dives.mjs";
import * as tok from './chapters/tokenizer.mjs';
import * as matrix from './chapters/matrix.mjs';
import * as bigram from './chapters/bigram.mjs';
import * as embedding from './chapters/embedding.mjs';
import * as attention from './chapters/attention.mjs';
import * as transformer from './chapters/transformer.mjs';

const lessons = [
 ['Tokenizer','Give every word an ID. Watch a story turn into a sequence of numbers.','Build a vocabulary','Read the excerpt from left to right. Give each new word the next free number, starting at zero. A repeated word reuses its first number. Punctuation gets its own ID.','Type “The signal. The signal.” How many distinct IDs will you need?','Three. Lowercasing makes both occurrences of “The” identical, and the period has its own ID.',['tokenizer']],
 ['Matrix','Route power through a station with a small grid of weights.','Route the signal','Imagine two power sources feeding two receivers. Each column describes one receiver. Multiply each source by the weight beside it, then add down the column. This is a matrix multiplication.','Set source A to 3. Source B supplies 1. Predict both outputs.','The first receiver gets 3 × 2 + 1 × 1 = 7. The second gets 3 × 1 + 1 × 3 = 6.',['matrix']],
 ['Next-word counts','Connect token IDs with a matrix that learns from the story.','Count transitions','Walk through neighboring tokens. Add one to the cell at row “current word” and column “next word”. Divide a row by its total to get next-word probabilities. A zero row has no observed successor.','Try “the bell rang the bell stopped”. Which words can follow bell?','Rang and stopped each appear once after bell. Each receives half of the probability.',['bigram','tokenizer']],
 ['Embeddings','Give each token coordinates so words and positions can enter the same calculation.','Inspect coordinates','A lookup ID labels a word. A vector gives it several numbers that can be multiplied and added. Our four coordinates use two fixed waves for word identity and two for position. Read each row as one location in the story.','Repeat a word. Which columns stay the same?','The first two match because the word ID matches. The final two change with position. These starter coordinates encode identity and order.',['embedding','tokenizer']],
 ['Causal attention','Trace how an earlier word contributes to the current position.','Trace attention','Each position compares its vector with earlier vectors and itself. Multiply matching coordinates and add them to score similarity. Softmax turns these scores into positive shares totaling 100%. A weighted sum blends the visible vectors.','Select the first position. Where does its attention go?','All of it goes to itself. Future positions are masked. Doubling the excerpt roughly quadruples the number of pair comparisons.',['attention','embedding','matrix','tokenizer']],
 ['Transformer','Fit a prediction layer on top of a small causal transformer block.','Train the prediction head','The block mixes earlier vectors with attention, adds each original vector back, and rescales the coordinates. A two-layer network reshapes each row, keeping positive hidden values. A final matrix scores the possible next words. Training nudges its weights toward the actual next token.','Compare zero training passes with eight. What changes?','The zero-filled output matrix gives every word equal probability at first. Repeated passes fit the next words in this excerpt. Attention and the internal block weights stay fixed in this teaching model.',['transformer','attention','embedding','matrix','tokenizer']],
 ['Decoding','Turn scores into a next-word choice.','Sample a continuation','Temperature reshapes the learned probabilities. A lower value concentrates weight on frequent successors. Sampling selects a token according to the resulting shares.','Can a larger temperature give an unseen successor a chance here?','A count of zero stays zero under this transformation.',['decoding','bigram','tokenizer']],
 ['Evaluation','Test whether a learned pattern works on unseen text.','Evaluate a held-out suffix','Train on the first 70% of the tokens, rounded down, and predict each remaining token from its actual predecessor. Compare top-choice accuracy with always guessing the most frequent training word.','Why keep the test suffix out of the count table?','Counting it would leak the answers into training and inflate the apparent performance.',['evaluation','tokenizer']]
];
const books = {'beacon':'The Last Beacon','lantern':'The Lantern Ferry'};
const stories = Object.fromEntries(await Promise.all(Object.keys(books).map(async k=>{
  const response=await fetch(k+'.txt'); if(!response.ok) throw Error('Story unavailable');
  return [k,await response.text()];
})));
const $=id=>document.getElementById(id);
function el(tag,txt,cls){const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;if(cls)node.className=cls;return node;}
let chapter=0, book='beacon', tab='lesson', position=0, rounds=4, power=2;
function excerpt(){return stories[book].split('\n\n')[1].split(' ').slice(0,22).join(' ');}
let passage=excerpt();
function addWalkthrough(){
 const box=el('section',undefined,'walkthrough');
 const heading=el('h3','Worked example'),choice=el('button','Switch example','chip');
 const controls=el('div',undefined,'walk-controls'),back=el('button','Previous step'),forward=el('button','Next step');
 const content=el('div');content.setAttribute('aria-live','polite');
 let index=0, alternate=false;
 function draw(){
   const steps=trace(chapter,alternate),[title,value,explanation]=steps[index];
   content.replaceChildren(el('small','STEP '+(index+1)+' / '+steps.length),el('h4',title),el('code',value),el('p',explanation));
   back.disabled=index===0;forward.disabled=index===steps.length-1;
 }
 choice.onclick=()=>{alternate=!alternate;index=0;draw();};
 back.onclick=()=>{index--;draw();};forward.onclick=()=>{index++;draw();};
 controls.append(back,forward);box.append(heading,choice,content,controls);$('lesson').append(box);draw();
}
let temperature=1;
function setup(){
 document.body.style.setProperty('--tint',['#ded4ff','#ffdbb0','#b6edda','#fec8dd','#c2e6ff','#f4e69a','#ffccd2','#c9dfaf'][chapter]);
 const data=lessons[chapter]; $('title').textContent=data[0];$('intro').textContent=data[1];
 $('chapter').textContent='CHAPTER '+String(chapter+1).padStart(2,'0')+' / '+String(lessons.length).padStart(2,'0');
 $('labtitle').textContent=data[2];$('lesson').replaceChildren(el('h2','The idea'),el('p',data[3]));
 $('diagram').replaceChildren(diagram(chapter));
 addWalkthrough();
 const check=el('details');check.append(el('summary',data[4]),el('p',data[5]));$('lesson').append(check);
 const [topic, ...paragraphs] = deepDives[data[6][0]];
 const dive = el('details', undefined, 'deep-dive');
 dive.append(el('summary', 'Deep dive · '+topic));
 for (const paragraph of paragraphs) dive.append(el('p', paragraph));
 $('lesson').append(dive);
 if(chapter===5){
   const note=el('details',undefined,'deep-dive');
   note.append(el('summary','Reasoning explanations and execution traces'),el('p','A language model can generate a step-by-step explanation, often called a chain of thought. Each sentence is generated text and can contain a persuasive arithmetic or logic error. In an application, ask for a checkable result such as an equation, a cited passage, or a test case.'),el('p','Try checking the one-pass weight update in the deep dive against the output matrix. The lab records values calculated by executable code. That gives you an independent way to verify the explanation.'));
   $('lesson').append(note);
 }
 const launch=el('button','Open workbench','run');launch.onclick=()=>{showTab('lab');$('lab').scrollIntoView({block:'start'});};$('lesson').append(launch,chapterResources(chapter));
 $('step').textContent=(chapter+1)+' OF '+lessons.length;$('next').textContent=chapter===lessons.length-1?'Back to tokenizer':'Next · '+lessons[chapter+1][0];
 [...$('nav').children].forEach((b,i)=>b.classList.toggle('active',i===chapter));
 const inputs=$('inputs');inputs.replaceChildren();
 function control(name,node,id){const label=el('label',name);label.htmlFor=id;node.id=id;inputs.append(label,node);}
 function slider(name,value,max,id,change){const s=el('input');s.type='range';s.min=0;s.max=max;s.value=value;control(name+' · '+value,s,id);s.oninput=()=>{change(+s.value);s.previousSibling.textContent=name+' · '+s.value;render();};}
 if(chapter===1){slider('Source A power',power,8,'power',v=>power=v);}
 {
 const select=el('select');for(const [k,v] of Object.entries(books)){const o=el('option',v);o.value=k;select.append(o);}select.value=book;control('Story',select,'book');
 select.onchange=()=>{book=select.value;passage=excerpt();position=0;setup();};
 const area=el('textarea');area.value=passage;area.maxLength=800;control('Story excerpt · first 32 tokens used',area,'passage');area.oninput=()=>{passage=area.value;position=0;$('output').replaceChildren(el('p','Run the edited excerpt to update the result.'));};
 if(chapter===6)slider('Temperature in tenths',temperature*10,30,'temperature',v=>temperature=v/10);
 if(chapter===6)$('temperature').min=1;
 if(chapter>=3 && chapter<=5)slider('Training passes',rounds,12,'rounds',v=>rounds=v);
 }
 render();showTab(tab);
}
function grid(rows,cols,values){const scroll=el('div',undefined,'scroll');const table=el('table');const head=el('tr');head.append(el('th',''));cols.forEach(c=>head.append(el('th',c)));table.append(head);
 rows.forEach((name,i)=>{const tr=el('tr');tr.append(el('th',name));cols.forEach((_,j)=>{const v=values[i]?.[j];const cell=el('td',v===undefined?'—':Number.isInteger(v)?v:v.toFixed(2));cell.style.background=v===undefined?'transparent':'rgba(100,205,153,'+(0.09+0.46*Math.min(Math.abs(v),1))+')';tr.append(cell);});table.append(tr);});scroll.append(table);return scroll;}
function bars(names,weights){const box=el('div');names.map((name,i)=>[name,weights[i]]).sort((a,b)=>b[1]-a[1]).slice(0,6).forEach(([name,w])=>{const row=el('div',undefined,'bar'),track=el('div',undefined,'track'),fill=el('div',undefined,'fill');fill.style.width=w*100+'%';track.append(fill);row.append(el('span',name),track,el('span',(w*100).toFixed(1)+'%'));box.append(row);});return box;}
function render(){const out=$('output');out.replaceChildren();
 if(chapter===1){const r=matrix.run(power);out.append(grid(['A','B'],['Receiver 1','Receiver 2'],r.weights),el('p',power+' × 2 + 1 × 1 = '+r.output[0]+'　•　'+power+' × 1 + 1 × 3 = '+r.output[1]));}
 const text=tok.words(passage).slice(0,32).join(' ');const {tokens,ids,vocabulary}=tok.run(text);if(!tokens.length){out.append(el('p','Enter a few words to run the lab.'));return;}
 position=Math.min(position,tokens.length-1);
 {const sel=el('select');const lab=el('label','Inspect a position');lab.htmlFor='position';sel.id='position';tokens.forEach((w,i)=>{const o=el('option',i+' · '+w);o.value=i;sel.append(o);});sel.value=position;sel.onchange=()=>{position=+sel.value;render();$('position').focus();};out.append(lab,sel);}
 const model=predict(chapter,text,position,rounds,temperature);
 const mini=el('section',undefined,'mini-model');
 const sample=el('button','Sample next token','chip'),answer=el('output');
 function draw(){
   let ticket=Math.random();
   let index=model.probabilities.findIndex(p=>(ticket-=p)<0);
   if(index<0)index=model.probabilities.findLastIndex(p=>p>0);
   answer.textContent=tokens[position]+' → '+model.vocabulary[index];
 }
 sample.onclick=draw;draw();
 mini.append(el('h3','Test the next-token model'),el('p',chapter===7?'Weights use only the training prefix. Compare predictions at test positions with the actual next token.':chapter>=3&&chapter<=5?'Fit an output matrix to the story, then sample from the predicted shares at the selected position.':'The selected token activates its transition row. A missing row uses the story’s training frequencies.'),sample,answer,bars(model.vocabulary,model.probabilities));
 const weights=el('details');weights.append(el('summary',model.label),grid(model.rows,model.vocabulary,model.matrix));mini.append(weights);out.append(mini);
 if(chapter===0){out.append(el('p',tokens.length+' tokens · '+vocabulary.length+' vocabulary entries'));const group=el('div',undefined,'tokens');tokens.forEach((w,i)=>{const chip=el('span',w,'token');chip.style.borderColor='hsl('+((ids[i]*43+110)%360)+' 33% 52%)';chip.append(el('small','ID '+ids[i]));group.append(chip);});out.append(group);}
 if(chapter===2){const r=bigram.run(text,position);out.append(el('p','Next word after “'+tokens[position]+'”'),bars(vocabulary,r.probabilities),el('p','Transition counts · rows lead to columns'),grid(vocabulary,vocabulary,r.counts));}
 if(chapter===3)out.append(grid(tokens,['Word 1','Word 2','Position 1','Position 2'],embedding.run(text)));
 if(chapter===4){const r=attention.run(text);out.append(el('p','Connections from position '+position+' to visible positions'),bars(tokens.slice(0,position+1).map((w,i)=>i+' · '+w),r.weights[position]),el('p','Attention matrix · dashes mark future positions'),grid(tokens,tokens,r.weights));}
 if(chapter===5){const r=transformer.run(text,position,rounds);out.append(el('p','Top next-word predictions'),bars(vocabulary,r.probabilities),el('p','Learned output matrix · coordinates × vocabulary'),grid(['1','2','3','4'],vocabulary,r.head));}
 if(chapter===6){const r=decode(text,position,temperature);out.append(el('p','Temperature '+temperature+' · fixed draw 0.5'),bars(r.vocabulary,r.adjusted),el('p',r.word?'Sampled token · '+r.word:'No successor observed at this position.'));}
 if(chapter===7){const r=evaluate(text);if(!r.trials.length){out.append(el('p','Enter at least two tokens to create a test suffix.'));return;}
 const score=r.trials.filter(t=>t.predicted===t.actual).length;
 out.append(el('p',r.split+' training tokens · '+r.trials.length+' test tokens'),el('p','Model: '+score+'/'+r.trials.length+' correct. Baseline (“'+r.baseline+'”): '+r.trials.filter(t=>t.actual===r.baseline).length+'/'+r.trials.length+'.'));
 for(const t of r.trials)out.append(el('div',t.context+' → guessed '+t.predicted+' · actual '+t.actual));
 }

}
let sourceRequest=0;
function files(){const list=$('filelist');list.replaceChildren();const paths=[...new Set([...lessons[chapter][6],'mini-model','prediction-head','tokenizer','bigram','matrix','embedding','attention','transformer'].map(n=>'chapters/'+n+'.mjs')),book+'.txt'];for(const path of paths){const b=el('button',path.split('/').pop(),'chip');list.append(b);b.onclick=async()=>{const req=++sourceRequest;[...list.children].forEach(x=>x.classList.toggle('active',x===b));const r=await fetch(path);const code=await r.text();if(req===sourceRequest)$('source').textContent=r.ok?code:'Unable to load source.';};}list.firstChild.click();}
function showTab(t){tab=t;document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$('lesson').hidden=t!=='lesson';$('lab').hidden=t!=='lab';$('files').hidden=t!=='files';if(t==='files')files();}
function navigate(i){location.hash='chapter-'+(i+1);}
function route(){chapter=Math.min(lessons.length-1,Math.max(0,Number(location.hash.match(/^#chapter-([1-8])$/)?.[1]||1)-1));tab='lesson';position=0;setup();$('picker').open=false;window.scrollTo(0,0);}
lessons.forEach((l,i)=>{const b=el('button');b.append(el('small',String(i+1).padStart(2,'0')),el('span',l[0]));b.onclick=()=>{$('picker').open=false;navigate(i);};$('nav').append(b);});
$('run').onclick=render;$('next').onclick=()=>navigate((chapter+1)%lessons.length);document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));window.onhashchange=route;initPath(lessons.map(l=>l[0]),navigate);route();
