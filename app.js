const $ = id => document.getElementById(id);

let speaking = false;

const say = text => {
  $('status').textContent = text;

  if (!('speechSynthesis' in window)) return;

  speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'tr-TR';
  u.rate = 0.95;
  u.pitch = 1;
  u.onstart = () => speaking = true;
  u.onend = () => speaking = false;
  u.onerror = () => speaking = false;

  speechSynthesis.speak(u);
};

function tick() {
  const d = new Date();
  $('clock').textContent = d.toLocaleTimeString('tr-TR');
  $('date').textContent = d.toLocaleDateString('tr-TR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
setInterval(tick, 1000);
tick();

function loadList(key, id) {
  let a = JSON.parse(localStorage.getItem(key) || '[]');
  const ul = $(id);
  ul.innerHTML = '';

  a.forEach((v, i) => {
    const li = document.createElement('li');
    li.textContent = v;
    const b = document.createElement('button');
    b.className = 'delete';
    b.textContent = 'Sil';
    b.onclick = () => {
      a.splice(i, 1);
      localStorage.setItem(key, JSON.stringify(a));
      loadList(key, id);
    };
    li.append(' ', b);
    ul.append(li);
  });
}

function addItem(key, input, id) {
  const el = $(input);
  const v = el.value.trim();
  if (!v) return;

  const a = JSON.parse(localStorage.getItem(key) || '[]');
  a.push(v);
  localStorage.setItem(key, JSON.stringify(a));
  el.value = '';
  loadList(key, id);
}

$('noteForm').onsubmit = e => {
  e.preventDefault();
  addItem('jarvis-notes', 'noteInput', 'notes');
};

$('taskForm').onsubmit = e => {
  e.preventDefault();
  addItem('jarvis-tasks', 'taskInput', 'tasks');
};

loadList('jarvis-notes', 'notes');
loadList('jarvis-tasks', 'tasks');

let timer = null;

$('startTimer').onclick = () => {
  clearInterval(timer);
  let s = Math.max(
    1,
    Math.min(180, Number($('timerMinutes').value) || 1)
  ) * 60;

  $('timerStatus').textContent =
    'Kalan süre: ' + Math.ceil(s / 60) + ' dakika';

  timer = setInterval(() => {
    s--;
    $('timerStatus').textContent =
      'Kalan süre: ' + Math.floor(s / 60) + ':' +
      String(s % 60).padStart(2, '0');

    if (s <= 0) {
      clearInterval(timer);
      $('timerStatus').textContent = 'Süre doldu!';
      say('Zamanlayıcı tamamlandı.');
    }
  }, 1000);
};


async function weather(city) {

 say('Hava durumu kontrol ediliyor.');  
  if (!city) {
  say('Hangi konumun hava durumunu öğrenmek istersiniz?');
  return;
}

const cleanCity = city
  .replace(/hava durumu|hava|durumu/gi, '')
  .replace(/ilçesi|ilini|ilinde|ilçe/gi, '')
  .trim();

if (cleanCity.toLocaleLowerCase('tr-TR').includes('defne')) {
  city = 'Defne';
}

  try {
    

    const searchNames = [
      cleanCity,
      cleanCity.replace(/\s+/g, ', '),
      'Defne, Hatay, Türkiye',
      'Hatay, Türkiye'
    ];

    let p = null;
if (cleanCity.toLocaleLowerCase('tr-TR').includes('defne')) {
  p = {
    name: 'Defne',
    latitude: 36.1643,
    longitude: 36.1111
  };
}
    for (const name of searchNames) {
    if (p) break; 
      if (!name) continue;

      const url =
        'https://geocoding-api.open-meteo.com/v1/search?name=' +
        encodeURIComponent(name) +
        '&count=10&language=tr&format=json';

      const response = await fetch(url);
      if (!response.ok) continue;

      const data = await response.json();

      if (data.results?.length) {
        p = data.results.find(x =>
          x.name.toLocaleLowerCase('tr-TR') ===
          cleanCity.toLocaleLowerCase('tr-TR')
        ) || data.results[0];

        break;
      }
    }

    if (!p) {
      say(cleanCity + ' için konum bulunamadı.');
      return;
    }

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`
    );

    if (!response.ok) throw new Error('Hava durumu alınamadı');

    const data = await response.json();
    const current = data.current;

    say(
      `${p.name} hava durumu: ${current.temperature_2m} derece. ` +
      `Nem yüzde ${current.relative_humidity_2m}. ` +
      `Rüzgar saatte ${current.wind_speed_10m} kilometre.`
    );

  } catch (error) {
    say('Hava durumu alınamadı. İnternet bağlantınızı kontrol edin.');
  }
}

function openSite(url, message) {
  window.open(url, '_blank');
  say(message);
}

let pendingSource = null;

async function research(query) {
  await askJarvis(
    query + " hakkında Türkçe, anlaşılır ve ayrıntılı bilgi ver."
  );
}
  say('Araştırıyorum, lütfen bekleyin.');

  try {
    const url =
      'https://tr.wikipedia.org/w/api.php?action=query&list=search&srsearch=' +
      encodeURIComponent(query) +
      '&format=json&origin=*&srlimit=1';

    const response = await fetch(url);
    if (!response.ok) throw new Error('Arama başarısız');

    const data = await response.json();
    const result = data.query.search[0];

    if (!result) {
      say('Bu konuda bilgi bulamadım.');
      return;
    }

    const title = result.title;

    const detailUrl =
      'https://tr.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=' +
      encodeURIComponent(title) +
      '&format=json&origin=*';

    const detailResponse = await fetch(detailUrl);
    if (!detailResponse.ok) throw new Error('Bilgi alınamadı');

    const detailData = await detailResponse.json();
    const pages = detailData.query.pages;
    const page = Object.values(pages)[0];

    const answer = page.extract || result.snippet.replace(/<[^>]*>/g, '');

    pendingSource =
      'https://tr.wikipedia.org/wiki/' +
      encodeURIComponent(title.replace(/ /g, '_'));

    say(
      answer.slice(0, 900) +
      '. Kaynağı açmamı ister misiniz? Evet veya hayır diyebilirsiniz.'
    );

  } catch (error) {
    pendingSource = null;
    say('Araştırma sırasında bir sorun oluştu. Tekrar deneyebilirsiniz.');
  }
}

function runCommand(raw) {
const c = raw.toLocaleLowerCase('tr-TR').trim(); 
if (!c) return;  
  if (pendingSource && /^(evet|evet aç|aç|hayır|hayir|istemiyorum)$/i.test(c)) {
    if (/^(evet|evet aç|aç)$/i.test(c)) {
      const source = pendingSource;
      pendingSource = null;
      openSite(source, 'Kaynak açılıyor.');
    } else {
      pendingSource = null;
      say('Peki, kaynağı açmıyorum.');
    }
    return;
  }

  if (c.includes('araştır') || c.includes('arastir')) {
  const query = raw.replace(/araştır|arastir/gi, '').trim();

  if (!query) {
    say('Ne araştırmamı istersiniz?');
    return;
  }

  research(query);
  return;
  }
  

  if (c.includes('saat')) {
    say('Saat ' + new Date().toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit'
    }));
    return;
  }

  if (c.includes('tarih') || c.includes('bugün')) {
    say('Bugün ' + new Date().toLocaleDateString('tr-TR', {
      dateStyle: 'full'
    }));
    return;
  }

  if (c.includes('hava')) {
    const city = raw.replace(/hava durumu|hava|durumu/gi, '').trim();
    weather(city);
    return;
  }

  if (c.startsWith('not ')) {
    $('noteInput').value = raw.slice(4);
    $('noteForm').requestSubmit();
    say('Not kaydedildi.');
    return;
  }

  if (c.startsWith('görev ')) {
    $('taskInput').value = raw.slice(6);
    $('taskForm').requestSubmit();
    say('Görev eklendi.');
    return;
  }

  if (c.includes('youtube')) {
    const q = raw.replace(/youtube'da|youtube|aç|ara/gi, '').trim();
    const url = q
      ? 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q)
      : 'https://www.youtube.com';
    openSite(url, q ? 'YouTube üzerinde arıyorum.' : 'YouTube açılıyor.');
    return;
  }

  if (c.includes('harita') || c.includes('maps')) {
    const q = raw.replace(/google haritalar|haritalar|harita|aç/gi, '').trim();
    const url = 'https://www.google.com/maps/search/' + encodeURIComponent(q);
    openSite(url, 'Google Haritalar açılıyor.');
    return;
  }

  if (c.includes('gmail')) {
    openSite('https://mail.google.com', 'Gmail açılıyor.');
    return;
  }

  if (c.includes('takvim')) {
    openSite('https://calendar.google.com', 'Takvim açılıyor.');
    return;
  }

  if (c.includes('chatgpt')) {
    openSite('https://chatgpt.com', 'ChatGPT açılıyor.');
    return;
  }

  if (c.includes('whatsapp')) {
    openSite('https://web.whatsapp.com', 'WhatsApp açılıyor.');
    return;
  }
if (c.includes('ara') || c.includes('google')) {
  const q = raw
    .replace(/google'da|google|internette/gi, '')
    .replace(/\s*(arama yap|araştır|ara)\s*$/i, '')
    .trim();

  if (!q) {
    say('Ne araştırmamı istersiniz?');
    return;
  }

  say(q + ' için Google üzerinde arama yapıyorum.');
  openSite(
  'https://www.google.com/search?q=' + encodeURIComponent(q),
  q + ' için Google araması açılıyor.'
);
  return;
}
  

  if (c.includes('yardım')) {
    say(
      'Saat, tarih, hava durumu, not, görev, YouTube, Google, ' +
      'Haritalar, Gmail, Takvim ve ChatGPT komutlarını kullanabilirsiniz.'
    );
    return;
  }

 askJarvis(raw); 
}

$('commandForm').onsubmit = e => {
  e.preventDefault();
  runCommand($('commandInput').value);
  $('commandInput').value = '';
};

document.querySelectorAll('[data-cmd]').forEach(b => {
  b.onclick = () => runCommand(b.dataset.cmd);
});

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

$('mic').onclick = () => {
  if (!SR) {
    say('Bu Chrome sürümünde sesli komut desteği bulunamadı.');
    return;
  }

  const rec = new SR();
  rec.lang = 'tr-TR';
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onstart = () => {
    $('mic').classList.add('listening');
    $('status').textContent = 'Dinliyorum…';
  };

  rec.onend = () => $('mic').classList.remove('listening');

  rec.onerror = () => {
    say('Mikrofon kullanılamadı. Chrome mikrofon iznini kontrol edin.');
  };

  rec.onresult = e => {
    const t = e.results[0][0].transcript;
    $('commandInput').value = t;
    runCommand(t);
  };

  try {
    rec.start();
  } catch (e) {
    say('Ses tanıma başlatılamadı. Lütfen tekrar deneyin.');
  }
};

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

async function askJarvis(message) {
 $('status').textContent = 'Yapay zekâ düşünüyor, lütfen bekleyin.'; 

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Bağlantı hatası');
    }

    say(data.answer);
  } catch (error) {
    say('Yapay zekâ bağlantısında sorun oluştu: ' + error.message);
  }
}
