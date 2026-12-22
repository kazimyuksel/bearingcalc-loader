// Setup page: stores the BearingCalc file the user picks in this device's cache. Nothing is sent anywhere.
const FILE_CACHE = 'bearingcalc-file';
const FILE_KEY = './stored-app.html';
const $ = (id) => document.getElementById(id);
const say = (text, bad = false) => { $('msg').textContent = text; $('msg').className = bad ? 'bad' : ''; };
const versionOf = (html) => /version:[`"'](\d+\.\d+\.\d+[^`"']*)[`"'],commit:/.exec(html)?.[1] ?? '';

const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
$('install').hidden = !isApple || standalone;

const ready = (async () => {
  if (!('serviceWorker' in navigator) || !('caches' in window)) throw new Error('This browser cannot keep the app offline. Use Safari, not a private tab.');
  await navigator.serviceWorker.register('./sw.js');
  await navigator.serviceWorker.ready;
})();
ready.catch((e) => say(e.message, true));

async function showStored() {
  const hit = 'caches' in window && await (await caches.open(FILE_CACHE)).match(FILE_KEY);
  if (!hit) return;
  const v = hit.headers.get('x-app-version');
  $('loadtitle').textContent = v ? `BearingCalc ${v} is on this device` : 'BearingCalc is on this device';
  $('open').hidden = false;
  $('pick').classList.add('second');
  $('picktext').textContent = 'Replace with another version';
}
showStored();

$('file').addEventListener('change', async () => {
  const file = $('file').files[0];
  if (!file) return;
  try {
    say('Storing…');
    const html = await file.text();
    if (!/<title>BearingCalc/i.test(html) || !versionOf(html)) throw new Error('This is not a BearingCalc toolbox file. Choose BearingCalc-toolbox.html (not the zip or the docs file).');
    await ready;
    const cache = await caches.open(FILE_CACHE);
    await cache.put(FILE_KEY, new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-app-version': versionOf(html) } }));
    await navigator.storage?.persist?.().catch(() => false);
    location.replace('./');
  } catch (e) {
    say(e.message || 'The file could not be stored.', true);
    $('file').value = '';
  }
});
