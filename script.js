// ========== Helpers ==========
const $ = s => document.querySelector(s),
      $$ = s => [...document.querySelectorAll(s)];

// ========== Scroll reveal + counters + skill bars ==========
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  io.unobserve(e.target);
  const c = e.target.querySelector('[data-n]');
  if (c) count(c);
}), { threshold: .2 });
$$('.rv,.skill').forEach(el => io.observe(el));

function count(el) {
  const t = +el.dataset.n;
  let i = 0;
  const id = setInterval(() => {
    i++;
    el.textContent = i;
    if (i >= t) clearInterval(id);
  }, 900 / t);
}

// ========== Navigation: active link, dots, progress bar ==========
const ids = ['home', 'about', 'projects', 'skills', 'achievements', 'certificates', 'contact'],
      dots = $('#dots');
ids.forEach(id => {
  const d = document.createElement('i');
  d.title = id;
  d.onclick = () => document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
  dots.appendChild(d);
});
const so = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    const id = e.target.id;
    $$('#pill a').forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + id));
    [...dots.children].forEach((d, i) => d.classList.toggle('act', ids[i] === id));
  }
}), { threshold: .5 });
ids.forEach(id => so.observe(document.getElementById(id)));
addEventListener('scroll', () => {
  $('#prog').style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + '%';
}, { passive: true });

// ========== Typing roles ==========
const roles = ['Aspiring BI Analyst', 'AI explorer', 'Hackathon builder', 'Civic-tech thinker'];
let ri = 0, ci = 0, del = false;
(function type() {
  const r = roles[ri], el = $('#role');
  el.textContent = r.slice(0, ci);
  if (!del && ci === r.length) { del = true; return setTimeout(type, 1400); }
  if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; }
  ci += del ? -1 : 1;
  setTimeout(type, del ? 35 : 80);
})();

// ========== Glowing cursor ==========
addEventListener('pointermove', e => {
  $('#glow').style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
});

// ========== 3D tilt on project cards ==========
$$('.card').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width - .5,
          y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = 'perspective(700px) rotateY(' + x * 14 + 'deg) rotateX(' + -y * 14 + 'deg) translateY(-6px)';
  });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});

// ========== Project popups ==========
const P = {
  eco: ['EcoTwin',
    'Hack2Hustle, SDG 4 hackathon, SRMIST | 26 Sep 2026 | built in 5 hours',
    'A digital twin of a campus. Users open a room, change a setting such as the AC temperature, and instantly see the effect on energy use and carbon emissions, with suggestions for greener choices. It makes everyday sustainability something you can experiment with.',
    ['Digital twin', 'Simulation', 'Green education']],
  nex: ['NexCare',
    'VMEDITHON 3.0, VIT Chennai | Sept 2026 | Team INNOVIX',
    'A smart hospital availability and recommendation system. It shows which hospitals have capacity right now and recommends the best option, so patients lose less time when it matters most. I pitched it to the review panel with my team.',
    ['Healthcare', 'Real-time', 'Recommendation']],
  bin: ['Smart dustbin',
    'Concept | Clean and Green Panchayat theme',
    'Village waste collection depends on people segregating waste by hand, and it often goes wrong. This bin uses a sensor to identify what is thrown in and routes it into the right compartment automatically, so recycling is easier and collection vehicles do less sorting.',
    ['Sensors', 'Hardware + software', 'Rural impact']],
  civ: ['AI CivicSense',
    'Smart City Complaint Intelligence System | team of 3, I lead',
    'Municipal complaints are handled manually, with weak prioritisation, so critical safety issues wait. CivicSense scores and ranks complaints so authorities act where it matters most. A working web prototype is built, and I ran 12 problem interviews (10 citizens, 2 officers). A ward pilot is the next step.',
    ['HTML/JS', 'Flask', 'MySQL', 'OpenCV', 'Google Maps API', 'Chart.js']]
};
const modal = $('#modal'), sheet = $('#sheet');
$$('.card').forEach(c => c.onclick = () => {
  const p = P[c.dataset.p];
  sheet.innerHTML = '<h3>' + p[0] + '</h3><p class="sub">' + p[1] + '</p><p>' + p[2] + '</p><div class="chips">' + p[3].map(t => '<span>' + t + '</span>').join('') + '</div><button class="x" id="cl">Close</button>';
  modal.classList.add('show');
  $('#cl').onclick = close;
  $('#cl').focus();
});
function close() {
  modal.classList.remove('show');
  setTimeout(() => sheet.classList.remove('wide'), 400);
}
modal.addEventListener('click', e => { if (e.target === modal) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

// ========== Learning path ==========
const S = [
  'Starting here: core Python, from first programs to small projects.',
  'Next: cleaning, exploring and visualising data with Python.',
  'Then: querying data with SQL and building dashboards that answer business questions.',
  'Then: machine learning fundamentals, my chosen domain.',
  'Long-term: a PhD path in quantum computing.'
];
const sb = $$('#steps button');
sb.forEach((b, i) => b.onclick = () => {
  sb.forEach(x => x.classList.remove('act'));
  b.classList.add('act');
  $('#stepTxt').textContent = S[i];
});
$('#stepTxt').textContent = S[0];

// ========== Contact form: sends to inbox, with a guaranteed fallback ==========
$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, m = $('#msg'), b = $('#send'), d = Object.fromEntries(new FormData(f));
  b.disabled = true;
  b.textContent = 'Sending...';
  m.textContent = '';
  let ok = false, note = '';
  try {
    const r = await fetch('https://formsubmit.co/ajax/mailpoojasha@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: d.name, email: d.email, message: d.message, _subject: 'Portfolio message from ' + d.name, _template: 'table' })
    });
    const j = await r.json();
    ok = r.ok && String(j.success) === 'true';
    note = j.message || '';
  } catch (x) {}
  if (ok && !/activat/i.test(note)) {
    m.textContent = 'Message sent. Thank you, I will reply soon.';
    f.reset();
  } else {
    const su = encodeURIComponent('Portfolio message from ' + d.name),
          bd = encodeURIComponent(d.message + '\n\nFrom: ' + d.name + ' (' + d.email + ')');
    const st = 'style="color:var(--aqua);font-weight:600"';
    m.innerHTML = 'Your message is ready. Tap to send it: <a ' + st + ' href="https://mail.google.com/mail/?view=cm&fs=1&to=mailpoojasha@gmail.com&su=' + su + '&body=' + bd + '" target="_blank" rel="noopener">Gmail</a> or <a ' + st + ' href="mailto:mailpoojasha@gmail.com?subject=' + su + '&body=' + bd + '">your mail app</a>.';
  }
  b.disabled = false;
  b.textContent = 'Send message';
});

