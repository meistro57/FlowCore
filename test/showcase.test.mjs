import {readFileSync, existsSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const page = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../docs/showcase.js', import.meta.url), 'utf8');
const products = [...page.matchAll(/<article class="product[^"]*" data-category="([^"]+)">([\s\S]*?)<\/article>/g)];

test('Flow catalogue has all seven products and five browser launch links', () => {
  assert.equal(products.length, 7);
  assert.equal(products.filter(p => /class="action" href="https:\/\/meistro57\.github\.io\//.test(p[2])).length, 5);
  assert.deepEqual(products.map(p => p[1]), ['management','management','estimating','estimating','estimating','coordination','recreation']);
  for (const [, path] of page.matchAll(/(?:src|href)="((?:assets\/[^"]+|showcase\.(?:js|css)|flowcore-banner\.svg))"/g)) {
    assert.ok(existsSync(new URL('../docs/'+path, import.meta.url)), path);
  }
});

function mount() {
  const el = (extra={}) => ({
    hidden:false, value:'', textContent:'', events:{}, attributes:{}, dataset:{},
    addEventListener(name, fn){this.events[name]=fn},
    setAttribute(name,value){this.attributes[name]=value},
    focus(){this.focused=true},
    ...extra
  });
  const cards = products.map(([,category,textContent])=>el({dataset:{category},textContent}));
  const buttons = ['all','management','estimating','coordination','recreation'].map(filter=>el({dataset:{filter}}));
  const search=el(), results=el(), empty=el({hidden:true}), reset=el(), toolbar=el({hidden:true});
  const canvas=el({getContext:()=>null}); // The filter works even without a canvas.
  const elements={'.toolbar':toolbar,'#search':search,'#results':results,'#empty':empty,'#reset':reset,'#assembly':canvas,'#motion':el({hidden:true})};
  const document={
    querySelector:selector=>elements[selector],
    querySelectorAll:selector=>({'.product':cards,'[data-filter]':buttons,'.screen-art img':[]})[selector]||[]
  };
  vm.runInNewContext(script,{document});
  return {cards,buttons,search,results,empty,reset,toolbar};
}

test('categories, search, reset and no-canvas fallback', () => {
  const {cards,buttons,search,results,empty,reset,toolbar}=mount();
  const count=()=>cards.filter(c=>!c.hidden).length;
  assert.equal(toolbar.hidden,false);
  assert.equal(count(),7);
  for(const [i,n] of [[1,2],[2,3],[3,1],[4,1],[0,7]]){
    buttons[i].events.click();
    assert.equal(count(),n);
    assert.equal(buttons[i].attributes['aria-pressed'],'true');
  }
  search.value='spiral';search.events.input();
  assert.equal(count(),1);
  assert.match(cards.find(c=>!c.hidden).textContent,/RadiiFlow/);
  buttons[1].events.click();assert.equal(count(),0);
  assert.equal(empty.hidden,false);
  reset.events.click();assert.equal(count(),7);
  assert.equal(results.textContent,'7 products');
  assert.equal(buttons[0].focused,true);
});
