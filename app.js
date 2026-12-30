const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const img = id => `https://images.unsplash.com/photo-${id}?w=800&q=80`;

// Real release titles; covers are stock placeholders
$('#releases').innerHTML = [['Orekelewa','1493225457124-a3eb161ffa5f'],['Mother\'s Tongue','1511671782779-c97d3d27a1d4'],['Duro','1470225620780-dba8ba36b745']]
.map(([t,i]) => `<div class="col-md-4 reveal"><article class="panel p-3 h-100"><img class="cover" loading="lazy" src="${img(i)}" alt="${t} cover"><h4 class="mt-3">${t}</h4><p class="muted">Ayo Keeng</p><a class="btn btn-outline-light btn-sm" href="https://open.spotify.com/artist/3xGIpDa2RkVTKMi8EDWex2" target="_blank" rel="noopener">Play on Spotify</a></article></div>`).join('');

$('#eventList').innerHTML = ['Music Concert','Artiste Showcase','Party Groove','Jam Session','Festivals'].map(e => `<div class="panel p-3 p-md-4 mb-3 d-flex flex-wrap gap-3 align-items-center reveal"><div class="me-auto"><h4 class="mb-0">${e}</h4><small class="muted">Date and venue to be announced</small></div><button class="btn btn-outline-light btn-sm" data-event="${e}" data-kind="Tickets">Get Tickets</button><button class="btn btn-gold btn-sm" data-event="${e}" data-kind="Book Artist">Book Artist</button></div>`).join('');

$('#services').innerHTML = [['mic','Talent Management','Nurturing young talent, from songwriting to stage performance.'],['stars','Social Media Branding','Giving our artistes the strongest identity across social platforms.'],['megaphone','Marketing','Promoting new releases and creating media buzz that reaches the right audience.'],['lightbulb','Consultancy','Advice on the music business, its stakeholders and best practices.']]
.map(([i,t,d]) => `<div class="col-sm-6 col-lg-3 reveal"><div class="panel p-4 h-100"><i class="bi bi-${i} gold fs-1"></i><h4 class="fs-5 mt-3">${t}</h4><p class="muted mb-0">${d}</p></div></div>`).join('');

const bookModal = new bootstrap.Modal('#bookModal');
let pick;
$('#eventList').addEventListener('click', e => {
  const b = e.target.closest('[data-event]');
  if (!b) return;
  pick = {...b.dataset};
  $('#bookTitle').textContent = `${pick.kind}: ${pick.event}`;
  bookModal.show();
});
$('#goForm').addEventListener('click', () => {
  $('#bookModal').addEventListener('hidden.bs.modal', () => {
    $('#type').value = pick.kind;
    $('#message').value = `I'm enquiring about: ${pick.event}. `;
    $('#contact').scrollIntoView({behavior:'smooth'});
  }, {once:true});
  bookModal.hide();
});

$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  $(a.getAttribute('href')).scrollIntoView({behavior:'smooth'});
  bootstrap.Collapse.getInstance($('#menu'))?.hide();
}));

function spy(){
  let current = 'home';
  $$('header[id],section[id]').forEach(s => { if (s.getBoundingClientRect().top < 150) current = s.id; });
  $$('.nav-link').forEach(l => l.classList.toggle('active', l.hash === '#' + current));
}
addEventListener('scroll', spy, {passive:true}); spy();

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('show'); io.unobserve(x.target); }
  }), {threshold:.1});
  $$('.reveal').forEach(el => io.observe(el));
}

const now = new Date();
$('#date').min = new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
const mark = f => {
  const ok = f.checkValidity() && !(f.required && !f.value.trim());
  f.classList.toggle('is-invalid', !ok);
  f.classList.toggle('is-valid', ok);
  return ok;
};
// Opens the visitor's email app; swap for a form service to send directly
function send(subject, body){
  location.href = `mailto:keengdomentertainment@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('.toast-body').textContent = 'Almost done: press send in your email app to complete your request.';
  bootstrap.Toast.getOrCreateInstance('#toast', {delay:6000}).show();
}
$$('#booking,#news').forEach(form => {
  const fields = [...form.querySelectorAll('input,select,textarea')];
  fields.forEach(f => f.addEventListener('input', () => mark(f)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!fields.map(mark).every(Boolean)) return form.querySelector('.is-invalid').focus();
    if (form.id === 'news') send('Newsletter signup', `Please subscribe ${$('#newsEmail').value}`);
    else send(`${$('#type').value} enquiry`, `Name: ${$('#name').value}\nEmail: ${$('#email').value}\nDate: ${$('#date').value || 'Not specified'}\n\n${$('#message').value}`);
  });
});