// ========== Email: one reliable popup (Gmail, default mail app, or copy) ==========
const MAILTO = 'mailpoojasha@gmail.com', SUBJ = 'Hello Pooja';
const GWEB = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + MAILTO + '&su=' + encodeURIComponent(SUBJ);
const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

async function copyMail(btn) {
  try {
    await navigator.clipboard.writeText(MAILTO);
  } catch (x) {
    const t = document.createElement('textarea');
    t.value = MAILTO;
    document.body.appendChild(t);
    t.select();
    try { document.execCommand('copy'); } catch (y) {}
    t.remove();
  }
  const old = btn.textContent;
  btn.textContent = 'Copied: ' + MAILTO;
  setTimeout(() => btn.textContent = old, 2500);
}

function mailChooser() {
  sheet.classList.remove('wide');
  const dk = 'style="color:var(--deep);border-color:var(--deep)"';
  sheet.innerHTML = '<h3>Email me</h3><p class="sub">' + MAILTO + '</p><p>Choose how you would like to write to me.</p>'
    + '<p><a class="btn" id="mG" href="' + GWEB + '" target="_blank" rel="noopener">Open in Gmail</a></p>'
    + '<p><a class="btn alt" ' + dk + ' href="mailto:' + MAILTO + '?subject=' + encodeURIComponent(SUBJ) + '">Use my default mail app</a></p>'
    + '<p><button class="btn alt" ' + dk + ' id="cp2" type="button">Copy email address</button></p><button class="x" id="cl">Close</button>';
  modal.classList.add('show');
  $('#cl').onclick = close;
  $('#cp2').onclick = e => copyMail(e.target);
  if (isIOS) $('#mG').addEventListener('click', e => {
    e.preventDefault();
    location.href = 'googlegmail:///co?to=' + MAILTO + '&subject=' + encodeURIComponent(SUBJ);
    setTimeout(() => { if (!document.hidden) window.open(GWEB, '_blank'); }, 1200);
  });
}
$$('.mail').forEach(a => a.addEventListener('click', e => { e.preventDefault(); mailChooser(); }));
$('#copy').onclick = e => copyMail(e.target);

// ========== Resume download with a friendly fallback ==========
$('#resume').addEventListener('click', async e => {
  e.preventDefault();
  const m = $('#rmsg');
  m.textContent = '';
  try {
    const r = await fetch('resume.pdf', { method: 'HEAD' });
    if (!r.ok) throw 0;
    const a = document.createElement('a');
    a.href = 'resume.pdf';
    a.download = 'Pooja_Shankar_Resume.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch (x) {
    m.textContent = 'My resume is being updated. Please email me and I will send it right away.';
  }
});

