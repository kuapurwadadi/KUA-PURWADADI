import {getGallery, galleryPhoto} from './gallery-data.js';

class Gallery extends HTMLElement {
  connectedCallback() {
    this.abort = new AbortController();
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.paused = this.motion.matches;
    this.index = 0;
    this.innerHTML = '<div class="gallery-empty" role="status"><h2>Galeri Kegiatan</h2><p>Memuat foto kegiatan…</p></div>';
    const signal = this.abort.signal;
    getGallery(signal).then(items => {
      if (signal.aborted) return;
      if (!items.length) {
        this.querySelector('p').textContent = 'Foto kegiatan belum tersedia.';
        return;
      }
      this.items = items;
      this.build();
    }).catch(() => {
      if (!signal.aborted) this.querySelector('p').textContent = 'Foto kegiatan belum dapat dimuat.';
    });
  }

  disconnectedCallback() {
    this.abort?.abort();
    clearInterval(this.timer);
  }

  build() {
    this.innerHTML = `<section class="public-gallery" aria-roledescription="slideshow" aria-label="Galeri Kegiatan">
      <figure class="gallery-slide">
        <img width="1200" height="800">
        <figcaption><span>Galeri Kegiatan</span><strong></strong></figcaption>
      </figure>
      <div class="gallery-controls" hidden>
        <button type="button" data-step="-1" aria-label="Foto sebelumnya">‹</button>
        <span class="gallery-count"></span>
        <button type="button" data-step="1" aria-label="Foto berikutnya">›</button>
        <button type="button" class="gallery-toggle"></button>
      </div>
    </section>`;
    this.photo = this.querySelector('img');
    this.caption = this.querySelector('strong');
    this.counter = this.querySelector('.gallery-count');
    this.toggle = this.querySelector('.gallery-toggle');
    const controls = this.querySelector('.gallery-controls');
    controls.hidden = this.items.length < 2;
    const options = {signal: this.abort.signal};
    controls.addEventListener('click', event => {
      const step = event.target.closest('[data-step]');
      if (step) { this.paused = true; this.show(Number(step.dataset.step)); }
      if (event.target === this.toggle) this.paused = !this.paused;
      this.schedule();
    }, options);
    this.motion.addEventListener('change', event => {
      this.paused = event.matches;
      this.schedule();
    }, options);
    this.show(0);
    this.schedule();
  }

  show(step) {
    this.index = (this.index + step + this.items.length) % this.items.length;
    const item = this.items[this.index];
    this.photo.src = galleryPhoto(item.foto_path);
    this.photo.alt = item.judul;
    this.caption.textContent = item.judul;
    this.counter.textContent = `${this.index + 1} / ${this.items.length}`;
  }

  schedule() {
    clearInterval(this.timer);
    this.toggle.textContent = this.paused ? 'Putar' : 'Jeda';
    this.toggle.setAttribute('aria-label', this.paused ? 'Putar slideshow' : 'Jeda slideshow');
    if (!this.paused && this.items.length > 1) {
      this.timer = setInterval(() => {
        if (!document.hidden && !this.matches(':hover, :focus-within')) this.show(1);
      }, 6000);
    }
  }
}

customElements.define('kua-gallery', Gallery);
