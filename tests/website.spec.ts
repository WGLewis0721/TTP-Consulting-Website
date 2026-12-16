import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { goals, site, founder } from '../src/content/site';
const routes = [
  ['/', site.headline, 'home'],
  ['/services', 'End-to-end support for high-impact initiatives.', 'services'],
  ['/about', 'Brittany Lee', 'about'],
  ['/book-a-consultation', 'Book a Consultation', 'consultation'],
  ['/privacy', 'Privacy', 'privacy'],
] as const;
const screenshot = async (page:Page,name:string) => {
  await page.evaluate(async()=>await document.fonts.ready.then(()=>undefined));
  await page.locator('img[loading="lazy"]').evaluateAll(images=>images.forEach(image=>image.setAttribute('loading','eager')));
  await page.locator('img').evaluateAll(images=>Promise.all(images.map(image=>(image as HTMLImageElement).decode())));
  await page.screenshot({path:'review/screenshots/'+name+'.png',fullPage:true,animations:'disabled'});
};
const advance = (page:Page) => page.getByRole('button',{name:/^(Continue to|Next:)/}).click();
const choose = (page:Page,name:string) => page.getByRole('radio',{name,exact:true}).check();
async function axe(page:Page) {
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(result.violations.map(item=>({id:item.id,nodes:item.nodes.map(node=>node.target)}))).toEqual([]);
}
for(const width of [390,768,1024,1440]) {
  test('Routes, layout and navigation at '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:950});
    const browserErrors:string[]=[];
    page.on('pageerror',error=>browserErrors.push(error.message));
    for(const [route,title,file] of routes) {
      const response=await page.goto(route);
      expect(response?.ok()).toBeTruthy();
      await expect(page.getByRole('heading',{level:1})).toHaveText(title);
      await expect(page).toHaveTitle(/TTP Consulting/);
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      for(const link of await page.locator('a.button.primary').all()) await expect(link).toHaveAttribute('href','/book-a-consultation');
      if(route==='/') await expect(page.locator('.concept-media img')).toHaveAttribute('src',site.images.hero.src);
      if(route==='/services') {
        await expect(page.locator('.concept-media img')).toHaveAttribute('src',site.images.servicesHero.src);
        await expect(page.locator('.concept-media img')).toHaveAttribute('alt',site.images.servicesHero.alt);
        await expect(page.locator('.service-card')).toHaveCount(6);
        await expect(page.getByText('A Trusted Partner for Measurable, Lasting Results')).toHaveCount(0);
        await expect(page.getByRole('navigation',{name:'Footer navigation'}).getByRole('link')).toHaveText(['Privacy']);
      }
      if(route==='/about') await expect(page.getByText(founder.bio[0],{exact:true})).toBeVisible();
      if(route==='/services') for(const goal of goals.filter(g=>g.id!=='unsure')) if('scope' in goal) await expect(page.locator('#'+goal.id)).toContainText(goal.scope);
      if(route==='/about') await expect(page.locator('.founder-photo img')).toHaveAttribute('src',site.images.headshot.src);
      if(width===390||width===1440) await screenshot(page,file+'-'+width);
      if(width===1440) await axe(page);
    }
    await page.goto('/');
    if(width===390) {
      const menu=page.getByRole('button',{name:'Menu'});
      await menu.click();
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await menu.click();
    }
    await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Services',exact:true}).click();
    await expect(page).toHaveURL(/\/services\/?$/);
    expect(browserErrors).toEqual([]);
  });
}
for(const goal of goals) {
  test('Consultation branch: '+goal.name,async({page})=>{
    const review=goal.id==='projects';
    await page.setViewportSize({width:390,height:844});
    const requests:string[]=[];
    page.on('request',request=>{if(!['GET','HEAD'].includes(request.method()))requests.push(request.url());});
    await page.goto('/book-a-consultation'+(review?'?demo=retry':''));
    if(review) {
      await advance(page);
      await expect(page.getByRole('alert')).toContainText('Select a service');
      await expect(page.getByRole('alert')).toBeFocused();
      await screenshot(page,'step-01-validation-390');
    }
    await choose(page,goal.name);
    if(review) await screenshot(page,'step-01-goal-390');
    await advance(page);
    await expect(page.getByRole('heading',{name:'Where are you in the process?'})).toBeFocused();
    await expect(page.getByRole('navigation',{name:'Consultation progress'}).locator('li[aria-current=step]:visible')).toContainText('Stage');
    if(review) {
      await advance(page);
      await expect(page.getByRole('alert')).toContainText('Select the stage');
    }
    await choose(page,'Planning the work');
    if(review) await screenshot(page,'step-02-stage-390');
    await advance(page);
    if(review) {
      await advance(page);
      await expect(page.getByRole('alert')).toContainText('Select your primary need');
    }
    await choose(page,goal.needs[0]);
    if(review) await screenshot(page,'step-03-need-390');
    await advance(page);
    if(review) {
      await advance(page);
      await expect(page.getByRole('alert')).toContainText('Select your timeline');
    }
    await choose(page,'Within three months');
    await page.getByLabel('Project details').fill('Sample project notes.');
    if(review) await screenshot(page,'step-04-timing-390');
    await advance(page);
    await expect(page.getByRole('heading',{name:goal.package})).toBeVisible();
    if(review) {
      await screenshot(page,'step-05-recommendation-390');
      await page.getByText('Review or edit your answers').click();
      await page.getByRole('button',{name:'Edit stage'}).click();
      await expect(page.getByRole('radio',{name:'Planning the work'})).toBeChecked();
      await choose(page,'Already underway');
      await advance(page);
      await expect(page.getByRole('radio',{name:goal.needs[0]})).toBeChecked();
      await advance(page);
      await expect(page.getByLabel('Project details')).toHaveValue('Sample project notes.');
      await advance(page);
      await page.getByText('Review or edit your answers').click();
      await expect(page.locator('.summary')).toContainText('Already underway');
    }
    await advance(page);
    if(review) {
      await page.getByRole('textbox',{name:'Email address'}).fill('incorrect');
      await advance(page);
      await expect(page.getByText('Enter your name.')).toBeVisible();
      await expect(page.getByText('Enter a valid email address.')).toBeVisible();
      await screenshot(page,'step-06-contact-390');
      await axe(page);
    }
    await page.getByRole('textbox',{name:'Name',exact:true}).fill('Demo Reviewer');
    if(review) await expect(page.getByRole('textbox',{name:'Name',exact:true})).toBeFocused();
    await page.getByRole('textbox',{name:'Email address'}).fill('reviewer@example.test');
    if(review) await screenshot(page,'step-06-contact-filled-390');
    await advance(page);
    await expect(page.getByText(/Simulated availability · Central Time/)).toBeVisible();
    const confirm=page.getByRole('button',{name:'Confirm demo time'});
    if(review) {
      await confirm.click();
      await expect(page.getByRole('alert')).toContainText('Choose a sample date and time');
    }
    await page.locator('input[name=date]').first().check();
    await choose(page,'9:00 AM');
    if(review) {
      await page.locator('input[name=date]').nth(1).check();
      await expect(page.getByRole('radio',{name:'9:00 AM'})).not.toBeChecked();
      await choose(page,'11:00 AM');
      await screenshot(page,'step-07-schedule-390');
      await confirm.click();
      await expect(page.getByRole('alert')).toContainText('could not confirm');
      await screenshot(page,'step-07-retry-390');
    }
    await confirm.click();
    await expect(page.getByRole('heading',{name:'Demo consultation complete'})).toBeVisible();
    await expect(page.getByRole('link',{name:'Return home',exact:true})).toHaveAttribute('href','/');
    await expect(page.getByText(/No appointment or email was created/)).toBeVisible();
    if(review) {
      const card = page.getByRole('link',{name:'Download confirmation image'});
      await expect(card).toHaveAttribute('download',/^ttp-consultation-sample-\d{4}-\d{2}-\d{2}\.png$/);
      const [download] = await Promise.all([page.waitForEvent('download'),card.click()]);
      const png = await readFile(await download.path());
      expect(png.subarray(0,8)).toEqual(Buffer.from([137,80,78,71,13,10,26,10]));
      expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1000,575]);
      await download.saveAs('review/screenshots/sample-confirmation-card.png');
      await screenshot(page,'step-08-confirmation-390');
      await page.getByRole('button',{name:'Change sample time'}).click();
      await expect(page.getByRole('radio',{name:'11:00 AM'})).toBeChecked();
      await confirm.click();
      await page.getByRole('button',{name:'Start over'}).click();
      await expect(page.getByRole('radio',{name:goal.name})).not.toBeChecked();
    }
    expect(requests).toEqual([]);
  });
}
test('Keyboard, reduced motion, and direct 404',async({page})=>{
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip=page.getByRole('link',{name:'Skip to content'});
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('.path-draw')).toHaveCSS('animation-name','none');
  await expect(page.locator('.hero .button')).toBeVisible();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.path-draw')).toHaveCSS('animation-name','draw');
  await expect(page.locator('.hero .button')).toBeVisible();
  await page.goto('/book-a-consultation');
  await page.getByRole('radio',{name:goals[0].name}).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio',{name:goals[1].name})).toBeChecked();
  await page.goto('/missing-page');
  await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
});
