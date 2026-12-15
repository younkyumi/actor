/* 배우 윤규미 — 공통 스크립트
   - 폰이면 윅스처럼 320px 판으로 보여 줌 (주소 끝에 ?m=1 을 붙이면 컴퓨터에서도 폰 판 미리보기)
   - 프로필·사진·영상은 data/profile.json 한 파일을 읽어서 그림 */
(function () {
  var q = location.search;
  var phone = /[?&]m=1/.test(q) || (Math.min(screen.width, screen.height) < 600 && !/[?&]m=0/.test(q));
  if (phone) {
    document.documentElement.classList.add('m');
    var vp = document.querySelector('meta[name=viewport]');
    if (vp && !/[?&]m=1/.test(q)) vp.setAttribute('content', 'width=320');
  }
})();

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
// ==형광펜==, !!빨강!!, ##검정##
function deco(s) {
  return esc(s)
    .replace(/!!(.+?)!!/g, '<span class="r">$1</span>')
    .replace(/==(.+?)==/g, '<mark>$1</mark>')
    .replace(/##(.+?)##/g, '<span class="k">$1</span>');
}
function loadData() {
  return fetch('data/profile.json', { cache: 'no-cache' }).then(function (r) { return r.json(); });
}

document.addEventListener('DOMContentLoaded', function () {
  // 폰 메뉴
  var b = document.querySelector('.burger'), mn = document.querySelector('.mnav');
  if (b && mn) b.addEventListener('click', function () { mn.classList.toggle('open'); });

  var page = document.body.getAttribute('data-page');
  if (page === 'profile') loadData().then(renderProfile).catch(showErr);
  if (page === 'photo') loadData().then(renderPhotos).catch(showErr);
  if (page === 'video') loadData().then(renderVideos).catch(showErr);
  if (page === 'profile') setupForm();
});

function showErr(e) {
  var box = document.querySelector('[data-fill]');
  if (box) box.innerHTML = '<p style="color:#c00;font:14px sans-serif;padding:20px">data/profile.json 을 읽지 못했어요. 쉼표·따옴표를 확인해 주세요.<br>' + esc(e) + '</p>';
}

/* ---------- 프로필 ---------- */
function renderProfile(d) {
  document.querySelector('.p-name').textContent = d['이름'];
  document.querySelector('.p-aka').innerHTML = esc(d['예전이름']) + '<br>&nbsp;';
  var h = '<ul>';
  (d['기본정보'] || []).forEach(function (t) { h += '<li><span>' + deco(t) + '</span></li>'; });
  h += '<li><span>경력</span></li></ul>';
  (d['경력'] || []).forEach(function (sec) {
    var cls = (sec['제목색'] === '주황' ? 'orange' : '') + (sec['깊게'] ? ' deep' : '');
    h += '<div class="sec ' + cls + '">';
    h += '<div class="lab"><span>- ' + esc(sec['분류']) + '</span></div><div class="blank"></div>';
    (sec['목록'] || []).forEach(function (it) {
      var lines = String(it['제목']).split('\n');
      h += '<div class="h">' + deco(lines[0]);
      for (var i = 1; i < lines.length; i++) h += '<span class="cont">' + deco(lines[i]) + '</span>';
      h += '</div>';
      (it['설명'] || []).forEach(function (s) { h += '<div class="s">' + deco(s) + '</div>'; });
    });
    h += '<div class="blank"></div></div>';
  });
  document.querySelector('.cv').innerHTML = h;

  var c = d['연락'] || {};
  document.querySelector('.c-title').textContent = c['제목'] || 'Contact';
  var m = document.querySelector('.c-mail');
  m.textContent = c['메일']; m.href = 'mailto:' + c['메일'];
  var tel = document.querySelector('.c-tel');
  if (c['전화']) tel.textContent = 'Tel: ' + c['전화'];
  else tel.style.display = 'none';
  var lin = document.querySelector('.c-in');
  if (c['링크드인']) lin.querySelector('a').href = c['링크드인'];
  else lin.style.display = 'none';
  if (!c['전화'] && !c['링크드인']) document.querySelector('.contact .gap2').style.display = 'none';
  document.querySelector('.insta').href = c['인스타그램'];
  document.querySelector('.form').setAttribute('data-to', c['메일']);
}

/* 문의 폼: 윅스 폼 대신 메일 앱을 열어 보내기 (서버 없음) */
function setupForm() {
  var f = document.querySelector('.form');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = f.elements.name.value.trim(), mail = f.elements.email.value.trim();
    if (!name || !/^.+@.+\.[a-zA-Z]{2,63}$/.test(mail)) { (name ? f.elements.email : f.elements.name).focus(); return; }
    var subj = f.elements.subject.value.trim() || '홈페이지 문의';
    var body = '이름: ' + name + '\n이메일: ' + mail + '\n\n' + f.elements.message.value;
    location.href = 'mailto:' + f.getAttribute('data-to') + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    document.querySelector('.f-ok').classList.add('show');
  });
}

