// Chapter illustrations use native text so their labels remain accessible.
const figures=[
 ['TOKEN LOOKUP',['bell','rings','bell'],['0','1','0']],
 ['ROUTING WEIGHTS',['2A + B','A + 3B'],['Receiver 1','Receiver 2']],
 ['OBSERVED PAIRS',['bell → rings','bell → fades'],['2 / 3','1 / 3']],
 ['VECTOR COORDINATES',['word ID','position'],['sin · cos','sin · cos']],
 ['CAUSAL MASK',['● · ·','● ● ·','● ● ●'],['t = 0','t = 1','t = 2']],
 ['TRANSFORMER BLOCK',['Attention','Mix + add','Head'],['context','features','scores']],
 ['NEXT TOKEN',['rings','fades'],['67%','33%']],
 ['HELD-OUT SEQUENCE',['Train','Train','Test'],['fit','fit','score']]
];
export function diagram(chapter){
 const [caption,upper,lower]=figures[chapter];
 const container=document.createElement('figure');
 const title=document.createElement('figcaption');title.textContent=caption;container.append(title);
 const lanes=document.createElement('div');lanes.className='lanes';
 upper.forEach((value,i)=>{const lane=document.createElement('div');const a=document.createElement('strong');a.textContent=value;const b=document.createElement('span');b.textContent=lower[i];lane.append(a,b);lanes.append(lane);});
 container.append(lanes);return container;
}
