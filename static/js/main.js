/* =========================================================================
   DROP Portfolio — main.js
   Three.js droplet scene · scroll reveals · magnetic tilt · Brevo contact form
   ========================================================================= */
document.getElementById('year').textContent = new Date().getFullYear();

/* -------------------------------------------------------------------------
   Custom cursor
   ------------------------------------------------------------------------- */
const cursorDrop = document.getElementById('cursorDrop');
let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
let curX = mouseX, curY = mouseY;

if (cursorDrop) {
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
  });
  document.querySelectorAll('a, button, input, textarea').forEach(el => {
    el.addEventListener('mouseenter', () => cursorDrop.classList.add('is-active'));
    el.addEventListener('mouseleave', () => cursorDrop.classList.remove('is-active'));
  });
  (function animateCursor() {
    curX += (mouseX - curX) * 0.18;
    curY += (mouseY - curY) * 0.18;
    cursorDrop.style.transform = `translate(${curX}px, ${curY}px) translate(-50%,-50%) rotate(-45deg)`;
    requestAnimationFrame(animateCursor);
  })();
}

/* -------------------------------------------------------------------------
   Scroll progress rail
   ------------------------------------------------------------------------- */
const progressFill = document.getElementById('progressFill');
function updateProgress() {
  const h = document.documentElement;
  const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
  if (progressFill) progressFill.style.width = scrolled + '%';
}
document.addEventListener('scroll', updateProgress, { passive: true });

/* -------------------------------------------------------------------------
   Nav hide-on-scroll-down
   ------------------------------------------------------------------------- */
const nav = document.getElementById('siteNav');
let lastY = window.scrollY;
document.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y > lastY && y > 140) nav.classList.add('nav--hidden');
  else nav.classList.remove('nav--hidden');
  lastY = y;
}, { passive: true });

const burger = document.getElementById('navBurger');
const navLinks = document.querySelector('.nav-links');
if (burger) {
  burger.addEventListener('click', () => navLinks.classList.toggle('is-open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('is-open')));
}

/* -------------------------------------------------------------------------
   Scroll reveal
   ------------------------------------------------------------------------- */
const revealEls = document.querySelectorAll('[data-reveal]');
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('is-visible'), i * 60);
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => io.observe(el));

/* -------------------------------------------------------------------------
   Role-cycle text
   ------------------------------------------------------------------------- */
const roleItems = document.querySelectorAll('.role-item');
let roleIdx = 0;
if (roleItems.length) {
  setInterval(() => {
    roleItems[roleIdx].classList.remove('is-active');
    roleItems[roleIdx].classList.add('is-leaving');
    const prev = roleIdx;
    roleIdx = (roleIdx + 1) % roleItems.length;
    setTimeout(() => {
      roleItems[prev].classList.remove('is-leaving');
    }, 500);
    roleItems[roleIdx].classList.add('is-active');
  }, 2600);
}

/* -------------------------------------------------------------------------
   3D tilt for cards (mouse-reactive, "movable" feel)
   ------------------------------------------------------------------------- */
