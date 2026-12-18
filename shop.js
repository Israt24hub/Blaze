const products = [
  ['Ivory Cotton Kurti', 'Kurtis', 1490, ['S', 'M', 'L']],
  ['Teal Everyday Kurti', 'Kurtis', 1690, ['S', 'M']],
  ['Rose Handloom Saree', 'Sarees', 2790, ['One size']],
  ['Indigo Handloom Saree', 'Sarees', 2990, ['One size']],
  ['Sage Cotton Co-ord', 'Co-ords', 2290, ['M', 'L']],
  ['Rust Cotton Co-ord', 'Co-ords', 2490, ['S', 'M', 'L']]
];
const money = value => '৳' + value.toLocaleString('en-BD');
const panel = document.querySelector('#panel');
const content = document.querySelector('#content');
const bag = document.querySelector('#bag');
let cart = [];
let delivery = '80';
try {
  const saved = JSON.parse(localStorage.getItem('mati-bag') || '[]');
  cart = saved.filter(line => products[line.id]?.[3].includes(line.size) &&
    Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 9);
} catch {}
function updateBag() {
  try { localStorage.setItem('mati-bag', JSON.stringify(cart)); } catch {}
  bag.textContent = 'Bag (' + cart.reduce((sum, line) => sum + line.quantity, 0) + ')';
}
function show() {
  if (!panel.open) panel.showModal();
}
function browse(category) {
  document.querySelectorAll('#filters button').forEach(button => {
    button.setAttribute('aria-pressed', button.textContent === category);
  });
  document.querySelector('#products').innerHTML = products.map(([name, group, price], id) => {
    if (category !== 'All' && category !== group) return '';
    return '<article><img loading="lazy" src="product-' + id + '.webp" alt="' + name +
      '"><h3>' + name + '</h3><p>' + money(price) +
      '</p><button data-product="' + id + '">View product</button></article>';
  }).join('');
}
function viewProduct(id) {
  const [name, group, price, sizes] = products[id];
  content.innerHTML = '<h2>' + name + '</h2><p>' + group + ' · ' + money(price) +
    '</p><img class="detail-photo" src="product-' + id + '.webp" alt="' + name +
    '"><form id="add"><label>Size <select name="size" required><option value="">Choose a size</option>' +
    sizes.map(size => '<option>' + size + '</option>').join('') +
    '</select></label><button class="primary">Add to bag</button><output></output></form>';
  content.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const size = new FormData(event.currentTarget).get('size');
    if (!sizes.includes(size)) return;
    const line = cart.find(item => item.id === id && item.size === size);
    const status = content.querySelector('output');
    if (line?.quantity === 9) { status.textContent = 'Maximum of 9 per size.'; return; }
    if (line) line.quantity++;
    else cart.push({id, size, quantity: 1});
    updateBag();
    status.textContent = 'Added to your bag.';
  };
  show();
}
function showBag() {
  const subtotal = cart.reduce((sum, line) => sum + products[line.id][2] * line.quantity, 0);
  content.innerHTML = '<h2>Your bag</h2>' + (cart.length ? '<ul>' +
    cart.map((line, index) => '<li><div class="item">' + products[line.id][0] + ' · ' +
      line.size + ' · ' + money(products[line.id][2] * line.quantity) +
      '<button data-index="' + index + '" data-step="-1" aria-label="Decrease quantity">−</button>' +
      line.quantity + '<button data-index="' + index + '" data-step="1" aria-label="Increase quantity"' +
      (line.quantity >= 9 ? ' disabled' : '') + '>+</button></div></li>').join('') +
    '</ul><form id="checkout"><label>Delivery <select name="delivery"><option value="80">Inside Dhaka · ৳80</option><option value="150">Outside Dhaka · ৳150</option></select></label>' +
    '<output id="total"></output><p>This is a demo cash-on-delivery checkout. No personal details are required.</p><button class="primary">Place demo order</button></form>' :
    '<p>Your bag is empty.</p>');
  const form = content.querySelector('form');
  if (form) {
    form.elements.delivery.value = delivery;
    const updateTotal = () => {
      delivery = form.elements.delivery.value;
      form.querySelector('output').textContent = 'Total ' + money(subtotal + Number(delivery));
    };
    form.onchange = updateTotal;
    updateTotal();
    form.onsubmit = event => {
      event.preventDefault();
      const total = form.querySelector('output').textContent;
      cart = [];
      updateBag();
      content.innerHTML = '<h2>Demo order confirmed</h2><p>' + total + ' · Cash on delivery</p><p>Thanks for trying Blaze.</p>';
    };
  }
  show();
}
document.querySelector('#filters').innerHTML = ['All', 'Kurtis', 'Sarees', 'Co-ords']
  .map(category => '<button>' + category + '</button>').join('');
document.querySelector('#filters').onclick = event => {
  if (event.target.matches('button')) browse(event.target.textContent);
};
document.querySelector('#products').onclick = event => {
  if (event.target.matches('[data-product]')) viewProduct(Number(event.target.dataset.product));
};
content.onclick = event => {
  const {index, step} = event.target.dataset;
  if (step === undefined) return;
  const line = cart[Number(index)];
  line.quantity += Number(step);
  if (line.quantity === 0) cart.splice(Number(index), 1);
  updateBag();
  showBag();
  (content.querySelector('[data-index="' + index + '"][data-step="' + step + '"]:enabled') ||
    content.querySelector('button') || document.querySelector('#close')).focus();
};
bag.onclick = showBag;
document.querySelector('#close').onclick = () => panel.close();
browse('All');
updateBag();
