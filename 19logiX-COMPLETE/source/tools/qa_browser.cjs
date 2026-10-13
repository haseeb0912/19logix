const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'..'),base='http://127.0.0.1:8081';
const widths=[320,360,375,390,430,768,1024,1280,1440,1920];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Asia/Karachi'});
 const pages=Object.keys(JSON.parse(fs.readFileSync(root+'/qa/page-manifest.json'))),report={pages:[],flows:[],issues:[],consoleErrors:[]};
 try{
  const page=await context.newPage();
  page.on('pageerror',e=>report.consoleErrors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')report.consoleErrors.push(e.text());});
  for(const file of pages){
   const response=await page.goto(base+'/'+file,{waitUntil:'networkidle'});assert.equal(response.status(),200);
   await page.evaluate(()=>document.fonts.ready);
   const item={file,status:response.status(),viewports:[],axe:[]};
   await page.addScriptTag({path:fs.existsSync(root+'/tools/axe.min.js')?root+'/tools/axe.min.js':require.resolve('axe-core/axe.min.js')});
   const axe=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}}));
   item.axe=axe.violations.map(x=>({id:x.id,impact:x.impact,description:x.description,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary})).slice(0,8)}));
   if(item.axe.length)report.issues.push({file,type:'accessibility',violations:item.axe});
   for(const width of widths){
    await page.setViewportSize({width,height:width<700?844:1000});
    const layout=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,broken:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src'))}));
    item.viewports.push(layout);
    if(layout.scrollWidth>width+1||layout.broken.length)report.issues.push({file,type:'layout',...layout});
    if(width===390){await page.locator('#hamburger').click();assert.equal(await page.locator('#hamburger').getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await page.locator('#hamburger').getAttribute('aria-expanded'),'false');}
    if(['index.html','about.html','contact.html','portfolio.html','case-study-enterprise-ai-research-assistant.html'].includes(file)&&[390,1440].includes(width))await page.screenshot({path:root+'/qa/'+file.replace('.html','')+'-'+width+'.png',fullPage:true});
   }
   report.pages.push(item);console.log(file+': 10 viewports, '+item.axe.length+' accessibility violations');
   await page.setViewportSize({width:1440,height:1000});
  }
  await page.goto(base+'/services.html');
  await page.locator('#custom-llm-applications a.btn').click();
  assert.equal(await page.locator('#cSubject').inputValue(),'custom-llm-applications');report.flows.push('service CTA preselection');
  await page.goto(base+'/contact.html?service=ai-security&case=ai-powered-threat-detection');
  await page.waitForFunction(()=>document.querySelector('#cMessage').value.includes('AI-Powered Threat Detection'));
  assert.equal(await page.locator('#cSubject').inputValue(),'ai-security');report.flows.push('case enquiry preselection');
  await page.locator('#contactSubmitBtn').click();assert.ok(await page.locator('#cNameError').innerText());assert.ok(await page.locator('#cConsentError').innerText());report.flows.push('empty contact validation');
  let calls=[];
  await page.route('https://api.emailjs.com/**',async route=>{calls.push(route.request().url());await route.fulfill({status:200,contentType:'text/plain',body:'OK',headers:{'Access-Control-Allow-Origin':'*'}});});
  await page.fill('#cName','QA Example');await page.fill('#cEmail','qa@example.com');await page.check('#cConsent');
  await page.locator('#contactSubmitBtn').click();await page.locator('#contactSuccess').waitFor({state:'visible'});
  await page.waitForTimeout(200);assert.ok(calls.some(x=>x.endsWith('/send-form')));assert.ok(calls.some(x=>x.endsWith('/send')));report.flows.push('contact success + separate auto-reply (mocked EmailJS; no delivery)');
  await page.goto(base+'/contact.html');await page.unroute('https://api.emailjs.com/**');
  await page.route('https://api.emailjs.com/**',route=>route.fulfill({status:500,body:'Unavailable',headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.fill('#cName','QA Example');await page.fill('#cEmail','qa@example.com');await page.selectOption('#cSubject','ai-security');await page.fill('#cMessage','A local test of failure recovery.');await page.check('#cConsent');
  await page.click('#contactSubmitBtn');await page.waitForFunction(()=>document.querySelector('#formStatus').textContent.includes('could not be confirmed'));
  assert.equal(await page.locator('#cMessage').inputValue(),'A local test of failure recovery.');report.flows.push('contact failed request preserves input (mocked)');
  await page.goto(base+'/');await page.click('#lxAiLauncher');assert.equal(await page.locator('#lxAiWindow').evaluate(d=>d.open),true);
  await page.keyboard.press('Escape');assert.equal(await page.locator('#lxAiWindow').evaluate(d=>d.open),false);await page.click('#lxAiLauncher');report.flows.push('assistant open / Escape / reopen');
  async function chat(text,pattern){await page.waitForTimeout(950);const count=await page.locator('.ai-message').count();await page.fill('#lxAiInput',text);await page.click('#lxAiSend');await page.waitForFunction(n=>document.querySelectorAll('.ai-message').length>=n+2&&!document.querySelector('#lxAiSend').disabled,count);assert.match(await page.locator('.ai-message.assistant').last().innerText(),pattern);}
  await chat('Who is your CEO?',/Sadaf Malik/);await chat('Who is your CTO?',/Haseeb Mehar/);await chat('Show me your selected work.',/Healthcare Data Infrastructure/);await chat('Is 95% the overall answer accuracy?',/not a claim of overall answer accuracy/);await chat('Tell me about Deepfake Detection Research',/not a commercial client deployment/);await chat('What is the price?',/depends on the scope/);report.flows.push('leadership / portfolio / scoped metrics / research / pricing grounding');
  await page.fill('#lxAiInput','first');await page.press('#lxAiInput','Shift+Enter');await page.type('#lxAiInput','second');assert.match(await page.locator('#lxAiInput').inputValue(),/\n/);report.flows.push('Shift+Enter newline');
  await page.route('**/api/chat.php',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({source:'gemini',reply:'<img src=x onerror=alert(1)>\n<script>alert(1)</script>\nhttps://example.com'})}));
  await chat('Explain a binary search implementation.',/<img src=x onerror=alert\(1\)>/);assert.equal(await page.locator('.ai-messages img,.ai-messages script').count(),0);report.flows.push('model-output XSS rendered as inert text (mocked)');
  await page.unroute('**/api/chat.php');
  await chat('Explain a merge sort implementation.',/Live AI is not connected/);report.flows.push('actual no-key PHP 503 fallback');
  await page.route('**/api/chat.php',route=>route.fulfill({status:429,contentType:'application/json',body:'{"error":"limit"}'}));await chat('Explain bloom filters.',/request limit/);await page.unroute('**/api/chat.php');report.flows.push('quota 429 notice (mocked provider response)');
  await page.reload();await page.click('#lxAiLauncher');assert.match(await page.locator('#lxAiMessages').innerText(),/Sadaf Malik/);report.flows.push('session restoration');
  await page.click('#lxAiBrief');await page.fill('#lxLeadName','QA Example');await page.fill('#lxLeadEmail','qa@example.com');await page.click('#lxLeadSend');assert.match(await page.locator('#lxLeadError').innerText(),/confirm consent/);report.flows.push('brief refuses missing consent');
  let shared;
  await page.route('**/api/conversation-email.php',async route=>{shared=route.request().postDataJSON();await route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});});
  await page.check('#lxLeadConsent');await page.click('#lxLeadSend');await page.waitForFunction(()=>!document.querySelector('#lxAiLead'));assert.equal(shared.consent,true);assert.match(shared.transcript,/Sadaf Malik/);report.flows.push('reviewed transcript and affirmative consent submitted (mocked mail)');
  await page.unroute('**/api/conversation-email.php');
  await page.click('#lxAiBrief');await page.fill('#lxLeadName','QA Example');await page.fill('#lxLeadEmail','qa@example.com');await page.check('#lxLeadConsent');await page.click('#lxLeadSend');await page.waitForFunction(()=>document.querySelector('#lxLeadError').textContent.includes('could not confirm'));report.flows.push('actual disabled-mail 502 recovery');
  await page.click('#lxLeadCancel');await page.click('#lxAiClear');await page.click('#lxAiResetNo');assert.match(await page.locator('#lxAiMessages').innerText(),/Sadaf Malik/);await page.click('#lxAiClear');await page.click('#lxAiResetYes');assert.equal(await page.locator('.ai-message.user').count(),0);report.flows.push('reset confirmation and cancellation');
  await page.addScriptTag({path:fs.existsSync(root+'/tools/axe.min.js')?root+'/tools/axe.min.js':require.resolve('axe-core/axe.min.js')});const chatAxe=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}}));
  if(chatAxe.violations.length)report.issues.push({file:'assistant-open',type:'accessibility',violations:chatAxe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
  for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:width===768?400:844});const bounds=await page.locator('#lxAiWindow').boundingBox();assert.ok(bounds.x>=0&&bounds.width<=width&&bounds.y>=0);assert.ok(bounds.y+bounds.height<=(width===768?400:844)+1);}
  report.flows.push('assistant viewport and landscape bounds');
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');report.flows.push('reduced motion');
  fs.writeFileSync(root+'/qa/browser-results.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({pages:report.pages.length,viewports:report.pages.reduce((n,p)=>n+p.viewports.length,0),flows:report.flows.length,issues:report.issues,consoleErrors:report.consoleErrors},null,2));
  if(report.issues.length)process.exitCode=1;
 }catch(e){fs.writeFileSync(root+'/qa/browser-results.json',JSON.stringify({...report,fatal:e.message},null,2));throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