/* ---------- 사진 (3단 벽돌 배치 + 크게 보기) ---------- */
function renderPhotos(d) {
  var list = d['사진'] || [], box = document.querySelector('.masonry');
  var cols = [], hts = [0, 0, 0];
  for (var i = 0; i < 3; i++) { cols[i] = document.createElement('div'); cols[i].className = 'col'; box.appendChild(cols[i]); }
  var imgs = list.map(function (src) { return new Promise(function (ok) { var im = new Image(); im.onload = im.onerror = function () { ok(im); }; im.src = src; }); });
  Promise.all(imgs).then(function (ims) {
    ims.forEach(function (im, idx) {
      var ratio = im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1.5;
      var k = hts.indexOf(Math.min.apply(null, hts));
      var a = document.createElement('a'); a.href = list[idx]; a.setAttribute('data-i', idx);
      var img = document.createElement('img'); img.src = list[idx]; img.alt = '배우 윤규미 사진 ' + (idx + 1); img.loading = 'lazy';
      img.width = 318; img.height = Math.round(318 * ratio);
      a.appendChild(img); cols[k].appendChild(a); hts[k] += ratio + 0.04;
      a.addEventListener('click', function (e) { e.preventDefault(); openLb(idx); });
    });
  });
  var lb = document.querySelector('.lb'), lbImg = lb.querySelector('img'), cur = 0;
  function openLb(i) { cur = (i + list.length) % list.length; lbImg.src = list[cur]; lb.classList.add('open'); }
  lb.querySelector('.x').onclick = function () { lb.classList.remove('open'); };
  lb.querySelector('.pv').onclick = function (e) { e.stopPropagation(); openLb(cur - 1); };
  lb.querySelector('.nx').onclick = function (e) { e.stopPropagation(); openLb(cur + 1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lb.classList.remove('open');
    if (e.key === 'ArrowLeft') openLb(cur - 1);
    if (e.key === 'ArrowRight') openLb(cur + 1);
  });
}

/* ---------- 영상 ---------- */
function renderVideos(d) {
  var box = document.querySelector('.videos'), h = '';
  (d['영상'] || []).forEach(function (v) {
    var id = encodeURIComponent(v['유튜브']);
    h += '<div class="v"><div class="frame"><iframe src="https://www.youtube.com/embed/' + id +
      '?rel=0' + (v['자동재생'] ? '&autoplay=1&mute=1' : '') + '" title="' + esc(v['설명']) + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p>' +
      esc(v['설명']) + '</p>' +
      (v['링크'] ? '<a class="more" href="' + esc(v['링크']) + '" target="_blank" rel="noopener">' + esc(v['링크글'] || '더 보기') + ' →</a>' : '') +
      '</div>';
  });
  box.innerHTML = h;
}