document.querySelectorAll('[data-tilt]').forEach(card => {
  let bounds;
  const strength = 10;

  card.addEventListener('mouseenter', () => {
    bounds = card.getBoundingClientRect();
  });
  card.addEventListener('mousemove', (e) => {
    if (!bounds) bounds = card.getBoundingClientRect();
    const x = (e.clientX - bounds.left) / bounds.width - 0.5;
    const y = (e.clientY - bounds.top) / bounds.height - 0.5;
    card.style.transform = `perspective(1000px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateY(0)';
  });
});

/* -------------------------------------------------------------------------
   Three.js — the signature "drop" scene
   ------------------------------------------------------------------------- */
function buildDropScene(canvasId, { density = 1, scale = 1, cameraZ = 8, offsetX = 0 } = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, canvas.parentElement.clientWidth / canvas.parentElement.clientHeight, 0.1, 100);
  camera.position.set(0, 0, cameraZ);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  function resize() {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /* --- the droplet: icosahedron core with wireframe shell --- */
  const group = new THREE.Group();

  const coreGeo = new THREE.IcosahedronGeometry(1.6, 2);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.55
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  const shellGeo = new THREE.IcosahedronGeometry(1.62, 1);
  const shellMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.25
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  group.add(shell);

  const innerGeo = new THREE.IcosahedronGeometry(0.9, 1);
  const innerMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.35 });
  const inner = new THREE.Mesh(innerGeo, innerMat);
  group.add(inner);

  group.scale.setScalar(scale);
  group.position.x = offsetX;
  scene.add(group);

  /* --- ambient particle field (echoes the logo's motion-dash motif) --- */
  const particleCount = Math.floor(260 * density);
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x8b5cf6, size: 0.035, transparent: true, opacity: 0.6
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  /* --- pointer parallax --- */
  let targetRotX = 0, targetRotY = 0;
  let px = 0, py = 0;
  window.addEventListener('mousemove', (e) => {
    px = (e.clientX / window.innerWidth) * 2 - 1;
    py = (e.clientY / window.innerHeight) * 2 - 1;
    targetRotY = px * 0.5;
    targetRotX = py * 0.35;
  });

  let raf;
  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();

    group.rotation.y += 0.0028;
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, 0.04);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, group.rotation.y + targetRotY * 0.02, 0.04);
    group.position.y = Math.sin(t * 0.6) * 0.15;

    shell.rotation.x -= 0.0016;
    inner.rotation.y -= 0.004;

    particles.rotation.y = t * 0.015;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px * 0.6, 0.03);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, -py * 0.4, 0.03);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  tick();

  // Pause rendering when off-screen to save resources
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting && raf) {
        cancelAnimationFrame(raf);
        raf = null;
      } else if (entry.isIntersecting && !raf) {
        tick();
      }
    });
  }, { threshold: 0.01 });
  sectionObserver.observe(canvas.parentElement);
}

buildDropScene('scene', { density: 1, scale: 1, cameraZ: 8, offsetX: 0 });
buildDropScene('sceneContact', { density: 0.35, scale: 0.55, cameraZ: 9, offsetX: 2.6 });

/* -------------------------------------------------------------------------
   Certificate code copy-to-clipboard
   ------------------------------------------------------------------------- */
const certCopyBtn = document.getElementById('certCopyBtn');
const certCode = document.getElementById('certCode');

function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (err) {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // fall through to fallbackCopy
    }
  }
  return fallbackCopy(text);
}

if (certCopyBtn && certCode) {
  certCopyBtn.addEventListener('click', async () => {
    const success = await copyText(certCode.textContent.trim());
    if (success) {
      certCopyBtn.textContent = 'Copied ✓';
      certCopyBtn.classList.add('is-copied');
      setTimeout(() => {
        certCopyBtn.textContent = 'Copy code';
        certCopyBtn.classList.remove('is-copied');
      }, 2000);
    } else {
      // Last resort: select the code text so the person can Ctrl/Cmd+C manually
      const range = document.createRange();
      range.selectNodeContents(certCode);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      certCopyBtn.textContent = 'Select & press Ctrl/Cmd+C';
      setTimeout(() => { certCopyBtn.textContent = 'Copy code'; }, 3000);
    }
  });
}

/* -------------------------------------------------------------------------
   Contact form → /contact (Brevo)
   ------------------------------------------------------------------------- */
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    status.className = 'form-status';
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Sending…';

    const payload = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      subject: document.getElementById('subject').value,
      message: document.getElementById('message').value,
    };

    try {
      const res = await fetch('/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.ok) {
        status.textContent = data.message || 'Message sent!';
        status.classList.add('is-ok');
        form.reset();
      } else {
        status.textContent = data.error || 'Something went wrong.';
        status.classList.add('is-error');
      }
    } catch (err) {
      status.textContent = 'Network error — please try again.';
      status.classList.add('is-error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = 'Send message';
    }
  });
}
