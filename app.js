const $=s=>document.querySelector(s), main=$('main'),dlg=$('dialog'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icons[el.dataset.i])
function stars(){let c=$('#sky'),g=c.getContext('2d'),w=c.width=innerWidth,h=c.height=innerHeight
for(let i=0;i<w*h/850;i++){let x=Math.random()*w,y=Math.random()*h,r=Math.random();g.fillStyle='rgba(255,230,205,'+r*.6+')';g.beginPath();g.arc(x,y,r*.95,0,7);g.fill();if(i%47===0){g.fillRect(x-4,y,8,.7);g.fillRect(x,y-4,.7,8)}}}
stars();window.onresize=stars
const art=`<div class="art"><svg viewBox="-300 -300 600 600" class="wheel" fill="none" stroke="#ebc996">
${[288,277,224,214].map(r=>'<circle r="'+r+'" opacity=".46"/>').join('')}
${Array.from({length:180},(_,i)=>'<path opacity=".55" transform="rotate('+i*2+')" d="M0 -277v'+(i%5?6:16)+'"/>').join('')}
${Array.from('♈♉♊♋♌♍♎♏♐♑♒♓', (a,i)=>'<text transform="rotate('+i*30+')" y="-237" text-anchor="middle" font-family="Segoe UI Symbol" font-size="24" stroke="none" fill="#f5d397">'+a+'</text>').join('')}
${[0,60,110,250,300].map(a=>'<path fill="#ffe7ad" transform="rotate('+a+') translate(0 -288)" d="M0 -19Q2 -2 13 0Q2 2 0 19Q-2 2 -13 0Q-2 -2 0 -19"/>').join('')}</svg>
<img class="card" alt="月亮" src="cards/m18.jpg"><img class="card r" alt="太阳" src="cards/m19.jpg"><img class="card c" alt="星星" src="cards/m17.jpg"><div class="caption">✦　韦特塔罗 · 78 张　✦</div></div>`
const topics=['情感关系','职业事业','自我成长'],examples=['最近我们联系变少了，我该怎样表达自己的需要？','我在考虑转岗，接下来一个月可以先做哪些准备？','我常因担心失败而拖延，怎样走出第一步？'],focus=['沟通和彼此的边界','机会与现实条件','内在需要与日常习惯'],actions=['找一次双方都方便的时机，用「我感到……我希望……」开场，再听听对方怎么说。','试着用一周做一个小项目，请一位了解这份工作的人评价成果。','给自己安排一次十分钟的小练习，结束后记录感受和阻力。']
let t=0,q='',picked=[],pool=[],phase=0,feedback='',result='',cloud={model:"kimi-k3.1-pro",base:"https://moonphase-tarot-861.steadythrush2.chatgpt.site/api"},cfg=cloud,profiles=[],task,filter=0
const positions=['当下状态','可能趋势','行动建议'],pic=c=>'<img class="'+(c.rev?'rev':'')+'" src="cards/'+c.img+'" alt="'+c.cn+'">',nameOf=c=>c.cn+' · '+(c.rev?'逆位':'正位')
function show(s,lib=false){main.innerHTML=s;$('#ask').classList.toggle('on',!lib);$('#guide').classList.toggle('on',lib);scrollTo(0,0)}
function modal(html){$('dialog section').innerHTML=html;dlg.showModal()}
function resume(){if(phase===2)reading();else if(phase===1)draw();else renderQuestion()}
function home(){task?.abort();phase=0;picked=[];feedback=result=q='';renderQuestion()}
function renderQuestion(){show(`<div class="hero"><div class="form"><div class="eyebrow">MOONPHASE TAROT</div><h1>此刻，你想问什么？</h1><p>静下心来，带着一个问题，探索可能的趋势与建议。</p>
<div class="topics">${topics.map((v,i)=>`<button class="${t===i?'on':''}" onclick="t=${i};renderQuestion()">${icons[['heart','briefcase-business','sprout'][i]]}${v}</button>`).join('')}</div>
<div class="box"><textarea aria-label="你的问题" maxlength="300" placeholder="例如，${examples[t]}" oninput="q=this.value;$('#count').textContent=q.length;$('#warning').hidden=true">${esc(q)}</textarea><div class="row"><button class="text" onclick="improve()">${icons['wand-sparkles']}帮我优化提问</button><small><span id="count">${q.length}</span> / 300</small></div></div>
<div hidden id="warning" class="gold">先写下你的困惑，或点击「帮我优化提问」。</div>
<button class="primary" onclick="start()">${icons.sparkles}开始抽牌</button><div class="note">三张牌阵　·　现状　/　趋势　/　建议</div><div id="privacy" class="note">${notice()}</div></div>${art}</div>`)}
function improve(){let v=q.trim(),s=v?'关于「'+v.slice(0,230)+'」，未来两周，我可以观察哪些与'+focus[t]+'有关的信号？我能先做什么？':examples[t]
modal(`<h2>把问题问得更清楚</h2><p>${v?'我听到你在意的是「'+esc(v)+'」。':'可以从最近发生的一件事说起。'} 试着补充具体情境、时间范围和你能影响的部分。</p><label>建议问法，可直接修改<textarea rows="5" id="better" maxlength="300">${esc(s)}</textarea></label><button class="primary" onclick="q=$('#better').value;dlg.close();renderQuestion()">采用这个问题</button>`)}
function start(){if(!q.trim()){$('#warning').hidden=false;$('textarea').focus();return}task?.abort();phase=1;picked=[];feedback=result='';shuffle()}
function shuffle(){pool=deck.filter(c=>!picked.some(p=>p.img===c.img)).map(c=>({...c,rev:Math.random()<.5}));for(let i=pool.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}draw()}
function spread(){return '<div class="spread">'+positions.map((v,i)=>picked[i]?`<button onclick="detail(${deck.findIndex(c=>c.img===picked[i].img)})">${pic(picked[i])}<small>${v}</small><br>${nameOf(picked[i])}</button>`:`<div><span class="back">✧</span>${v}</div>`).join('')+'</div>'}
function draw(){show(`<div class="panel center"><h2>凭直觉选出三张牌</h2><p style="overflow-wrap:anywhere">${esc(q)}</p>${spread()}<div class="row"><button class="outline" onclick="phase=0;renderQuestion()">修改问题</button><button class="outline" onclick="shuffle()">${icons.shuffle}重新洗牌</button></div><div class="pick">${pool.slice(0,16).map((_,i)=>`<button aria-label="选第${i+1}张" class="back" onclick="choose(${i},this)">☾</button>`).join('')}</div></div>`)}
function choose(i,b){if(b.disabled)return;b.disabled=true;picked.push(pool[i]);if(picked.length===3){phase=2;reading();if(cfg)askAI()}else $('.spread').outerHTML=spread()}
function detail(i){let c=deck[i];modal(`<div class="center"><h2>${c.cn}</h2><div style="max-width:150px;margin:auto">${pic(c)}</div>${c.name}</div><p>正位 · ${c.key}</p><p>逆位 · 留意「${c.key}」是否受到压抑或走向了极端。</p><p>可以尝试 · ${c.tip}。</p>`)}
function library(){show(`<div><h2>韦特塔罗 · 牌意图鉴</h2><div class="row">${['全部','大阿尔卡纳','圣杯','宝剑','权杖','星币'].map((s,i)=>`<button class="chip ${i===filter?'on':''}" onclick="filter=${i};library()">${s}</button>`).join('')}</div><div class="grid">${deck.map((c,i)=>filter&&filter!==(i<22?1:Math.floor((i-22)/14)+2)?'':`<button onclick="detail(${i})">${pic(c)}${c.cn}</button>`).join('')}</div></div>`,true)}
function credits(){modal('<h2>关于月相塔罗</h2><p>使用 Pamela Colman Smith 绘制的经典韦特塔罗。牌组数据与扫描图来自 <a href="https://github.com/metabismuth/tarot-json">tarot-json</a>（<a href="LICENSE.txt">MIT</a>），图标来自 <a href="https://github.com/lucide-icons/lucide">Lucide</a>（<a href="LUCIDE.txt">许可</a>）。</p><p>本地解读采用预写牌意和主题建议。默认使用 Kimi 云端解读。启用云端模型时，问题与反馈才会发送到指定接口。刷新页面会清除本次记录。</p>')}