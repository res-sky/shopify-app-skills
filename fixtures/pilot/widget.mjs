export function defineWidget() {
  if (customElements.get('rss-featured-products')) return;
  class FeaturedProducts extends HTMLElement {
    #props = { title: 'Featured products', products: [] };
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }
    set props(value) {
      this.#props = value;
      this.render();
    }
    get props() {
      return this.#props;
    }
    connectedCallback() {
      this.render();
    }
    disconnectedCallback() {
      this.shadowRoot.replaceChildren();
    }
    render() {
      if (!this.isConnected) return;
      const style = document.createElement('style');
      style.textContent =
        ':host{display:block;color:var(--widget-color,#16332b);font:16px system-ui}section{padding:16px;border:1px solid #b5cebf;border-radius:12px}button{font:inherit;padding:8px;margin:4px;background:#eaf6f2;border:1px solid #527966;border-radius:4px}';
      const section = document.createElement('section');
      section.part = 'container';
      const title = document.createElement('h3');
      title.part = 'title';
      title.textContent = this.#props.title;
      section.append(title);
      if (!this.#props.products.length) {
        const empty = document.createElement('p');
        empty.textContent = 'No products selected';
        section.append(empty);
      }
      for (const product of this.#props.products) {
        const button = document.createElement('button');
        button.type = 'button';
        button.part = 'product';
        button.textContent = `Select ${product.title}`;
        button.addEventListener('click', () =>
          button.dispatchEvent(
            new CustomEvent('product-selected', {
              bubbles: true,
              composed: true,
              detail: { id: product.id, title: product.title },
            }),
          ),
        );
        section.append(button);
      }
      this.shadowRoot.replaceChildren(style, section);
    }
  }
  customElements.define('rss-featured-products', FeaturedProducts);
}
