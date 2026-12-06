const $=id=>document.getElementById(id);
const say=text=>{ $('status').textContent=text; if('speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='tr-TR';speechSynthesis.speak(u);} };
function tick(){const d=new Date();$('clock').textContent=d.toLocaleTimeString('tr-TR');$('date').textContent=d.toLocaleDateString('tr-TR',{weekday:'long',year:'numeric',month:'long',day:'numeric'});}
setInterval(tick,1000);tick();
function loadList(key,id){let a=JSON.parse(localStorage.getItem(key)||'[]');const ul=$(id);ul.innerHTML='';a.forEach((v,i)=>{const li=document.createElement('li');li.textContent=v;const b=document.createElement('button');b.className='delete';b.textContent='Sil';b.onclick=()=>{a.splice(i,1);localStorage.setItem(key,JSON.stringify(a));loadList(key,id)};li.append(' ',b);ul.append(li)});}
function addItem(key,input,id){const el=$(input),v=el.value.trim();if(!v)return;const a=JSON.parse(localStorage.getItem(key)||'[]');a.push(v);localStorage.setItem(key,JSON.stringify(a));el.value='';loadList(key,id);}
$('noteForm').onsubmit=e=>{e.preventDefault();addItem('jarvis-notes','noteInput','notes')};
$('taskForm').onsubmit=e=>{e.preventDefault();addItem('jarvis-tasks','taskInput','tasks')};
loadList('jarvis-notes','notes');loadList('jarvis-tasks','tasks');
let timer=null;
$('startTimer').onclick=()=>{clearInterval(timer);let s=Math.max(1,Math.min(180,Number($('timerMinutes').value)||1))*60;$('timerStatus').textContent='Kalan süre: '+Math.ceil(s/60)+' dakika';timer=setInterval(()=>{s--;$('timerStatus').textContent='Kalan süre: '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s<=0){clearInterval(timer);$('timerStatus').textContent='Süre doldu!';say('Zamanlayıcı tamamlandı.');}},1000)};
async function weather(city){if(!city){say('Hava durumunu öğrenmek için şehir adını yazın. Örneğin: Adana hava durumu.');return}try{const g=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(city)+'&count=1&language=tr&format=json');const gd=await g.json();if(!gd.results?.length){say(city+' için konum bulunamadı.');return}const p=gd.results[0];const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`);const j=await r.json();say(`${p.name} hava durumu: ${j.current.temperature_2m} derece. Nem yüzde ${j.current.relative_humidity_2m}. Rüzgar ${j.current.wind_speed_10m} kilometre saat.`)}catch(e){say('Hava durumu alınamadı. İnternet bağlantınızı kontrol edin.');}}
function runCommand(raw){const c=raw.toLocaleLowerCase('tr-TR').trim();if(!c)return;
if(c.includes('saat')){say('Saat '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}));return}
if(c.includes('tarih')||c.includes('bugün')){say('Bugün '+new Date().toLocaleDateString('tr-TR',{dateStyle:'full'}));return}
if(c.includes('hava')){const city=raw.replace(/hava durumu|hava|durumu/gi,'').trim();weather(city);return}
if(c.startsWith('not ')){ $('noteInput').value=raw.slice(4);$('noteForm').requestSubmit();say('Not kaydedildi.');return}
if(c.startsWith('görev ')){ $('taskInput').value=raw.slice(6);$('taskForm').requestSubmit();say('Görev eklendi.');return}
if(c.includes('youtube')){window.open('https://youtube.com','_blank');say('YouTube açılıyor.');return}
if(c.includes('google')){window.open('https://google.com','_blank');say('Google açılıyor.');return}
if(c.includes('yardım')){say('Saat, tarih, şehir hava durumu, not ve görev komutlarını kullanabilirsiniz. Örnek: Adana hava durumu, not kitap oku, görev ödevimi bitir.');return}
say('Bu komutu henüz tanımıyorum. Daha genel bir soru için ChatGPT kısayolunu kullanabilirsiniz.');}
$('commandForm').onsubmit=e=>{e.preventDefault();runCommand($('commandInput').value);$('commandInput').value=''};
document.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>runCommand(b.dataset.cmd));
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('mic').onclick=()=>{if(!SR){say('Bu Chrome sürümünde sesli komut desteği bulunamadı. Metin kutusunu kullanabilirsiniz.');return}const rec=new SR();rec.lang='tr-TR';rec.interimResults=false;rec.maxAlternatives=1;rec.onstart=()=>{$('mic').classList.add('listening');$('status').textContent='Dinliyorum…'};rec.onend=()=>$('mic').classList.remove('listening');rec.onerror=()=>say('Mikrofon kullanılamadı. Siteyi HTTPS üzerinden açıp Chrome mikrofon iznini kontrol edin.');rec.onresult=e=>{const t=e.results[0][0].transcript;$('commandInput').value=t;runCommand(t)};try{rec.start()}catch(e){say('Ses tanıma başlatılamadı. Lütfen tekrar deneyin.')}};
if('serviceWorker' in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));