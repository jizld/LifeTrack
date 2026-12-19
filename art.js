const paths={
Today:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
Trends:'<path d="M4 19V9m5 10V4m6 15v-6m5 6V7" stroke-width="2.4"/>',
History:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h1m3 0h1m3 0h1m-9 3h1m3 0h1"/>',
Awards:'<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3q0 7 5 6m9-6h4q0 7-5 6m-4 3v5m-4 1h8"/>',
Wrapped:'<path d="M10 4Q10 12 2 13Q10 14 10 22Q11 14 18 13Q11 12 10 4zM19 2v6m-3-3h6m-3 13v4m-2-2h4"/>',
gear:'<path d="m9.6 2-.7 2.5-2 .9-2.4-.6-2.1 3.8 1.7 1.8v3.2l-1.7 1.8 2.1 3.8 2.4-.6 2 .9.7 2.5h4.8l.7-2.5 2-.9 2.4.6 2.1-3.8-1.7-1.8v-3.2l1.7-1.8-2.1-3.8-2.4.6-2-.9-.7-2.5z"/><circle cx="12" cy="12" r="3.4"/>',
plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M6 18 18 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
sliders:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
moon:'<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/><path d="M17 2v7m-3.5-3.5h7"/>',
flame:'<path fill="#ff905e" stroke="none" d="M11 1Q21 8 20 15A8 8 0 0 1 4 15Q3 11 8 7Q7 11 10 11Q14 9 11 1"/><path fill="#ffda88" stroke="none" d="M12 12Q19 20 12 22Q6 21 12 12"/>',
pencil:'<path d="m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4"/>',
check:'<path d="m4 12 5 5L20 6"/>',
prev:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>'}
const ico=(k,w=20)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k]}</svg>`
let artCount=0;function art(k){
 const id='a'+k+(++artCount)+'x',gradients=[]
 function g(a,b,c,d=false){
 let name=id+gradients.length
 gradients.push(`<linearGradient id="${name}" x2="${d?0:1}" y2="${d?1:0}"><stop stop-color="#${a}"/><stop offset=".52" stop-color="#${b}"/><stop offset="1" stop-color="#${c}"/></linearGradient>`)
 return 'url(#'+name+')'
 }
 let s=''
 if(k=='coffee')s=`<g transform="rotate(11 50 50)">
 <path d="M21 23H79L71 86Q50 94 29 86Z" fill="${g('fff6dc','ffe8bf','ddad89')}"/>
 <path d="M23 38Q50 44 77 38L73 73Q50 79 27 73Z" fill="${g('ffbb63','ea8939','a84726')}"/>
 <g transform="rotate(25 50 57)" fill="#65331d"><path d="M49 46C37 46 39 66 50 68C41 59 55 55 49 46M51 46C59 55 45 61 52 68C62 66 61 47 51 46"/></g>
 <path d="M21 19L24 11Q50 4 76 11L79 20Z" fill="${g('875342','5d3026','2c191a')}"/><rect x="16" y="17" width="68" height="12" rx="5" fill="${g('995c41','643628','351a19')}"/><path d="M20 19H75" stroke="#ba7a55" stroke-width="1.8" opacity=".7"/></g>`
 if(k=='study')s=[['505cd9','353d98',28],['509af6','2852b7',14],['7accff','4176ea',0]].map(([a,b,y])=>`<g transform="translate(0 ${y})"><path d="M10 33L57 15L93 31V47L46 66L10 50Q3 41 10 33" fill="#${b}"/><path d="M46 53L91 35V44L46 62Z" fill="${g('fafaff','c4d8ff','95a8e2',true)}"/><path d="M10 33L57 14L94 31L46 51Z" fill="${g(a,a,b)}"/><path d="M10 33L46 51V65L10 49Q3 40 10 33" fill="${g(a,b,b,true)}"/><path d="M16 37V49m5-10v12" stroke="#c5dfff" stroke-width="2" opacity=".6"/></g>`).join('')
 if(k=='exercise')s=`<g transform="rotate(-35 50 50)"><rect x="0" y="42" width="100" height="16" rx="6" fill="${g('e3fff7','9cd8d4','448885',true)}"/>`+[0,1].map(i=>`<g transform="translate(${100*i} 0) scale(${1-2*i} 1)"><rect x="7" y="28" width="17" height="44" rx="7" fill="${g('7dfadb','21bd9b','076356',true)}"/><rect x="18" y="19" width="17" height="62" rx="7" fill="${g('a3ffe5','39d9ad','098572',true)}"/><rect x="28" y="21" width="7" height="58" rx="4" fill="#166958" opacity=".4"/><path d="M21 26H30" stroke="#bdffea" stroke-width="3" stroke-linecap="round"/></g>`).join('')+'</g>'
 if(k=='game')s=`<g transform="rotate(10 50 50)"><path d="M9 45Q13 19 34 23Q50 28 66 23Q87 19 92 46L96 67Q96 88 81 81L67 68H33L19 81Q2 89 4 66Z" fill="#5739a4"/><path d="M9 40Q14 16 34 20Q50 25 66 20Q86 16 91 42L95 63Q95 84 81 76L67 63H33L19 76Q3 83 5 63Z" fill="${g('e8d4ff','b298ff','8254e1',true)}"/><path d="M27 34v17m-8-8h16" stroke="#34255d" stroke-width="6" stroke-linecap="round"/><circle cx="72" cy="34" r="4" fill="#6444ab"/><circle cx="81" cy="43" r="4" fill="#fc76a4"/><circle cx="63" cy="43" r="4" fill="#51338f"/><circle cx="72" cy="52" r="4" fill="#543094"/><path d="M43 54h1m10 0h1" stroke="#453178" stroke-width="7" stroke-linecap="round"/></g>`
 if(k=='work')s=`<g transform="rotate(-9 50 50)"><rect x="35" y="15" width="31" height="25" rx="7" fill="none" stroke="#e97979" stroke-width="8"/><rect x="8" y="28" width="86" height="58" rx="11" fill="${g('ff8f8f','e45065','962d50')}"/><rect x="7" y="27" width="83" height="56" rx="10" fill="${g('ff9b98','fb6b75','e04962',true)}"/><path d="M7 39Q7 27 18 27H79Q90 27 90 40V53Q50 72 7 53Z" fill="#bd414e"/><path d="M7 36Q7 25 18 25H79Q90 25 90 37V50Q50 68 7 50Z" fill="${g('ffb3a1','ff827b','fa6c74',true)}"/><rect x="42" y="51" width="14" height="15" rx="4" fill="${g('fff3cb','ffda79','ec9832',true)}"/></g>`
 return `<svg class="art" aria-hidden="true" viewBox="0 0 100 100"><defs>${gradients.join('')}</defs>${s}</svg>`
}
