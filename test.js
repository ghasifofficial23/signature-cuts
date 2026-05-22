
/* ── CURSOR ── */
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
(function animateCursor() {
  cursor.style.left = mx + 'px';
  cursor.style.top = my + 'px';
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top = ry + 'px';
  requestAnimationFrame(animateCursor);
})();
document.querySelectorAll('a,button,.book-arrow,.book-select-btn,.testimonial-card').forEach(el => {
  el.addEventListener('mouseenter', () => { cursor.classList.add('hover'); ring.classList.add('hover'); });
  el.addEventListener('mouseleave', () => { cursor.classList.remove('hover'); ring.classList.remove('hover'); });
});

/* ── NAV SCROLL ── */
window.addEventListener('scroll', () => {
  document.getElementById('mainNav').classList.toggle('scrolled', window.scrollY > 60);
});

/* ── HERO PARALLAX (fixed background translation) ── */
const heroParallax = document.getElementById('heroParallax');
window.addEventListener('scroll', () => {
  const scroll = window.scrollY;
  heroParallax.style.transform = `translateY(${scroll * 0.3}px)`;
});

/* ── HERO CANVAS VIDEO PLAYER ── */
const heroCanvas = document.getElementById('heroCanvas');
const heroFallback = document.getElementById('heroFallback');
const ctx = heroCanvas.getContext('2d');
const frameCount = 151;
const images = [];
let loadedCount = 0;
let animationFrameId = null;
let playbackStarted = false;
let isScrollDriven = false;
let scrollTimeout = null;

// Preload sequence
const framePrefix = 'animated%20videos/hero_section/ezgif-frame-';
for (let i = 1; i <= frameCount; i++) {
  const img = new Image();
  img.src = `${framePrefix}${i.toString().padStart(3, '0')}.jpg`;
  
  const onImageLoad = () => {
    loadedCount++;
    // Start playback early — after 10 frames, not all 151
    if (loadedCount >= 10 && !playbackStarted) {
      playbackStarted = true;
      startPlayback();
    }
  };
  
  img.onload = onImageLoad;
  img.onerror = onImageLoad; // Continue even if frame fails
  images.push(img);
}

function resizeCanvas() {
  const rect = heroCanvas.parentElement.getBoundingClientRect();
  heroCanvas.width = rect.width;
  heroCanvas.height = rect.height;
  drawFrame(); // Draw current frame immediately on resize
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let frameIndex = 0;
let lastTime = 0;
const fps = 24;
const interval = 1000 / fps;

function drawFrame() {
  const img = images[frameIndex];
  if (img && img.complete && img.naturalWidth > 0) {
    const canvasWidth = heroCanvas.width;
    const canvasHeight = heroCanvas.height;
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;
    
    // cover fit calculations
    const scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
    const x = (canvasWidth - imgWidth * scale) / 2;
    const y = (canvasHeight - imgHeight * scale) / 2;
    
    ctx.drawImage(img, x, y, imgWidth * scale, imgHeight * scale);
  }
}

function animate(timestamp) {
  if (isScrollDriven) {
    animationFrameId = requestAnimationFrame(animate);
    return;
  }
  if (!lastTime) lastTime = timestamp;
  const elapsed = timestamp - lastTime;
  
  if (elapsed >= interval) {
    drawFrame();
    frameIndex = (frameIndex + 1) % frameCount;
    lastTime = timestamp - (elapsed % interval);
  }
  
  animationFrameId = requestAnimationFrame(animate);
}

// Scroll-driven video: tie scroll position to frame index for cinematic effect
window.addEventListener('scroll', () => {
  if (!playbackStarted) return;
  const scrollY = window.scrollY;
  const heroH = document.getElementById('hero').offsetHeight;
  if (scrollY <= heroH * 1.5) {
    isScrollDriven = true;
    const progress = Math.min(scrollY / (heroH * 1.2), 1);
    frameIndex = Math.min(Math.floor(progress * (frameCount - 1)), frameCount - 1);
    frameIndex = Math.max(0, frameIndex);
    drawFrame();
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isScrollDriven = false;
      lastTime = 0;
    }, 1500);
  } else {
    isScrollDriven = false;
  }
}, { passive: true });

function startPlayback() {
  resizeCanvas();
  // Fade in canvas
  heroCanvas.style.opacity = '1';
  
  // Fade out fallback scene
  if (heroFallback) {
    heroFallback.style.opacity = '0';
    setTimeout(() => {
      heroFallback.style.display = 'none';
    }, 1000);
  }
  
  requestAnimationFrame(animate);
}

/* ── REVEAL ON SCROLL ── */
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
  });
}, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
revealEls.forEach(el => observer.observe(el));

/* Scroll-based fallback for reveal animations */
function checkReveals() {
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight - 30 && rect.bottom > 0) {
      el.classList.add('visible');
    }
  });
}
window.addEventListener('scroll', checkReveals, { passive: true });
setTimeout(checkReveals, 200);
setTimeout(checkReveals, 1000);

