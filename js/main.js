document.addEventListener('DOMContentLoaded', () => {

  const sidebar = document.getElementById('sidebar');
  const hamburger = document.getElementById('hamburger');
  const overlay = document.getElementById('overlay');
  const navItems = document.querySelectorAll('.nav-item');
  const pages = document.querySelectorAll('.page');
  const SERVER_IP = '198.51.100.1:2302';

  // ── Sidebar toggle (mobile) ──
  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', openSidebar);
  }

  if (overlay) {
    overlay.addEventListener('click', closeSidebar);
  }

  // ── Navigation ──
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const pageId = item.getAttribute('data-page');
      if (!pageId) return;

      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      pages.forEach(p => p.classList.remove('active'));
      const target = document.getElementById(pageId);
      if (target) target.classList.add('active');

      if (window.innerWidth <= 768) {
        closeSidebar();
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // ── Copy IP ──
  const btnIp = document.getElementById('btn-ip');
  if (btnIp) {
    btnIp.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(SERVER_IP);
        btnIp.classList.add('copied');
        const original = btnIp.innerHTML;
        btnIp.innerHTML = '✓ IP Copiada';

        setTimeout(() => {
          btnIp.classList.remove('copied');
          btnIp.innerHTML = original;
        }, 2500);
      } catch {
        prompt('Copia la IP manualmente:', SERVER_IP);
      }
    });
  }

  // ── Animated counter (stats) ──
  function animateCounter(el, target) {
    const duration = 1500;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString();
      }
    }

    requestAnimationFrame(update);
  }

  const counters = document.querySelectorAll('[data-counter]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-counter'), 10);
        animateCounter(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));

  // ── Server status from Battlemetrics ──
  const SERVER_BM_ID = '39482380';
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');
  const playersEl = document.getElementById('players-count');
  const versionEl = document.getElementById('server-version');

  async function fetchServerStatus() {
    try {
      const res = await fetch(`https://api.battlemetrics.com/servers/${SERVER_BM_ID}`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const attrs = data.data.attributes;

      const online = attrs.status === 'online';

      if (statusDot && statusText) {
        statusDot.className = online ? 'status-dot online' : 'status-dot offline';
        statusText.textContent = online ? 'Online' : 'Offline';
        statusText.className = online ? 'value online' : 'value offline';
      }

      if (playersEl) {
        playersEl.textContent = `${attrs.players}/${attrs.maxPlayers}`;
      }

      if (versionEl) {
        versionEl.textContent = attrs.details.version;
      }
    } catch {
      if (statusDot && statusText) {
        statusDot.className = 'status-dot offline';
        statusText.textContent = 'Sin conexión';
        statusText.className = 'value offline';
      }
      if (playersEl) playersEl.textContent = '--/--';
    }
  }

  fetchServerStatus();
  setInterval(fetchServerStatus, 5000);
});
