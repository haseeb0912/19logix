/* 19logiX Assistant: verified public facts + the real server-side Gemini gateway. */
(() => {
  'use strict';
  const launcher = document.getElementById('lxAiLauncher');
  if (!launcher) return;
  const KEY = 'logix_ai_session_v12';
  let history = [], dialog, messages, form, input, sendButton, status, knowledge;
  let busy = false, lastSend = 0, mounted = false, followLatest = true;
  const $ = id => document.getElementById(id);
  const uid = () => globalThis.crypto?.randomUUID?.() || 'visit-' + Date.now();
  let visitorId = uid();
  try {
    // Retire only this widget's prior caches, which contained outdated company facts.
    Object.keys(sessionStorage).filter(k => k.startsWith('logix_ai_session_') && k !== KEY).forEach(k => sessionStorage.removeItem(k));
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (saved && Array.isArray(saved.history)) {
      history = saved.history.filter(m => m && ['user','assistant'].includes(m.role) && typeof m.content === 'string')
        .slice(-30).map(m => ({role:m.role,content:m.content.slice(0,12000),source:typeof m.source==='string'?m.source:'conversation'}));
      if (typeof saved.visitorId === 'string') visitorId = saved.visitorId.slice(0,80);
    }
  } catch (_) {}
  function save() {try {sessionStorage.setItem(KEY, JSON.stringify({history:history.slice(-30),visitorId}));} catch (_) {}}
  function renderText(container, text) {
    // Untrusted model/user output only enters text nodes and vetted HTTPS links.
    // No HTML or Markdown parser can introduce executable markup.
    const chunks = String(text).split(/(```[\s\S]*?```)/g);
    for (const chunk of chunks) {
      if (chunk.startsWith('```') && chunk.endsWith('```')) {
        const pre=document.createElement('pre'),code=document.createElement('code');
        code.textContent=chunk.slice(3,-3).replace(/^\w+\n/,'');pre.append(code);container.append(pre);continue;
      }
      const lines=chunk.split('\n');
      lines.forEach((line,index)=>{
        const parts=line.split(/(https:\/\/[^\s<>"`]+|\*\*[^*]+\*\*)/g);
        parts.forEach(part=>{
          if(part.startsWith('**')&&part.endsWith('**')){const b=document.createElement('strong');b.textContent=part.slice(2,-2);container.append(b);}
          else if(part.startsWith('https://')){
            const clean=part.replace(/[.,;!?)]+$/,'');
            try {const u=new URL(clean);if(u.protocol!=='https:')throw new Error();const a=document.createElement('a');a.href=u.href;a.textContent=clean;a.target='_blank';a.rel='noopener noreferrer nofollow';container.append(a,document.createTextNode(part.slice(clean.length)));}
            catch(_){container.append(document.createTextNode(part));}
          }else container.append(document.createTextNode(part));
        });
        if(index<lines.length-1)container.append(document.createElement('br'));
      });
    }
  }
  function scroll(force=false) {if(force||followLatest)messages.scrollTo({top:messages.scrollHeight,behavior:'instant'});}
  function add(role, content, source='conversation', persist=true) {
    const node=document.createElement('div');node.className='ai-message '+role;
    const meta=document.createElement('small');
    meta.textContent=role==='user'?'You':source==='gemini'?'AI-generated · review important details':source==='verified_site'?'19logiX · website information':'19logiX Assistant';
    node.append(meta);const body=document.createElement('div');body.className='ai-message-text';renderText(body,content);node.append(body);
    if(role==='assistant'){
      const copy=document.createElement('button');copy.type='button';copy.className='ai-copy';copy.textContent='Copy response';
      copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(content);copy.textContent='Copied';}catch(_){copy.textContent='Select text to copy';}});node.append(copy);
    }
    messages.append(node);
    if(persist){history.push({role,content,source});history=history.slice(-30);save();}
    scroll();return node;
  }
  function starters() {
    const box=$('lxAiActions');box.replaceChildren();
    [['Our AI services','What AI engineering services do you offer?'],['Selected work','Show me your selected work.'],['Who leads 19logiX?','Who leads 19logiX?'],['Scope a project','scope']].forEach(([label,value])=>{
      const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>value==='scope'?showBrief():send(value));box.append(b);
    });
  }
  async function localAnswer(text) {
    const q=text.toLowerCase().trim();
    if(/^(hi|hello|hey|salam|assalam.*|aoa)[!. ]*$/.test(q))return 'Hello. I can explain our AI engineering services, walk through selected work or help you frame a project. What would you like to explore?';
    if(/\b(what time|current time|time in|time is it)\b/.test(q)){
      const zones=[['dubai','Asia/Dubai'],['pakistan','Asia/Karachi'],['karachi','Asia/Karachi'],['london','Europe/London'],['new york','America/New_York']];
      const zone=zones.find(([name])=>q.includes(name))?.[1]||Intl.DateTimeFormat().resolvedOptions().timeZone;
      return 'The browser-reported time in '+zone+' is '+new Intl.DateTimeFormat('en',{timeZone:zone,hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(new Date())+'.';
    }
    let data;try{data=knowledge||await window.logixKnowledge;knowledge=data;}catch(_){return null;}
    if(/\b(ceo|cto|leadership|who leads|who runs|founders?)\b/.test(q))return data.organization.leadership.map(x=>x.name+' — '+x.role).join('\n')+'\nhttps://19logix.com/about.html#leadership';
    if(/\b(price|pricing|cost|quote|budget)\b/.test(q))return data.faq.find(f=>f.question.includes('cost')).answer+' You can use “Prepare a brief” to share context for a real discussion.';
    if(/\b(clients?|customers?|offices?|certifications?|headquarters|headcount)\b/.test(q))return 'Client and employer identities are confidential. We do not publish unverified client names, endorsements, office claims, headcount or certifications. Explore the documented work at https://19logix.com/portfolio.html';
    if(q.includes('deepfake'))return data.research.summary+' '+data.research.note+'\nhttps://19logix.com/research-deepfake-detection.html';
    for(const c of data.case_studies){
      const match=q.includes(c.name.toLowerCase())||c.metrics.some(m=>q.includes(m.value.replace('≈','')))||(q.includes('guardrail')&&c.id==='enterprise-ai-research-assistant');
      if(match)return c.name+'\n'+c.summary+'\n'+c.metrics.map(m=>m.detail).join('\n')+'\n'+c.metric_note+'\nhttps://19logix.com/case-study-'+c.id+'.html';
    }
    if(/\b(portfolio|selected work|case studies|your (work|projects))\b/.test(q))return data.case_studies.map(c=>c.name+'\nhttps://19logix.com/case-study-'+c.id+'.html').join('\n\n')+'\n\nDeepfake Detection Research is a separate research item, not a client deployment.';
    if(/\b(services|what do you (build|do)|what can you build)\b/.test(q))return data.services.map(s=>s.name+' — '+s.summary).join('\n\n')+'\nhttps://19logix.com/services.html';
    return null;
  }
  async function send(value) {
    const text=String(value??'').trim();if(!text||busy)return;
    if(text.length>4000){status.textContent='Please keep each message under 4,000 characters.';return;}
    if(Date.now()-lastSend<900){status.textContent='Please wait a moment before the next message.';return;}
    lastSend=Date.now();busy=true;sendButton.disabled=true;input.value='';status.textContent='';followLatest=true;
    add('user',text);const pending=document.createElement('div');pending.className='ai-message assistant';pending.textContent='Thinking…';pending.setAttribute('role','status');messages.append(pending);scroll(true);
    let timer;
    try{
      const local=await localAnswer(text);
      if(local){pending.remove();add('assistant',local,'verified_site');return;}
      const controller=new AbortController();timer=setTimeout(()=>controller.abort(),32000);
      const response=await fetch('api/chat.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,history:history.slice(-12).map(({role,content})=>({role,content})),visitor_id:visitorId,page_title:document.title}),signal:controller.signal});
      const data=await response.json().catch(()=>({}));
      if(!response.ok||typeof data.reply!=='string'){const error=new Error(data.error||'Service unavailable');error.status=response.status;throw error;}
      pending.remove();add('assistant',data.reply,data.source==='gemini'?'gemini':'verified_site');
    }catch(error){
      pending.remove();let message;
      if(!navigator.onLine||error.name==='AbortError')message='The connection is offline or timed out. Your conversation is still here. Please try again when the connection is available.';
      else if(error.status===429)message='The assistant is at its request limit. Please wait before trying again. You can still browse our services and selected work.';
      else if(error.status===503)message='Live AI is not connected or is temporarily unavailable. I can still share verified company information. For project advice, contact https://19logix.com/contact.html';
      else message='I could not confirm an AI response. Please try again or contact https://19logix.com/contact.html';
      add('assistant',message,'service_notice');
    }finally{clearTimeout(timer);busy=false;sendButton.disabled=false;input.focus();}
  }
  function showBrief() {
    if(busy)return;
    if($('lxAiLead')){$('lxLeadName').focus();return;}
    const wrap=document.createElement('form');wrap.id='lxAiLead';wrap.className='ai-lead';wrap.noValidate=true;
    wrap.innerHTML='<h3>Review your project brief</h3><p>Share only what you want the team to receive. Do not include sensitive data. Nothing is emailed until you confirm below.</p><label for="lxLeadName">Your name *</label><input id="lxLeadName" autocomplete="name" maxlength="160" required><label for="lxLeadEmail">Email *</label><input id="lxLeadEmail" type="email" autocomplete="email" maxlength="220" required><label for="lxLeadCompany">Company (optional)</label><input id="lxLeadCompany" autocomplete="organization" maxlength="160"><label for="lxLeadProject">Project summary *</label><textarea id="lxLeadProject" maxlength="6000" required></textarea><details><summary>Review the conversation being shared</summary><pre id="lxLeadTranscript"></pre></details><label class="consent" for="lxLeadConsent"><input id="lxLeadConsent" type="checkbox" required><span>I agree to send these details, the edited summary and the displayed conversation to hello@19logix.com so the team can respond.</span></label><p id="lxLeadError" class="field-error" role="alert"></p><button class="btn" id="lxLeadSend" type="submit">Send this brief</button> <button class="ai-copy" type="button" id="lxLeadCancel">Cancel</button>';
    const userText=history.filter(m=>m.role==='user').map(m=>m.content).join('\n');
    const transcript=history.map(m=>(m.role==='user'?'Visitor: ':'Assistant: ')+m.content).join('\n\n');
    messages.append(wrap);
    $('lxLeadProject').value=userText?('Business context shared so far:\n'+userText+'\n\nIntended users:\nData and integrations:\nConstraints or target timing:').slice(0,6000):'Business problem:\nIntended users:\nData sources and integrations:\nSecurity or operational constraints:\nTarget timing (optional):';
    $('lxLeadTranscript').textContent=transcript||'No conversation messages yet.';
    $('lxLeadCancel').addEventListener('click',()=>{wrap.remove();input.focus();});
    let sharing=false;
    wrap.addEventListener('submit',async event=>{
      event.preventDefault();if(sharing)return;const err=$('lxLeadError');err.textContent='';
      if(!$('lxLeadName').value.trim()||!$('lxLeadEmail').validity.valid||!$('lxLeadEmail').value.trim()){err.textContent='Please enter your name and a valid email.';$('lxLeadName').focus();return;}
      if(!$('lxLeadProject').value.trim()){err.textContent='Please add a brief summary.';$('lxLeadProject').focus();return;}
      if(!$('lxLeadConsent').checked){err.textContent='Please confirm consent before sharing.';$('lxLeadConsent').focus();return;}
      sharing=true;const button=$('lxLeadSend');button.disabled=true;button.textContent='Sending…';let timer;
      try{
        const controller=new AbortController();timer=setTimeout(()=>controller.abort(),20000);
        const res=await fetch('api/conversation-email.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true,name:$('lxLeadName').value.trim(),email:$('lxLeadEmail').value.trim(),company:$('lxLeadCompany').value.trim(),project:$('lxLeadProject').value.trim(),transcript:transcript||'The visitor opened a project brief without a prior conversation.'}),signal:controller.signal});
        const data=await res.json().catch(()=>({}));if(!res.ok||data.ok!==true){const failure=new Error();failure.status=res.status;throw failure;}
        wrap.remove();add('assistant','The mail service accepted your brief and the conversation you reviewed. Final inbox delivery is not independently confirmed. You can also contact hello@19logix.com.','service_notice');
      }catch(error){err.textContent=error.status===429?'Too many submissions. Please wait, or email hello@19logix.com.':'We could not confirm delivery. Your details remain here; retry or contact hello@19logix.com.';button.disabled=false;button.textContent='Send this brief';}
      finally{clearTimeout(timer);sharing=false;}
    });
    followLatest=true;scroll(true);$('lxLeadName').focus();
  }
  function mount() {
    if(mounted)return;mounted=true;
    dialog=document.createElement('dialog');dialog.id='lxAiWindow';dialog.className='ai-dialog';dialog.setAttribute('aria-labelledby','lxAiTitle');
    dialog.innerHTML='<div class="ai-shell"><header class="ai-head"><span class="assistant-symbol" aria-hidden="true">✳</span><div><h2 id="lxAiTitle">19logiX AI Assistant</h2><p>Company knowledge & project thinking</p></div><button id="lxAiClose" type="button" aria-label="Close assistant">×</button></header><div class="ai-privacy">General AI questions may be processed by Google. Do not share sensitive data. <a href="privacy.html">Privacy</a></div><div id="lxAiResetConfirm" class="ai-reset" hidden><p>Clear this tab’s conversation? This cannot be undone.</p><button type="button" id="lxAiResetYes">Clear conversation</button><button type="button" id="lxAiResetNo">Keep it</button></div><div id="lxAiMessages" class="ai-messages" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions"></div><button id="lxAiJump" class="ai-jump" type="button" hidden>↓ Latest response</button><div id="lxAiActions" class="ai-chips" aria-label="Suggested questions"></div><p id="lxAiStatus" class="ai-status" role="status"></p><div class="ai-compose"><form id="lxAiForm" class="ai-form"><label class="sr-only" for="lxAiInput">Your message</label><textarea id="lxAiInput" maxlength="4000" rows="1" placeholder="Ask about a service or an idea…"></textarea><button id="lxAiSend" type="submit" aria-label="Send message">↑</button></form><div class="ai-toolbar"><button type="button" id="lxAiBrief">Prepare a brief</button><button type="button" id="lxAiClear">Reset conversation</button></div></div></div>';
    document.body.append(dialog);messages=$('lxAiMessages');form=$('lxAiForm');input=$('lxAiInput');sendButton=$('lxAiSend');status=$('lxAiStatus');
    $('lxAiClose').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{launcher.hidden=false;launcher.setAttribute('aria-expanded','false');launcher.focus();});
    dialog.addEventListener('keydown',event=>{
      if(event.key!=='Tab')return;
      const items=[...dialog.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(node=>node.getClientRects().length&&!node.closest('[hidden]'));
      const first=items[0],last=items[items.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
    });
    form.addEventListener('submit',e=>{e.preventDefault();send(input.value);});
    input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send(input.value);}});
    messages.addEventListener('scroll',()=>{followLatest=messages.scrollHeight-messages.scrollTop-messages.clientHeight<70;$('lxAiJump').hidden=followLatest;},{passive:true});
    $('lxAiJump').addEventListener('click',()=>{followLatest=true;scroll(true);});
    $('lxAiBrief').addEventListener('click',showBrief);
    $('lxAiClear').addEventListener('click',()=>{if(busy)return;$('lxAiResetConfirm').hidden=false;$('lxAiResetYes').focus();});
    $('lxAiResetNo').addEventListener('click',()=>{$('lxAiResetConfirm').hidden=true;input.focus();});
    $('lxAiResetYes').addEventListener('click',()=>{history=[];visitorId=uid();save();messages.replaceChildren();$('lxAiResetConfirm').hidden=true;welcome();input.focus();});
    if(history.length)history.forEach(m=>add(m.role,m.content,m.source,false));else welcome();
    starters();
  }
  function welcome(){add('assistant','Hello. Explore our AI engineering services, ask about selected work, or tell me what you are trying to improve. Basic company answers come from this website; other questions use live AI when available.','conversation',false);}
  launcher.addEventListener('click',()=>{mount();dialog.showModal();launcher.setAttribute('aria-expanded','true');launcher.hidden=true;scroll(true);input.focus();});
})();
