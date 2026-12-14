import { defineWidget } from './widget.mjs';

defineWidget();
const shop = new URL(location.href).searchParams.get('shop') ?? 'shop-a';
const suffix = `?shop=${encodeURIComponent(shop)}`;
const form = document.querySelector('#settings');
const status = document.querySelector('#status');
const dialog = document.querySelector('#picker');
const products = await (await fetch(`/api/catalog${suffix}`)).json();
let settings = await (await fetch(`/api/settings${suffix}`)).json();
let selected = [...settings.productIds];
form.elements.title.value = settings.title;
document.querySelector('#storefront').href = `/storefront${suffix}`;
const preview = document.createElement('rss-featured-products');
document.querySelector('#preview').append(preview);
preview.addEventListener('product-selected', (event) => {
  document.querySelector('#preview-status').textContent = `Preview selected ${event.detail.title}`;
});

function render() {
  const list = document.querySelector('#selected');
  list.replaceChildren(
    ...selected.map((id) => {
      const item = document.createElement('li');
      item.textContent = products.find((product) => product.id === id).title;
      return item;
    }),
  );
  preview.props = {
    title: form.elements.title.value,
    products: products.filter((product) => selected.includes(product.id)),
  };
}

function openFixturePicker(selectionIds) {
  return new Promise((resolve) => {
    const choices = document.querySelector('#choices');
    choices.replaceChildren(
      ...products.map((product) => {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = product.id;
        input.checked = selectionIds.includes(product.id);
        label.append(input, document.createTextNode(product.title));
        return label;
      }),
    );
    const complete = (value) => {
      dialog.close();
      document.querySelector('#apply').onclick = null;
      document.querySelector('#cancel').onclick = null;
      dialog.oncancel = null;
      resolve(value);
    };
    document.querySelector('#apply').onclick = () =>
      complete([...choices.querySelectorAll('input:checked')].map((input) => input.value));
    document.querySelector('#cancel').onclick = () => complete(null);
    dialog.oncancel = (event) => {
      event.preventDefault();
      complete(null);
    };
    dialog.showModal();
  });
}

document.querySelector('#choose').onclick = async () => {
  const result = await openFixturePicker(selected);
  if (result === null) return;
  selected = result;
  status.textContent = 'Unsaved changes';
  render();
};
form.elements.title.addEventListener('input', () => {
  status.textContent = 'Unsaved changes';
  render();
});
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  status.textContent = 'Saving';
  try {
    const response = await fetch(`/api/settings${suffix}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: form.elements.title.value, productIds: selected }),
    });
    if (!response.ok) throw new Error('Save failed');
    settings = await response.json();
    status.textContent = `Saved version ${settings.version}`;
  } catch {
    status.textContent = 'Save failed; your changes are preserved';
  } finally {
    button.disabled = false;
  }
});
render();
