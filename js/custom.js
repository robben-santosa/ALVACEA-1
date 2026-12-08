/* Alvacea — halaman kustomisasi produk */

(function () {
  'use strict';

  const rp = (n) => 'Rp' + n.toLocaleString('id-ID');

  const state = {
    varian:   { label: 'Vanilla',        price: 0,    tone: 'vanilla' },
    ukuran:   { label: '30 ml',          price: 8000 },
    gliserin: { label: 'Tanpa gliserin', price: 0 }
  };

  /* grup yang sudah disentuh pengguna (untuk rail langkah) */
  const touched = new Set();
  const GROUP_ORDER = ['varian', 'ukuran', 'gliserin'];

  /* warna preview mengikuti varian pilihan */
  const VARIAN_TINT = {
    Vanilla: ['#F9F3E8', '#EEDEB6'],
    Ocean:   ['#BCE2DF', '#8FB9C2'],
    Lemon:   ['#FFF6CC', '#FAD668'],
    Jasmine: ['#D4E2D5', '#9B889D']
  };

  /* ---------- selection handling ---------- */

  function readOption(btn) {
    return {
      label: btn.dataset.value,
      price: Number(btn.dataset.price || 0),
      tone: btn.dataset.tone || ''
    };
  }

  document.querySelectorAll('[data-group]').forEach((grid) => {
    const group = grid.dataset.group;

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.option');
      if (!btn) return;

      touched.add(group);
      grid.querySelectorAll('.option').forEach((o) => o.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      state[group] = readOption(btn);

      render();
    });
  });

  /* ---------- summary ---------- */

  const el = (id) => document.getElementById(id);

  function totalPrice() {
    return state.varian.price + state.ukuran.price + state.gliserin.price;
  }

  function render() {
    if (el('sumVarian'))   el('sumVarian').textContent   = state.varian.label;
    if (el('sumUkuran'))   el('sumUkuran').textContent   = state.ukuran.label;
    if (el('sumGliserin')) el('sumGliserin').textContent = state.gliserin.label;

    /* nama singkat untuk kartu produk */
    const flavor = el('summaryFlavor');
    if (flavor) flavor.textContent = `${state.varian.label} · ${state.ukuran.label}`;

    /* warna latar preview mengikuti varian terpilih */
    const preview = document.querySelector('.summary-preview');
    if (preview) {
      const [a, b] = VARIAN_TINT[state.varian.label] || VARIAN_TINT.Vanilla;
      preview.style.setProperty('--tint-a', a);
      preview.style.setProperty('--tint-b', b);
    }

    /* total harga */
    if (el('sumTotal')) el('sumTotal').textContent = rp(totalPrice());

    /* progres langkah */
    const done = [
      !!state.varian,
      !!state.ukuran,
      !!state.gliserin
    ].filter(Boolean).length;

    if (el('progressFill')) el('progressFill').style.width = `${(done / 3) * 100}%`;
    if (el('progressText')) el('progressText').textContent = `${done}/3 langkah`;

    /* rail langkah */
    const rail = document.getElementById('stepRail');
    if (rail) {
      const firstOpen = GROUP_ORDER.find((g) => !touched.has(g));
      GROUP_ORDER.forEach((g) => {
        const item = rail.querySelector(`[data-rail="${g}"]`);
        if (!item) return;
        item.classList.toggle('is-done', touched.has(g));
        item.classList.toggle('is-current', g === firstOpen);
      });
    }
  }

  render();

  /* ---------- tombol pesan ---------- */

  const orderBtn = document.getElementById('orderBtn');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer;

  if (orderBtn) {
    orderBtn.addEventListener('click', () => {
      const total = rp(totalPrice());

      if (toastText) {
        toastText.textContent = `Racikan kamu (${total}) masuk keranjang`;
      }
      if (toast) {
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
      }
    });
  }
})();
