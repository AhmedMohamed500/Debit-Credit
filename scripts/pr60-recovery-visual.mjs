import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { chromium } from "playwright-core";

const cwd = "docs/pr60-recovery-evidence";
const base = process.env.GAMING_QA_URL ?? "http://127.0.0.1:3149";
const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true});
const evidence=[];
const routes=[["dashboard","/ar/game"],["explorer","/ar/account-guide?account=2100"],["focused","/ar/account-guide?account=2100&view=simulation"]];
const sizes=[[1366,768],[1440,900],[1920,1080],[768,900],[390,844],[320,690],[1672,941]];
await mkdir(cwd,{recursive:true});
async function ready(page,route){
 const response = await page.goto(base+route,{waitUntil:"load",timeout:90000});
 assert.equal(response?.status(),200,route);
 await page.locator(".fg-world").waitFor();
 await page.evaluate(()=>document.fonts.ready);
 await page.addStyleTag({content:"nextjs-portal{display:none!important}"});
}
async function settle(page){
 for(const [index,debit,credit,amount] of [[0,"1200","2100",15000],[1,"2100","1110",5000],[2,"2100","1200",3000]]){
   if(index) await page.locator(".fg-transactions button").nth(index).click();
   await page.locator("select[name=debit]").selectOption(debit);
   await page.locator("select[name=credit]").selectOption(credit);
   await page.locator("input[name=amount]").fill(String(amount));
   await page.locator(".fg-entry button[type=submit]").click();
   await page.locator(`.fg-supplier[data-posted="${index+1}"]`).waitFor();
 }
 await page.locator(".fg-posted button").click();
 await page.waitForURL(/focus=4/);
 assert.match(await page.locator(".fg-impact").innerText(),/27,000 EGP/);
 await page.locator('input[name="supplier-challenge"][value="15000"]').check();
 await page.locator(".fg-challenge form button").click();
 await page.locator(".fg-challenge [data-result=correct]").waitFor();
}
try {
 for(const [name,route] of routes){
  for(const [width,height] of sizes){
   const page=await browser.newPage({viewport:{width,height}});
   await ready(page,route);
   if (name === "dashboard" && width === 390) {
     const shortcuts = await page.locator(".fg-shortcuts").boundingBox();
     const progress = await page.locator(".fg-dashboard-info").boundingBox();
     assert(shortcuts && progress && shortcuts.y < progress.y, "Mobile training links must come before progress");
   }
   if (name === "focused" && width === 1366) {
     const challenge = await page.locator(".fg-challenge").boundingBox();
     assert(challenge && challenge.y + challenge.height <= height, "The initial challenge and its prerequisite must fit in the 768px viewport");
   }
   if(name!=="dashboard" && width===1672) await settle(page);
   const state=await page.evaluate(()=>{
    const region=(sel)=>{const el=document.querySelector(sel);if(!el)return null;const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
    return {overflow:document.documentElement.scrollWidth-innerWidth,rail:region(".fg-rail"),catalog:region(".fg-browser"),hero:region(".fg-dashboard-hero,.fg-account-banner"),journal:region(".fg-financial-grid"),challenge:region(".fg-challenge")};
   });
   assert(state.overflow<=0,`${name} ${width}px`);
   evidence.push({name,width,height,...state});
   if(width===1672 || width===390 || width===1366){
    if(name!=="dashboard" && width===1672) await page.evaluate(()=>window.scrollTo(0,0));
    const screenshot=await page.screenshot();
    await sharp(screenshot).webp({quality:84}).toFile(`${cwd}/${name}-${width}.webp`);
    if(width===1672){
      const ref=await sharp(`docs/final-gaming-evidence/reference-${name}.webp`).resize(836,470).toBuffer();
      const current=await sharp(screenshot).resize(836,470).toBuffer();
      await sharp({create:{width:1672,height:470,channels:3,background:"#061526"}})
        .composite([{input:ref,top:0,left:0},{input:current,top:0,left:836}]).webp({quality:84}).toFile(`${cwd}/compare-${name}.webp`);
    }
   }
   await page.close();
  }
 }
 await writeFile(cwd+"/layout.json",JSON.stringify({measurements:evidence},null,2)+"\n");
 console.log(evidence.length+" responsive views captured and measured");
} finally { await browser.close(); }
