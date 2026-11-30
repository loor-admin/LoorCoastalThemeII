class CoastalCatalog extends HTMLElement {
  connectedCallback() {
    this.events = new AbortController();
    const { signal } = this.events;
    this.addEventListener('click', this, { signal });
    this.addEventListener('change', this, { signal });

    const path = this.dataset.favoritesUrl?.trim();
    this.favoritesURL = path?.startsWith('/') ? new URL(path, location.origin) : null;
    if (this.favoritesURL?.origin !== location.origin) this.favoritesURL = null;
    if (this.favoritesURL) this.favoritesReady = this.loadFavorites(signal);
  }

  disconnectedCallback() {
    this.events.abort();
  }

  handleEvent(event) {
    const control = event.target.closest('a, button, select');
    if (!control) return;
    if (event.type === 'change' && control.matches('[data-catalog-sort]')) {
      this.updateQuery('sort_by', control.value);
      return;
    }
    if (event.type !== 'click' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    if (control.matches('[data-type-filter]')) {
      event.preventDefault();
      this.updateQuery(control.dataset.name, control.dataset.value);
    } else if (control.matches('[data-open-filters]')) {
      this.querySelector('[data-filter-dialog]').showModal();
    } else if (control.matches('[data-quick-view]')) {
      this.showQuickView(control.closest('.catalog-card'));
    } else if (control.matches('[data-swatch]')) {
      event.preventDefault();
      this.selectSwatch(control);
    } else if (control.matches('[data-more-colors]')) {
      const expanded = control.getAttribute('aria-expanded') === 'true';
      control.setAttribute('aria-expanded', String(!expanded));
      control.setAttribute('aria-label', expanded ? 'Show more colors' : 'Show fewer colors');
      control.parentElement.querySelectorAll('[data-extra-swatch]').forEach(swatch => {
        swatch.hidden = expanded;
      });
    } else if (control.matches('[data-favorite]')) {
      this.toggleFavorite(control);
    }
  }

  updateQuery(name, value) {
    const url = new URL(location.href);
    url.searchParams.delete('page');
    url.searchParams.set(name, value);
    location.assign(url);
  }

  selectSwatch(swatch) {
    const card = swatch.closest('.catalog-card');
    const media = card.querySelector('.catalog-media');
    if (swatch.dataset.photoBackground) {
      media.style.setProperty('--catalog-photo-background', swatch.dataset.photoBackground);
    } else {
      media.style.removeProperty('--catalog-photo-background');
    }
    if (swatch.dataset.image) {
      const mediaLink = media.querySelector(':scope > a');
      const image = mediaLink.querySelector('img') || document.createElement('img');
      image.removeAttribute('srcset');
      image.src = swatch.dataset.image;
      image.alt = swatch.dataset.alt;
      if (!image.parentElement) mediaLink.replaceChildren(image);
    }
    card.querySelectorAll('[data-product-link]').forEach(link => { link.href = swatch.href; });
    card.querySelectorAll('.catalog-swatch').forEach(option => {
      option.setAttribute('aria-current', String(option === swatch));
    });
    card.querySelector('[data-card-price]').textContent = swatch.dataset.price;
    const compare = card.querySelector('[data-card-compare]');
    compare.textContent = swatch.dataset.compare;
    compare.hidden = !swatch.dataset.compare;
  }

  showQuickView(card) {
    const dialog = this.querySelector('[data-quick-dialog]');
    const link = card.querySelector('h2 a');
    const photo = card.querySelector('.catalog-media img');
    const preview = dialog.querySelector('[data-quick-image]');
    preview.hidden = !photo;
    if (photo) {
      preview.src = photo.hasAttribute('srcset') ? photo.currentSrc || photo.src : photo.src;
      preview.alt = photo.alt;
    } else {
      preview.removeAttribute('src');
    }
    dialog.querySelector('[data-quick-title]').textContent = link.textContent;
    dialog.querySelector('[data-quick-price]').textContent = card.querySelector('[data-card-price]').textContent;
    const compare = card.querySelector('[data-card-compare]');
    const quickCompare = dialog.querySelector('[data-quick-compare]');
    quickCompare.textContent = compare.textContent;
    quickCompare.hidden = compare.hidden;
    dialog.querySelector('[data-quick-description]').textContent = card.dataset.description;
    dialog.querySelector('[data-quick-link]').href = link.href;
    dialog.showModal();
  }

  async loadFavorites(signal) {
    try {
      const response = await fetch(this.favoritesURL, { signal, cache: 'no-store', headers: { Accept: 'application/json' } });
      if (!response.ok) return false;
      const { productIds } = await response.json();
      if (!Array.isArray(productIds)) return false;
      const favorites = new Set(productIds.map(String));
      this.querySelectorAll('[data-favorite]').forEach(button => {
        button.setAttribute('aria-pressed', String(favorites.has(button.closest('[data-product-id]').dataset.productId)));
      });
      return true;
    } catch {
      return false;
    }
  }

  async toggleFavorite(button) {
    if (!this.hasAttribute('data-signed-in')) {
      const url = new URL(this.dataset.accountUrl, location.origin);
      url.searchParams.set('return_url', location.pathname + location.search);
      location.assign(url);
      return;
    }
    const status = this.querySelector('[data-favorites-status]');
    button.disabled = true;
    try {
      if (!this.favoritesURL) throw new Error('Missing favorites endpoint');
      if (!await this.favoritesReady) {
        this.favoritesReady = this.loadFavorites(this.events.signal);
        if (!await this.favoritesReady) throw new Error('Favorites unavailable');
      }
      const productId = button.closest('[data-product-id]').dataset.productId;
      const favorite = button.getAttribute('aria-pressed') !== 'true';
      const response = await fetch(this.favoritesURL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ productId, favorite }),
        signal: this.events.signal
      });
      if (!response.ok || (await response.json()).favorite !== favorite) throw new Error('Favorites update failed');
      button.setAttribute('aria-pressed', String(favorite));
      status.textContent = favorite ? 'Saved to your favorites.' : 'Removed from your favorites.';
    } catch {
      status.textContent = 'Favorites are unavailable right now.';
    } finally {
      button.disabled = false;
    }
  }
}

if (!customElements.get('coastal-catalog')) customElements.define('coastal-catalog', CoastalCatalog);
