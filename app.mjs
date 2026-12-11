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
 ['Transformer','Fit a prediction layer on top of a small causal transformer block.','Train the prediction head','The block mixes earlier vectors with attention, adds each original vector back, and rescales the coordinates. A two-layer network reshapes each row, keeping positive hidden values. A final matrix scores the possible next words. Training nudges its weights toward the actual next token.','Compare zero training passes with eight. What changes?','The zero-filled output matrix gives every word equal probability at first. Repeated passes fit the next words in this excerpt. Attention and the internal block weights stay fixed in this teaching model.',['transformer','attention','embedding','matrix','tokenizer']]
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
function setup(){
 const data=lessons[chapter]; $('title').textContent=data[0];$('intro').textContent=data[1];
 $('chapter').textContent='CHAPTER '+String(chapter+1).padStart(2,'0')+' / 06';
 $('labtitle').textContent=data[2];$('lesson').replaceChildren(el('h2','The idea'),el('p',data[3]));
 const check=el('details');check.append(el('summary',data[4]),el('p',data[5]));$('lesson').append(check);
 const [topic, ...paragraphs] = deepDives[data[6][0]];
 const dive = el('details', undefined, 'deep-dive');
 dive.append(el('summary', 'Deep dive · '+topic));
 for (const paragraph of paragraphs) dive.append(el('p', paragraph));
 $('lesson').append(dive);
 $('step').textContent=(chapter+1)+' OF 6';$('next').textContent=chapter===5?'Back to tokenizer':'Next · '+lessons[chapter+1][0];
 [...$('nav').children].forEach((b,i)=>b.classList.toggle('active',i===chapter));
 const inputs=$('inputs');inputs.replaceChildren();
 function control(name,node,id){const label=el('label',name);label.htmlFor=id;node.id=id;inputs.append(label,node);}
 function slider(name,value,max,id,change){const s=el('input');s.type='range';s.min=0;s.max=max;s.value=value;control(name+' · '+value,s,id);s.oninput=()=>{change(+s.value);s.previousSibling.textContent=name+' · '+s.value;render();};}
 if(chapter===1){slider('Source A power',power,8,'power',v=>power=v);}
 else {
 const select=el('select');for(const [k,v] of Object.entries(books)){const o=el('option',v);o.value=k;select.append(o);}select.value=book;control('Story',select,'book');
 select.onchange=()=>{book=select.value;passage=excerpt();position=0;setup();};
 const area=el('textarea');area.value=passage;area.maxLength=800;control('Story excerpt · first 32 tokens used',area,'passage');area.oninput=()=>{passage=area.value;position=0;$('output').replaceChildren(el('p','Run the edited excerpt to update the result.'));};
 if(chapter===5)slider('Training passes',rounds,12,'rounds',v=>rounds=v);
 }
 render();showTab(tab);
}
function grid(rows,cols,values){const scroll=el('div',undefined,'scroll');const table=el('table');const head=el('tr');head.append(el('th',''));cols.forEach(c=>head.append(el('th',c)));table.append(head);
 rows.forEach((name,i)=>{const tr=el('tr');tr.append(el('th',name));cols.forEach((_,j)=>{const v=values[i]?.[j];const cell=el('td',v===undefined?'—':Number.isInteger(v)?v:v.toFixed(2));cell.style.background=v===undefined?'transparent':'rgba(100,205,153,'+(0.09+0.46*Math.min(Math.abs(v),1))+')';tr.append(cell);});table.append(tr);});scroll.append(table);return scroll;}