/* ── PARALLAX SECTIONS ── */
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  document.querySelectorAll('.section-title').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      const factor = (window.innerHeight - rect.top) / window.innerHeight;
      el.style.transform = `translateY(${factor * -12}px)`;
    }
  });
});

/* ── BOOK COVER OPEN ── */
let bookOpen = false;
document.getElementById('bookCover').addEventListener('click', () => {
  if (!bookOpen) {
    document.getElementById('bookCover').classList.add('open');
    bookOpen = true;
    document.getElementById('bookCover').querySelector('.book-cover-sub').textContent = 'Open';
  }
});

/* ── FLIP BOOK ── */
let currentPage = 0;
const totalPages = 6;

function updateBook() {
  document.querySelectorAll('.page').forEach((p, i) => {
    p.classList.toggle('active', i === currentPage);
  });
  document.getElementById('bookIndicator').textContent = `${currentPage + 1} / ${totalPages}`;
  if (!bookOpen) {
    document.getElementById('bookCover').classList.add('open');
    bookOpen = true;
  }
}

function turnPage(dir) {
  const next = currentPage + dir;
  if (next < 0 || next >= totalPages) return;
  const currentEl = document.getElementById(`page-${currentPage}`);
  currentEl.classList.add(dir > 0 ? 'flipping' : 'flipping-back');
  setTimeout(() => {
    currentEl.classList.remove('flipping', 'flipping-back', 'active');
    currentPage = next;
    updateBook();
  }, 400);
}

/* ── SELECT SERVICE & AUTO-FILL BOOKING ── */
function selectService(name, price) {
  const select = document.getElementById('serviceSelect');
  for (let opt of select.options) {
    if (opt.text.startsWith(name)) { select.value = opt.value || opt.text; break; }
  }
  const group = document.getElementById('selectedServiceGroup');
  group.style.display = 'flex';
  document.getElementById('selectedServiceTag').innerHTML = `
    <div class="selected-service-tag">
      ✦ ${name} — ${price}
      <span class="tag-remove" onclick="clearService()">✕</span>
    </div>`;
  showToast(`"${name}" selected`, 'Scroll down to complete your booking');
  setTimeout(() => {
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 600);
}

function clearService() {
  document.getElementById('selectedServiceGroup').style.display = 'none';
  document.getElementById('serviceSelect').value = '';
}

function showToast(title, msg) {
  const t = document.getElementById('toast');
  t.querySelector('.toast-title').textContent = title;
  document.getElementById('toastMsg').textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

/* ── BARBER CAROUSEL ── */
let currentBarber = 0;
const totalBarbers = 3;

function slideBarber(dir) {
  currentBarber = (currentBarber + dir + totalBarbers) % totalBarbers;
  updateBarberCarousel();
}
function goToBarber(i) {
  currentBarber = i;
  updateBarberCarousel();
}
function updateBarberCarousel() {
  document.getElementById('barbersTrack').style.transform = `translateX(-${currentBarber * 100}%)`;
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === currentBarber));
}

/* Auto-slide barbers */
setInterval(() => slideBarber(1), 7000);

/* Touch/swipe for carousel */
let touchStartX = 0;
const track = document.getElementById('barbersTrack');
track.addEventListener('touchstart', e => touchStartX = e.changedTouches[0].screenX, { passive: true });
track.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].screenX;
  if (Math.abs(diff) > 50) slideBarber(diff > 0 ? 1 : -1);
}, { passive: true });

/* ── BOOKING SUBMIT ── */
function submitBooking() {
  const fname = document.getElementById('fname').value;
  const phone = document.getElementById('phone').value;
  const service = document.getElementById('serviceSelect').value;
  const date = document.getElementById('bdate').value;
  if (!fname || !phone || !service || !date) {
    showToast('Missing Fields', 'Please fill in all required fields');
    return;
  }
  showToast('Appointment Confirmed! ✦', `${fname}, we'll see you on ${new Date(date).toLocaleDateString('en-PK', {weekday:'long',month:'long',day:'numeric'})}`);
  document.getElementById('bookingForm').innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:60px 0">
      <div style="font-family:var(--font-display);font-size:80px;color:var(--gold);line-height:1">✦</div>
      <div style="font-family:var(--font-display);font-size:40px;letter-spacing:4px;color:var(--cream);margin:16px 0">CONFIRMED</div>
      <p style="font-family:var(--font-elegant);font-style:italic;font-size:18px;color:var(--cream-dim)">
        We'll be in touch shortly, ${fname}.<br>Thank you for choosing Signature Cuts.
      </p>
    </div>`;
}

/* ── KEYBOARD NAV for book ── */
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') turnPage(1);
  if (e.key === 'ArrowLeft') turnPage(-1);
});
