import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function probe() {
    const a = Array.from(document.links);
    const ids = Array.from(document.querySelectorAll('[id]'), node => node.id);
    const check = ok => { if (!ok) throw Error('page assertion'); };
    check(document.querySelectorAll('h1').length === 1);
    check(ids.length === new Set(ids).size);
    check(a.filter(x => x.getAttribute('href').startsWith('#')).every(x => ids.includes(x.hash.slice(1))));
    check(document.querySelectorAll('#research dt a').length === 10);
    check(document.querySelectorAll('#papers li a').length === 4);
    check(document.querySelectorAll('#projects h3').length === 8);
    check(document.querySelector('#arbiter-synthesis').nextElementSibling.nextElementSibling.firstElementChild.href === 'https://github.com/freecomputation/arbiter-synthesis');
    check(a.every(x => x.textContent.trim().length > 0));
    check(document.querySelectorAll('[download]').length === 3);
    let w = document.documentElement.clientWidth;
    check(document.documentElement.scrollWidth <= w);
    document.querySelectorAll('details').forEach(x => x.open = true);
    check(document.documentElement.scrollWidth <= w);
    check(a.every(x => [...x.getClientRects()].every(r => r.x >= 0 && r.right <= w+1)));
    window.parent.document.body.setAttribute('data-passed', w+'px-'+a.length+'links');
}
const src = readFileSync('index.html','utf8');
if (/<script|<iframe|<object/i.test(src)) throw Error('Expected static HTML');
const tmp = process.env.RUNNER_TEMP+'/check.html';
const probed = src.replace('</body>', '<script>('+probe.toString()+')()</script></body>');
const literal=probed.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
for (const width of [340,390,768,1366]){
    writeFileSync(tmp,'<!doctype html><body><iframe style="border:none;width:'+width+'px;height:860px" srcdoc="'+literal+'"></iframe></body>');
    const dom=execFileSync('google-chrome',['--headless','--no-sandbox','--disable-gpu','--disable-background-networking','--hide-scrollbars','--window-size=1500,1000','--log-level=3','--dump-dom',pathToFileURL(tmp).href],{encoding:'utf8',timeout:25000});
    const result=dom.match(/data-passed="([^"]+)"/);
    if(!result || !result[1].startsWith(width+'px-')) throw Error('layout '+width+': '+(result?.[1]||'failed'));
    console.log('PASS',result[1]);
}
