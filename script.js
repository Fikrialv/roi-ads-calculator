const form = document.getElementById('adsForm');
const resetBtn = document.getElementById('resetBtn');
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');
const progress = document.getElementById('progress');
const statusCard = document.getElementById('statusCard');

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

function getNumber(id) {
  return Number(document.getElementById(id).value || 0);
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function updateStatus(status, description, type = 'neutral') {
  setText('statusText', status);
  setText('statusDesc', description);
  statusCard.classList.remove('good', 'bad');
  if (type !== 'neutral') statusCard.classList.add(type);
}

function calculate() {
  const spend = getNumber('adSpend');
  const revenue = getNumber('revenue');
  const cost = getNumber('cost');
  const orders = Math.max(getNumber('orders'), 1);

  const totalCost = spend + cost;
  const profit = revenue - totalCost;
  const roas = spend > 0 ? revenue / spend : 0;
  const roi = totalCost > 0 ? (profit / totalCost) * 100 : 0;
  const cpo = spend / orders;
  const breakEvenRoas = spend > 0 ? totalCost / spend : 0;

  setText('roasValue', `${roas.toFixed(2)}x`);
  setText('roiValue', `${roi.toFixed(1)}%`);
  setText('profitValue', rupiah.format(profit));
  setText('cpoValue', rupiah.format(cpo));
  setText('beRoasValue', `${breakEvenRoas.toFixed(2)}x`);

  if (profit < 0) {
    updateStatus(
      'Rugi / Belum Impas',
      'Revenue belum menutup biaya. Cek ulang harga, margin, audience, creative, dan funnel.',
      'bad'
    );
    return;
  }

  if (profit > 0 && roi >= 100) {
    updateStatus(
      'Sangat Baik',
      'Profit dan ROI kuat. Campaign bisa diuji scaling bertahap dengan kontrol budget.',
      'good'
    );
    return;
  }

  if (profit > 0 && roas >= breakEvenRoas) {
    updateStatus(
      'Campaign Sehat',
      'Campaign sudah melewati titik impas. Pertahankan creative yang perform dan pantau CPO.',
      'good'
    );
    return;
  }

  updateStatus(
    'Perlu Optimasi',
    'Campaign masih perlu dicek dari sisi offer, targeting, creative, dan landing page.'
  );
}

function resetResults() {
  form.reset();
  setText('roasValue', '0x');
  setText('roiValue', '0%');
  setText('profitValue', 'Rp 0');
  setText('cpoValue', 'Rp 0');
  setText('beRoasValue', '0x');
  updateStatus('Belum dihitung', 'Masukkan data campaign untuk melihat insight otomatis.');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  calculate();
});

resetBtn.addEventListener('click', resetResults);

menuBtn.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  });
});

window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
  progress.style.width = `${percent}%`;
}, { passive: true });

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('visible'));
}