function bars(names,weights){const box=el('div');names.map((name,i)=>[name,weights[i]]).sort((a,b)=>b[1]-a[1]).slice(0,6).forEach(([name,w])=>{const row=el('div',undefined,'bar'),track=el('div',undefined,'track'),fill=el('div',undefined,'fill');fill.style.width=w*100+'%';track.append(fill);row.append(el('span',name),track,el('span',(w*100).toFixed(1)+'%'));box.append(row);});return box;}
function render(){const out=$('output');out.replaceChildren();
 if(chapter===1){const r=matrix.run(power);out.append(grid(['A','B'],['Receiver 1','Receiver 2'],r.weights),el('p',power+' × 2 + 1 × 1 = '+r.output[0]+'　•　'+power+' × 1 + 1 × 3 = '+r.output[1]));return;}
 const text=tok.words(passage).slice(0,32).join(' ');const {tokens,ids,vocabulary}=tok.run(text);if(!tokens.length){out.append(el('p','Enter a few words to run the lab.'));return;}
 position=Math.min(position,tokens.length-1);
 if([2,4,5].includes(chapter)){const sel=el('select');const lab=el('label','Inspect a position');lab.htmlFor='position';sel.id='position';tokens.forEach((w,i)=>{const o=el('option',i+' · '+w);o.value=i;sel.append(o);});sel.value=position;sel.onchange=()=>{position=+sel.value;render();$('position').focus();};out.append(lab,sel);}
 if(chapter===0){out.append(el('p',tokens.length+' tokens · '+vocabulary.length+' vocabulary entries'));const group=el('div',undefined,'tokens');tokens.forEach((w,i)=>{const chip=el('span',w,'token');chip.style.borderColor='hsl('+((ids[i]*43+110)%360)+' 33% 52%)';chip.append(el('small','ID '+ids[i]));group.append(chip);});out.append(group);}
 if(chapter===2){const r=bigram.run(text,position);out.append(el('p','Next word after “'+tokens[position]+'”'),bars(vocabulary,r.probabilities),el('p','Transition counts · rows lead to columns'),grid(vocabulary,vocabulary,r.counts));}
 if(chapter===3)out.append(grid(tokens,['Word 1','Word 2','Position 1','Position 2'],embedding.run(text)));
 if(chapter===4){const r=attention.run(text);out.append(el('p','Connections from position '+position+' to visible positions'),bars(tokens.slice(0,position+1).map((w,i)=>i+' · '+w),r.weights[position]),el('p','Attention matrix · dashes mark future positions'),grid(tokens,tokens,r.weights));}
 if(chapter===5){const r=transformer.run(text,position,rounds);out.append(el('p','Top next-word predictions'),bars(vocabulary,r.probabilities),el('p','Learned output matrix · coordinates × vocabulary'),grid(['1','2','3','4'],vocabulary,r.head));}
}
let sourceRequest=0;
function files(){const list=$('filelist');list.replaceChildren();const paths=[...lessons[chapter][6].map(n=>'chapters/'+n+'.mjs'),book+'.txt'];for(const path of paths){const b=el('button',path.split('/').pop(),'chip');list.append(b);b.onclick=async()=>{const req=++sourceRequest;[...list.children].forEach(x=>x.classList.toggle('active',x===b));const r=await fetch(path);const code=await r.text();if(req===sourceRequest)$('source').textContent=r.ok?code:'Unable to load source.';};}list.firstChild.click();}
function showTab(t){tab=t;document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$('lesson').hidden=t!=='lesson';$('lab').hidden=t==='files';$('files').hidden=t!=='files';if(t==='files')files();}
function navigate(i){location.hash='chapter-'+(i+1);}
function route(){chapter=Math.min(5,Math.max(0,Number(location.hash.match(/^#chapter-([1-6])$/)?.[1]||1)-1));tab='lesson';position=0;setup();$('nav').children[chapter].scrollIntoView({block:'nearest',inline:'nearest'});window.scrollTo(0,0);}
lessons.forEach((l,i)=>{const b=el('button');b.append(el('small',String(i+1).padStart(2,'0')),el('span',l[0]));b.onclick=()=>navigate(i);$('nav').append(b);});
$('run').onclick=render;$('next').onclick=()=>navigate((chapter+1)%6);document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));window.onhashchange=route;route();
// Draw an orbital chart at the panel's native resolution.
function drawSky(){const canvas=$('sky'),w=canvas.clientWidth,h=canvas.clientHeight,scale=devicePixelRatio;
canvas.width=w*scale;canvas.height=h*scale;const c=canvas.getContext('2d');c.scale(scale,scale);
let seed=17;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647;}
for(let i=0;i<180;i++){const x=rand()*w,y=rand()*h;c.fillStyle='rgba(190,239,210,'+(rand()*.65)+')';c.fillRect(x,y,1.3,1.3);}
c.translate(w*.85,h*.53);c.rotate(-.27);const r=Math.min(w*.14,h*.43);
for(let k=1;k<=4;k++){c.strokeStyle='rgba(154,220,184,'+(.38/k)+')';c.beginPath();c.ellipse(0,0,r*(1.3+k*.32),r*(.43+k*.13),0,0,Math.PI*2);c.stroke();}
const g=c.createRadialGradient(-r*.45,-r*.55,0,0,0,r*1.35);g.addColorStop(0,'#def7bd');g.addColorStop(.24,'#9ccca1');g.addColorStop(.55,'#4e8d76');g.addColorStop(.82,'#173f3b');g.addColorStop(1,'#0e2426');
c.save();c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
for(let i=0;i<85;i++){let y=rand()*2*r-r;c.strokeStyle='rgba(20,66,56,'+(rand()*.26)+')';c.beginPath();c.moveTo(-r,y);c.bezierCurveTo(-r*.2,y+r*.25,r*.35,y-r*.1,r,y+r*.08);c.stroke();}
c.restore();for(let i=0;i<7;i++){c.strokeStyle='rgba(200,233,187,'+(.7-i*.08)+')';c.beginPath();c.ellipse(0,0,r*(1.6+i*.025),r*(.44+i*.012),0,0,Math.PI);c.stroke();}}
new ResizeObserver(drawSky).observe($('sky'));
