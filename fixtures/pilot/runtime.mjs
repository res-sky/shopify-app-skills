const config = JSON.parse(document.querySelector('#widget-config').textContent);
const mount = document.querySelector('#mount');
if (!Array.isArray(config.products) || !config.products.length) {
  mount.textContent = 'No products selected';
} else {
  const { defineWidget } = await import('./widget.mjs');
  defineWidget();
  const widget = document.createElement('rss-featured-products');
  widget.props = config;
  mount.append(widget);
  mount.addEventListener('product-selected', (event) => {
    document.querySelector('#selection').textContent = `Selected ${event.detail.title}`;
  });
}
