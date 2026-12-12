import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, urls } from '../scripts/check-cdn.mjs';
const content = {'package.json': '{"version":"0.3.0"}', 'main.js':'expected code'};
const read = async path => Buffer.from(content[path]);
const log = () => {};
test('restrict channel and paths', () => {
  assert.throws(() => urls('other','main.js'));
  assert.throws(() => urls('preview','../README.md'));
  assert.equal(urls('preview','main.js').cdn,'https://cdn.jsdelivr.net/gh/gekon27/OTvGo6@preview/main.js');
});
test('purge denial does not imply failure when both files match', async () => {
  let purges = 0;
  const fetchImpl = async url => {
    if(url.includes('purge.')){purges++;return new Response('denied',{status:403});}
    return new Response(content[url.split('/').pop()]);
  };
  assert.equal(await check('preview',{purge:true,attempts:1,fetchImpl,read,log}),true);
  assert.equal(purges,2);
});
test('reject stale script even with current manifest', async () => {
  const fetchImpl = async url => new Response(url.endsWith('main.js')?'stale':content['package.json']);
  assert.equal(await check('preview',{attempts:1,fetchImpl,read,log}),false);
});
test('retry eventual consistency', async () => {
  let calls=0;
  const fetchImpl=async url => new Response(++calls<=2?'stale':content[url.split('/').pop()]);
  assert.equal(await check('preview',{attempts:2,delayMs:0,fetchImpl,read,log}),true);
});

test('allow versioned RC, reject path injection',()=>{assert.equal(urls('v1.0.0-rc.1','main.js').cdn,'https://cdn.jsdelivr.net/gh/gekon27/OTvGo6@v1.0.0-rc.1/main.js');assert.throws(()=>urls('v1.0.0-rc.1/../main','main.js'));});
