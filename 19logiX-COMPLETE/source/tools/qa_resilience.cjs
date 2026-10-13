const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage(),checks=[];
 try {
  await page.goto('http://127.0.0.1:8081/');await page.click('#lxAiLauncher');
  const before=await page.locator('.ai-message').count();
  await page.click('#lxAiSend');assert.equal(await page.locator('.ai-message').count(),before);checks.push('empty message does not submit');
  await page.locator('#lxAiClear').focus();await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.querySelector('#lxAiWindow').contains(document.activeElement)),true);
  await page.locator('#lxAiClose').focus();await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(()=>document.querySelector('#lxAiWindow').contains(document.activeElement)),true);checks.push('assistant modal traps forward and reverse keyboard focus');
  await page.fill('#lxAiInput','a'.repeat(4000));await page.locator('#lxAiInput').press('End');await page.keyboard.type('b');assert.equal((await page.locator('#lxAiInput').inputValue()).length,4000);checks.push('textarea prevents keyboard input above 4000 characters');
  let calls=0;
  await page.route('**/api/chat.php',async route=>{calls++;await new Promise(r=>setTimeout(r,300));await route.fulfill({status:200,contentType:'application/json',body:'{"reply":"Synthetic test response.","source":"gemini"}'});});
  await page.fill('#lxAiInput','Explain consistent hashing.');
  await page.evaluate(()=>{const f=document.querySelector('#lxAiForm');for(let i=0;i<5;i++)f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));});
  await page.waitForFunction(()=>!document.querySelector('#lxAiSend').disabled);assert.equal(calls,1);checks.push('five rapid submissions produce one request');await page.unroute('**/api/chat.php');
  await page.waitForTimeout(950);await context.setOffline(true);
  await page.fill('#lxAiInput','Explain balanced trees.');await page.click('#lxAiSend');
  await page.waitForFunction(()=>document.querySelector('#lxAiMessages').textContent.includes('offline or timed out'));
  assert.match(await page.locator('#lxAiMessages').innerText(),/consistent hashing/);checks.push('offline failure preserves conversation and gives recovery notice');await context.setOffline(false);
  await page.clock.install();await page.clock.fastForward(1000);
  await page.route('**/api/chat.php',()=>{});
  await page.fill('#lxAiInput','Explain message queues.');await page.click('#lxAiSend');
  await page.waitForTimeout(50);await page.clock.fastForward(33000);
  await page.waitForFunction(()=>!document.querySelector('#lxAiSend').disabled);
  assert.match(await page.locator('.ai-message.assistant').last().innerText(),/offline or timed out/);checks.push('32-second client timeout restores send control (accelerated browser clock)');
  const second=await browser.newContext();const other=await second.newPage();await other.goto('http://127.0.0.1:8081/');await other.click('#lxAiLauncher');assert.equal(await other.locator('.ai-message.user').count(),0);checks.push('separate browser session does not inherit conversation');await second.close();
  await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.id),'lxAiLauncher');
  await page.click('#hamburger');await page.locator('#mainNav a').last().focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'hamburger');await page.keyboard.press('Escape');checks.push('mobile navigation keyboard loop and Escape focus return');
  fs.writeFileSync(root+'/qa/resilience-results.json',JSON.stringify({passed:checks.length,checks},null,2)+'\n');console.log(checks);
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
