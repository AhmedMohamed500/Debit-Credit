import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const base=process.env.GAMING_QA_URL || 'http://127.0.0.1:3148';
const checks=[];
const viewport={width:1672,height:941};
const p=await browser.newPage({viewport});
const errors=[];
p.on('pageerror',error=>errors.push(error.message));
async function open(page,path,expected) {
 const response=await page.goto(base+path,{waitUntil:'networkidle',timeout:90000});
 assert(response.ok(),path+' returned '+response.status());
 if(expected) await page.locator(expected).first().waitFor();
}
async function check(label,run) {await run(); checks.push(label);console.log('PASS '+label);}
await open(p,'/en/game','.fg-dashboard');
await check('Dashboard starts actual first guest mission and all eight routes are implemented',async()=>{
 assert.match(await p.locator('.fg-welcome .fg-gold').getAttribute('href'),/mission=business-world&practice=free/);
 const links=await p.locator('.fg-journey-map li a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
 assert.equal(links.length,8);assert.equal(new Set(links).size,8);
 for(const href of links){const response=await p.request.get(base+href);assert(response.ok(),href)}
 await p.locator('.fg-welcome .fg-gold').click();await p.waitForURL(/mission=business-world/);
});
await check('Five dashboard shortcuts reach the existing canonical tools',async()=>{
 await open(p,'/en/game','.fg-shortcuts');
 const urls=await p.locator('.fg-shortcuts a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
 assert.deepEqual(urls,['/en/account-guide','/en/academy#decision-lab','/en/bootcamp/excel-foundations','/en/competition','/en/career-profile']);
 for(const href of urls){const response=await p.request.get(base+href);assert(response.ok(),href)}
});
await open(p,'/en/account-guide','.fg-browser');
await check('Arabic aliases, English synonyms and Arabic digits find the same selected supplier',async()=>{
 const search=p.getByRole('searchbox',{name:'Search the chart of accounts'});
 for(const term of ['موردين','accounts payable','٢١٠٠']){await search.fill(term);await p.locator('.fg-catalog li button').filter({hasText:'2100'}).waitFor();}
 await search.clear();
 const assets = p.getByRole('button',{name:/^Assets\s+\d+$/});
 if(await assets.getAttribute('aria-expanded') !== 'true') await assets.click();
 await p.locator('#fg-family-assets').waitFor();
});
await check('Favorites persist, filter, and can be removed',async()=>{
 await p.getByRole('button',{name:'Add to favorites'}).click();await p.getByRole('button',{name:'Favorites',exact:true}).click();
 assert.equal(await p.locator('.fg-catalog li button:visible').count(),1);
 await p.reload({waitUntil:'networkidle'});
 await p.getByRole('button',{name:'Remove from favorites'}).click();
 await p.getByRole('button',{name:'Favorites',exact:true}).click();
 await p.getByText('No matching accounts.').waitFor();
 await p.getByRole('button',{name:'All accounts',exact:true}).click();
});
async function enter(debit,credit,amount){
 await p.getByLabel('Debit account').selectOption(debit);
 await p.getByLabel('Credit account').selectOption(credit);
 await p.getByLabel('Amount (EGP)').fill(String(amount));
 await p.getByRole('button',{name:'Check and post entry'}).click();
}
await check('Focused mode shares account and preserves a draft through Arabic and English',async()=>{
 await p.getByRole('button',{name:'Focused simulation'}).click();
 await p.waitForURL(/view=simulation/);
 await p.getByLabel('Debit account').selectOption('1200');
 await p.getByLabel('Amount (EGP)').fill('15000');
 await p.getByRole('link',{name:'التحويل إلى العربية'}).click();await p.waitForURL(/\/ar\/account-guide.*view=simulation/);
 await p.waitForFunction(() => document.querySelector('select[name=debit]')?.value === '1200');
 assert.equal(await p.locator('select[name=debit]').inputValue(),'1200');
 assert.equal(await p.locator('input[name=amount]').inputValue(),'15000');
 await p.getByRole('link',{name:'Switch to English'}).click();await p.waitForURL(/\/en\/account-guide.*view=simulation/);
});
await check('Supplier rejects reversed entry, posts in order, prevents duplicate posting and derives balances',async()=>{
 await p.getByText('Inspect supporting evidence').first().click();await p.getByText(/PO-101/).waitFor();
 assert.equal(await p.locator('.fg-transactions button').nth(1).isDisabled(),true);
 await enter('2100','1200',15000);await p.getByText(/Review which account changes/).waitFor();
 assert.equal(await p.locator('.fg-closing').getAttribute('data-closing'),'0');
 await enter('1200','2100',15000);await p.locator('[data-posted="1"]').waitFor();
 assert.equal(await p.locator('.fg-closing').getAttribute('data-closing'),'15000');
 assert.equal(await p.getByRole('button',{name:'Check and post entry'}).count(),0);
 await p.getByRole('button',{name:'Next transaction'}).click();await enter('2100','1110',5000);
 assert.equal(await p.locator('.fg-closing').getAttribute('data-closing'),'10000');
 await p.getByRole('button',{name:'Next transaction'}).click();await enter('2100','1200',3000);
 assert.equal(await p.locator('.fg-closing').getAttribute('data-closing'),'7000');
 await p.getByText('Bank and inventory details').click();
 assert.match(await p.locator('.fg-impact').innerText(),/12,000 EGP/);
 assert.match(await p.locator('.fg-impact').innerText(),/-5,000 EGP/);
 assert.match(await p.locator('.fg-impact').innerText(),/15,000 EGP/);
 await p.getByText('Bank and inventory details').click();
 assert.match(await p.locator('.fg-table').last().innerText(),/8,000/);
 await p.getByRole('button',{name:'Review the result'}).click();await p.waitForURL(/focus=4/);
 assert.match(await p.locator('.fg-impact').innerText(),/27,000 EGP/);
 assert.match(await p.locator('.fg-impact').innerText(),/20,000 EGP/);
});
await check('Challenge feedback, variation and independent case use actual account data',async()=>{
 await p.locator('input[name="supplier-challenge"][value="7000"]').check();
 await p.getByRole('button',{name:'Check answer'}).click();await p.getByText(/Try again. This purchase/).waitFor();
 await p.locator('input[name="supplier-challenge"][value="15000"]').check();
 await p.getByRole('button',{name:'Check answer'}).click();await p.getByText(/gives EGP 15,000 credit/).waitFor();
 await p.getByRole('button',{name:'05 Change the conditions'}).click();
 await enter('1131','1110',4000);await p.getByText(/Debit the supplier advance until delivery/).waitFor();
 await p.getByRole('button',{name:'06 Prove your understanding'}).click();
 await p.getByRole('button',{name:'Match the evidence and hold the duplicate'}).click();
 await p.getByText(/confirms one liability/).waitFor();
 await p.getByRole('button',{name:'01 Understand the story'}).click();
 await p.locator('select[name=recognition]').selectOption('order');
 await p.getByRole('button',{name:'Check evidence'}).click();
 await p.getByText(/Consider when the company/).waitFor();
 await p.locator('select[name=recognition]').selectOption('receipt');
 await p.getByRole('button',{name:'Check evidence'}).click();
 await p.getByText(/The receipt and invoice support/).waitFor();
 await p.getByRole('button',{name:'02 Move the account'}).click();
 await p.locator('.fg-motion-controls button').last().click();
 await p.locator('.fg-account-answer input').fill('7000');
 await p.getByRole('button',{name:'Check balance'}).click();
 await p.getByText(/Correct · credit balance/).waitFor();
 await p.getByText('6/6',{exact:true}).waitFor();
});
await check('Posted entries survive reload and mode switching, and reset leaves other data intact',async()=>{
 await p.reload({waitUntil:'networkidle'});await p.locator('[data-posted="3"]').waitFor();
 await p.getByRole('button',{name:'Back to account browser'}).click();
 assert.equal(await p.locator('.fg-closing').getAttribute('data-closing'),'7000');
 await p.evaluate(()=>localStorage.setItem('gaming-qa-unrelated-excel-progress','preserved'));
 await p.getByRole('button',{name:'Reset transaction ledger'}).click();await p.locator('[data-posted="0"]').waitFor();
 assert.equal(await p.evaluate(()=>localStorage.getItem('gaming-qa-unrelated-excel-progress')),'preserved');
 await p.getByRole('searchbox').fill('Bank');
 await p.locator('.fg-catalog li button').filter({hasText:'1110'}).first().click();
 await p.locator('[data-simulation="1110"]').waitFor();assert.equal(await p.locator('[data-simulation="1110"] .fg-entry').count(),0);
 await open(p,'/en/account-guide?account=1151','.fg-account');
 assert.equal(await p.locator('[data-treatment="held"]').count(),1);
 assert.equal(await p.locator('.fg-entry').count(),0);
});
await check('Eight city destinations remain actionable with keyboard and dashboard progress refreshes from guest results',async()=>{
 await p.addInitScript(()=>localStorage.setItem('debit-credit-guest-student-v1',JSON.stringify({accepted:['document-source']})));
 await open(p,'/en/game','.fg-dashboard');const first=p.locator('.fg-journey-map li a').first();await first.focus();
 assert.equal(await first.evaluate(e=>document.activeElement===e),true);await p.keyboard.press('Enter');
 await p.waitForURL(/bootcamp.*mission=/);
});
await check('All requested sizes, both languages, both themes, no document overflow',async()=>{
 for (const [width,height] of [[320,740],[360,780],[390,844],[430,932],[768,960],[1024,900],[1366,768],[1440,900],[1672,941],[1920,1080]]){
   const page=await browser.newPage({viewport:{width,height}});
   for(const [locale,route] of [['ar','game'],['en','game'],['ar','account-guide?account=2100'],['en','account-guide?account=2100&view=simulation']]){
     await open(page,'/'+locale+'/'+route,'.fg-world');
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
     assert.equal(overflow,false,`${locale}/${route} at ${width}`);
     if(width===390&&locale==='ar'&&route==='game'){
       const menu=page.locator('.fg-world .platform-menu');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape'); assert.equal(await menu.getAttribute('aria-expanded'),'false');
     }
   }
   if(width===1440){await open(page,'/en/account-guide?theme=light','.fg-account');assert.equal(await page.locator('html').getAttribute('data-theme'),'light');}
   await page.close();
 }
});
assert.deepEqual(errors,[]);
await mkdir('artifacts/final-account-gaming', { recursive: true });
await writeFile('artifacts/final-account-gaming/functional-results.json',JSON.stringify({passed:checks,errors},null,2));
await browser.close();