// ========== Certificates (files live in the certs folder) ==========
const CERTS = {
  "nptel": ["NPTEL certificates", [
    ["The Joy of Computing using Python", "NPTEL Elite, IIT Madras | Jul-Oct 2026 | score 85%", "nptel-joy-of-computing", 1],
    ["United Nations Sustainable Development Goals", "NPTEL Elite, IIT Hyderabad | Jan-Apr 2026 | score 79%", "nptel-un-sdgs", 1]
  ]],
  "courses": ["Online course certificates", [
    ["Unleashing the Power of AI Agents", "IBM SkillsBuild | 25 Oct 2025", "ibm-ai-agents", 1],
    ["Introduction to Retrieval Augmented Generation", "IBM SkillsBuild | 25 Oct 2025", "ibm-rag", 1],
    ["Classifying Data Using IBM Granite", "IBM SkillsBuild | 25 Oct 2025", "ibm-granite", 1],
    ["The Rise of Multiagent Systems", "IBM SkillsBuild | 26 Oct 2025", "ibm-multiagent", 1],
    ["Use Generative AI for Software Development", "IBM SkillsBuild | 25 Oct 2025", "ibm-genai-software", 1],
    ["Microsoft Digital Productivity", "Microsoft with Skill India Digital Hub | 6 Aug 2026 | 16 hours", "microsoft-digital-productivity", 1]
  ]],
  "workshops": ["Workshop and webinar certificates", [
    ["Data Visualization workshop, TEXUS’26", "SRM Institute of Science and Technology | 24 Feb 2026", "texus-data-visualization", 1],
    ["Two-Day GitHub Training Programme", "Skill Development Club, Sri Sairam | 30 Sep to 1 Oct 2026", "github-training", 1],
    ["Next-Gen Coding", "IEEE TEMS workshop, Sri Sairam | 29 Jan 2026", "next-gen-coding", 0],
    ["Information Literacy and Cyber Safety", "Govt. of Tamil Nadu Fact Check Unit | 11 Feb 2026", "cyber-safety", 1],
    ["How Entrepreneurs Turn Problems into Opportunities", "IRWOG | 6 Feb 2026", "irwog-entrepreneurs", 1],
    ["Soft Skill Development", "IRWOG with IEEE Education Society | 14 Feb 2026", "irwog-soft-skills", 1],
    ["Master CATIA webinar", "GUVI | 12 Nov 2025", "guvi-catia", 0]
  ]],
  "programs": ["Quizzes, programs and pledges", [
    ["Two Days Immersion Program on LSDGs", "Tamil Nadu State Institute of Rural Development | 4 to 5 Feb 2026", "immersion-lsdgs", 1],
    ["Voters’ Pledge", "Election Commission of India (SVEEP) | 3 Apr 2026", "voters-pledge", 0],
    ["Nasha Mukt Bharat pledge", "Government of India | 24 Jan 2026", "nasha-mukt-pledge", 1],
    ["Quiz on Nasha Mukti", "MY Bharat, Ministry of Youth Affairs and Sports | 11 Jul 2026", "mybharat-nasha-mukti-quiz", 0],
    ["MY Bharat Budget Quest 2026", "MY Bharat | 9 Feb 2026", "mybharat-budget-quest", 0],
    ["MY Bharat registration", "Ministry of Youth Affairs and Sports", "mybharat-registration", 1],
    ["Nobel Prize 2025 Quiz", "TASS and Raman Research Foundation | 11 to 18 Oct 2025", "nobel-quiz-2025", 1]
  ]]
};

const lb = $('#lb');
function showCert(i) {
  const img = 'certs/' + i[2] + '.jpg';
  $('#lbimg').src = img;
  $('#lbimg').alt = i[0];
  $('#lbcap').textContent = i[0] + ' | ' + i[1];
  const pdf = $('#lbpdf');
  if (i[3]) { pdf.href = 'certs/' + i[2] + '.pdf'; pdf.style.display = ''; }
  else pdf.style.display = 'none';
  lb.classList.add('show');
}
$('#lbx').onclick = () => lb.classList.remove('show');
lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('show'); });
addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('show'); });

$$('.cc').forEach(c => c.onclick = () => {
  const d = CERTS[c.dataset.c], list = d[1];
  sheet.classList.add('wide');
  sheet.innerHTML = '<h3>' + d[0] + '</h3><p class="sub">' + list.length + ' certificates. Tap one to view it.</p><div class="gal">' + list.map(i =>
    '<a href="certs/' + i[2] + '.jpg"><img loading="lazy" src="certs/' + i[2] + '.jpg" alt="' + i[0] + '"><b>' + i[0] + '</b><small>' + i[1] + '</small></a>').join('') + '</div><button class="x" id="cl">Close</button>';
  sheet.querySelectorAll('.gal a').forEach((a, k) => a.onclick = e => { e.preventDefault(); showCert(list[k]); });
  sheet.querySelectorAll('.gal img').forEach(im => im.onerror = () => {
    const sp = document.createElement('span');
    sp.className = 'miss';
    sp.textContent = 'Image not found: ' + im.getAttribute('src') + '. Upload the certs folder next to index.html.';
    im.replaceWith(sp);
  });
  modal.classList.add('show');
  $('#cl').onclick = close;
  $('#cl').focus();
});

// ========== Tilt for achievement and certificate cards ==========
$$('.cc,.ac').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width - .5,
          y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = 'perspective(700px) rotateY(' + x * 12 + 'deg) rotateX(' + -y * 12 + 'deg) translateY(-6px)';
  });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});