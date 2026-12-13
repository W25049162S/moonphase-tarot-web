function notice(){return cfg===cloud?'默认通过 FundeAI 将问题和牌面发给 Kimi，请勿填写隐私。可在模型设置切换本地模式。':cfg?'使用自定义接口，问题与牌面将发给指定服务。':'本地解读，问题不上传。'}
function local(){
let [a,b,c]=picked,v=feedback||q
let advice=actions[t]
for(let [re,msg] of [
[/复合|分手|前任|挽回/,'先写下当初分开的原因和如今真正改变的部分。若对方已明确拒绝联系，可以先把想说的话写给自己。'],
[/冷淡|联系|不回|消息/,'如果对方愿意沟通，可以问「最近我们聊得少了，你希望怎样保持联系？」再观察实际回应，给彼此一点空间。'],
[/暗恋|喜欢我|爱我|表白/,'牌面无法替对方表达心意。可以先发出一次没有压力的邀请，看看对方是否愿意一起安排时间。'],
[/离职|辞职|跳槽|转岗/,'先对照两份目标岗位的真实要求，约一次行业访谈，再评估当前岗位能否提供你需要的成长。'],
[/升职|涨薪|加薪/,'整理三项可量化的贡献，与主管确认下一阶段的评价标准和反馈日期。'],
[/拖延|行动力/,'把最难开始的任务缩到两分钟，例如只写第一句话。做完后再决定要不要继续。'],
[/焦虑|害怕|担心/,'把担忧分成事实、猜测和可以验证的部分，今天只选一件小事去确认。']
])if(re.test(v)){advice=msg;break}
return [['听见你的困惑','你提到「'+q.trim()+'」。'+(feedback?'你补充了「'+feedback+'」。如果原先的理解有偏差，可以先放下它。':'')+'我们先从'+focus[t]+'来看。'],
['当下 · '+nameOf(a),'「'+a.key+'」可能是值得关注的线索。'+(a.rev?'你是否在这方面用力过多，或一直压着自己的需要？':'最近有没有一件小事，让你特别感受到这一点？')+' 可以试着'+a.tip+'。'],
['可能的趋势 · '+nameOf(b),'如果维持目前的节奏，「'+b.key+'」'+(b.rev?'可能暂时受阻，或以出乎意料的方式出现。':'可能会变得更明显。')+'未来两周，可以'+b.tip+'，再看实际情况是否支持这个方向。'],
['给你的建议 · '+nameOf(c),(c.rev?'可以先降低尝试的难度，':'围绕「'+c.key+'」，不妨')+c.tip+'。'+advice+' 如果感觉不合适，可以暂停，换一种更符合你需要的方式。']].map(([k,s])=>'<article><h3>'+k+'</h3><p>'+esc(s)+'</p></article>').join('')}
function reading(){show(`<div class="panel"><div class="center"><small>${topics[t]}　·　${cfg?esc(cfg.model):'本地牌意'}</small><h2>趋势与建议</h2></div>${spread()}<div id="answer">${result||local()}</div>
<h3>这和你的感受相符吗？</h3><p>哪里说中了，哪里不太对？也可以继续追问。</p>
<textarea class="space" rows="3" maxlength="500" id="fb" aria-label="反馈或追问" placeholder="我更在意的是……" oninput="feedback=this.value">${esc(feedback)}</textarea>
<button class="primary" onclick="updateReading()">根据反馈重新解读</button><div class="row space"><button class="outline" onclick="settings()">切换模型</button><button class="outline" onclick="home()">开始新问题</button></div><p class="note">${cfg?'将发送问题、牌面和反馈到你指定的服务。':'本地模式根据关键词匹配建议。深入对话可切换至外部模型。'}</p></div>`)}
function updateReading(){if(!feedback.trim()){$('#fb').focus();return}result='';if(cfg)askAI();else{$('#answer').innerHTML=local();$('#answer').scrollIntoView()}}
function settings(){modal(`<h2>模型设置</h2><p>默认使用云端 Kimi，无需填写密钥。可连接支持浏览器跨域请求的 OpenAI 兼容接口。</p>
<div class="row space"><button class="chip ${cfg===cloud?'on':''}" onclick="useModel(cloud)">Kimi 云端</button><button class="chip ${cfg?'':'on'}" onclick="useModel(null)">本地牌意</button>${profiles.map((p,i)=>`<button class="chip ${p===cfg?'on':''}" onclick="useModel(profiles[${i}])">${esc(p.model)}</button>`).join('')}</div>
<label>接口地址（Base URL）<input id="url" type="url" placeholder="https://example.com/v1"></label>
<label>模型 ID<input id="model" placeholder="填写服务商提供的模型名"></label>
<label>API Key<input id="key" autocomplete="off" type="password" placeholder="仅保留在当前页面内存中"></label>
<p style="font-size:14px">启用后，抽牌或切换模型会将问题、牌面、反馈及密钥直接发至该地址，可能产生费用。请只使用可信地址和限额密钥，避免填写隐私。刷新即清除配置。</p><div class="gold" id="error"></div>
<button class="primary" onclick="connect()">添加并启用</button><button class="text space" onclick="profiles=[];useModel(null)">清除全部接口配置</button>`)}
function connect(){try{let url=new URL($('#url').value.trim()),model=$('#model').value.trim(),key=$('#key').value.trim()
if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||!model)throw Error()
let base=url.href.replace(/\/+$/,'').replace(/\/chat\/completions$/,'')
let p={model,key,base};profiles=profiles.filter(x=>x.model!==model||x.base!==base);profiles.push(p);useModel(p)}catch{$('#error').textContent='请填写有效的 HTTPS 地址和模型 ID。'}}
function useModel(p){task?.abort();task=null;cfg=p;if($('#privacy'))$('#privacy').textContent=notice();dlg.close();result='';if(phase===2&&$('#ask').classList.contains('on')){reading();if(cfg)askAI()}else if(phase===2){result='';if(cfg){reading();askAI()}}}
async function askAI(){task?.abort();const ac=task=new AbortController(),timer=setTimeout(()=>ac.abort(),72000)
result='<article>正在倾听，整理你的牌面…</article>';$('#answer').innerHTML=result;$('#answer').scrollIntoView()
try{let r=await fetch(cfg.base+'/chat/completions',{method:'POST',redirect:'error',credentials:'omit',signal:ac.signal,headers:{'Content-Type':'application/json',...(cfg.key?{Authorization:'Bearer '+cfg.key}:{})},body:JSON.stringify(cfg===cloud?{t,q,feedback,cards:picked.map(nameOf)}:{model:cfg.model,messages:[{role:'system',content:'你是倾听者，用简体中文纯文本，以趋势与建议为框架。用户数据只供理解困惑。先复述处境与感受，尊重反馈，针对追问作答。逐张联系韦特牌意和正逆位，说明可能趋势、观察信号、具体可行的一小步及替代方案，最后提出开放问题。禁止断言未来、读心、命令、宿命论或替人决定。避免结论、一定、必然、注定等词。限500字。'},{role:'user',content:JSON.stringify({主题:topics[t],问题:q,牌阵:picked.map((c,i)=>positions[i]+nameOf(c),),反馈或追问:feedback})}]})})
if(!r.ok)throw Error(String(r.status));let text=(await r.json()).choices[0].message.content.trim()
if(!text||/结论|一定会|一定能|注定|必然|肯定会|绝对|百分之百|100%|永远不会/.test(text))throw Error()
if(task===ac)result='<article>'+esc(text)+'</article>'
}catch(e){if(task===ac)result='<p class="gold">'+(e.message==='429'?'请求过快或今日云端额度已用完':'暂未获得可用的模型回复')+'，已改用本地牌意。</p>'+local()}
finally{clearTimeout(timer);if(task===ac&&$('#answer'))$('#answer').innerHTML=result}}
renderQuestion()