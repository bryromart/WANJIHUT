const PIZZA_GROUPS = [
  { name: 'Size', type: 'radio', title: '1. Size and crust', choices: ['Small', 'Medium', 'Large'] },
  { name: 'Crust', type: 'radio', title: '', choices: ['Hand tossed', 'Thin crust'] },
  { name: 'Cheese', type: 'radio', title: '2. Cheese', choices: ['Cheddar', 'Eden', 'Mozzarella'] },
  { name: 'Cheese amount', type: 'select', title: '', choices: ['Light', 'Normal', 'Extra'] },
  { name: 'Sauce', type: 'radio', title: '3. Sauce', choices: ['BBQ', 'Spicy red', 'Creamy alfredo', 'Pesto', 'Tomato', 'Sweet pizza'] },
  { name: 'Meats', type: 'checkbox', title: '4. Toppings: choose meats', choices: ['Beef', 'Pepperoni', 'Grilled chicken', 'Bacon', 'Italian sausage', 'Hotdog'] },
  { name: 'Non-meats', type: 'checkbox', title: 'Choose non-meats', choices: ['Green bell pepper', 'Potato wedges', 'Mushroom', 'Pineapple', 'Black olives', 'Mayonnaise', 'Onion', 'Red bell pepper', 'Tomato', 'Spinach leaves'] }
];

const SIDE_GROUPS = [
  { name: 'Pasta', type: 'checkbox', title: 'Pasta', choices: ['Mac + cheese', 'Chicken carbonara', 'Cheesy baked macaroni', 'Italian style pasta'] },
  { name: 'Chicken', type: 'checkbox', title: 'Chicken', choices: ['Chicken nuggets', 'Chicken wings'] },
  { name: 'Fries', type: 'radio', title: 'Fries', choices: ['None', 'Small', 'Medium', 'Large'] },
  { name: 'Desserts', type: 'checkbox', title: 'Desserts', choices: ['Leche flan', 'Mango float', 'Tapioca (mango)', 'Maja', 'Ube turon', 'Malunggay churros'] },
  { name: 'Drinks', type: 'checkbox', title: 'Drinks', choices: ['Coke', 'Sprite', 'Royal', 'Pepsi', 'Mountain Dew', 'Water'] }
];

const PRICES = {
  'Size': { 'Small': 199, 'Medium': 399, 'Large': 599 },
  'Cheese': { 'Cheddar': 50, 'Eden': 40, 'Mozzarella': 60 },
  'Sauce': { 'BBQ': 30, 'Spicy red': 30, 'Creamy alfredo': 40, 'Pesto': 50, 'Tomato': 25, 'Sweet pizza': 30 },
  'Meats': { 'Beef': 60, 'Bacon': 70, 'Pepperoni': 60, 'Italian sausage': 60, 'Grilled chicken': 65, 'Hotdog': 40 },
  'Non-meats': { 'Green bell pepper': 25, 'Mushroom': 35, 'Mayonnaise': 20, 'Potato wedges': 40, 'Pineapple': 30, 'Onion': 20, 'Tomato': 25, 'Black olives': 35, 'Red bell pepper': 25, 'Spinach leaves': 30 },
  'Pasta': { 'Mac + cheese': 250, 'Cheesy baked macaroni': 250, 'Chicken carbonara': 250, 'Italian style pasta': 250 },
  'Chicken': { 'Chicken nuggets': 149, 'Chicken wings': 199 },
  'Fries': { 'Small': 79, 'Medium': 109, 'Large': 149 },
  'Desserts': { 'Leche flan': 89, 'Mango float': 99, 'Tapioca (mango)': 89, 'Maja': 30, 'Ube turon': 25, 'Malunggay churros': 35 },
  'Drinks': { 'Coke': 35, 'Sprite': 35, 'Royal': 35, 'Pepsi': 35, 'Mountain Dew': 35, 'Water': 30 }
};

const SERVES = { 'Small': 'good for 2', 'Medium': 'good for 4', 'Large': 'good for 6' };
const PAYMENT_METHODS = ['GCash', 'Maya', 'GoTyme', 'MariBank', 'Credit card', 'Cash on delivery'];


const $ = selector => document.querySelector(selector);
const peso = amount => '₱' + amount.toLocaleString('en-PH');

const savedOrder = { pizza: null, side: null };
let paymentMethod = '';

function choiceHtml(group, choice) {
  const price = PRICES[group.name] && PRICES[group.name][choice];
  const serves = group.name === 'Size' ? ', ' + SERVES[choice] : '';
  const priceTag = price ? ` <span class="price">${peso(price)}</span>` : '';
  return `<label><input type="${group.type}" name="${group.name}" value="${choice}"> ${choice}${serves}${priceTag}</label>`;
}

function buildFields(container, groups) {
  container.innerHTML = groups.map(group => {
    let body;
    if (group.type === 'select') {
      const options = group.choices.map(c => `<option${c === 'Normal' ? ' selected' : ''}>${c}</option>`);
      body = `<select name="${group.name}" aria-label="${group.name}">${options.join('')}</select>`;
    } else {
      body = group.choices.map(c => choiceHtml(group, c)).join('');
    }
    const legend = group.title ? `<legend>${group.title}</legend>` : '';
    return `<fieldset aria-label="${group.name}">${legend}<div class="choices">${body}</div></fieldset>`;
  }).join('');
}

function readChoices(form, groups) {
  const result = {};
  groups.forEach(group => {
    if (group.type === 'select') {
      result[group.name] = [form.querySelector(`select[name="${group.name}"]`).value];
    } else {
      const checked = form.querySelectorAll(`input[name="${group.name}"]:checked`);
      result[group.name] = [...checked].map(input => input.value).filter(value => value !== 'None');
    }
  });
  return result;
}

function restoreChoices(form, saved) {
  form.reset();
  if (!saved) return;
  Object.entries(saved).forEach(([name, values]) => {
    values.forEach(value => {
      const select = form.querySelector(`select[name="${name}"]`);
      if (select) select.value = value;
      else form.querySelector(`input[name="${name}"][value="${value}"]`).checked = true;
    });
  });
}

function setButton(button, done, text) {
  button.classList.toggle('done', done);
  button.querySelector('small').textContent = text;
}


const listOf = text => (text ? text.split(',').map(item => item.trim()) : []);
const MENU = [...document.querySelectorAll('.pizza-card')].map(card => ({
  card,
  name: card.dataset.name,
  sauce: card.dataset.sauce,
  meats: listOf(card.dataset.meats),
  nonMeats: listOf(card.dataset.nonmeats)
}));
const MENU_CHEESE = 'Mozzarella';
let selectedMenu = null;   // { item, size } when a menu pizza is chosen

function limitChoices(groupName, used) {
  const group = PIZZA_GROUPS.find(g => g.name === groupName);
  const allowed = group.choices.filter(choice => used.includes(choice));
  if (allowed.length) group.choices = allowed;
}
limitChoices('Sauce', MENU.map(item => item.sauce));
limitChoices('Meats', MENU.flatMap(item => item.meats));
limitChoices('Non-meats', MENU.flatMap(item => item.nonMeats));

function menuPrice(item, size) {
  const toppings = [
    ...item.meats.map(name => PRICES.Meats[name]),
    ...item.nonMeats.map(name => PRICES['Non-meats'][name])
  ];
  const toppingTotal = toppings.reduce((sum, price) => sum + price, 0);
  return PRICES.Size[size] + PRICES.Cheese[MENU_CHEESE] + PRICES.Sauce[item.sauce] + toppingTotal;
}

MENU.forEach(item => {
  const card = item.card;
  const sizeSelect = card.querySelector('.card-size');

  sizeSelect.innerHTML = Object.keys(PRICES.Size)
    .map(size => `<option value="${size}">${size} - ${peso(menuPrice(item, size))}</option>`).join('');
  card.querySelector('.desc').textContent =
    [...item.meats, ...item.nonMeats, item.sauce + ' sauce'].join(', ');
  card.querySelector('.from').textContent = 'From ' + peso(menuPrice(item, 'Small'));

  card.querySelector('.pick-btn').onclick = () => {
    const alreadyChosen = selectedMenu && selectedMenu.item === item;
    selectedMenu = alreadyChosen ? null : { item, size: sizeSelect.value };
    refreshPage();
  };
  sizeSelect.onchange = () => {
    if (selectedMenu && selectedMenu.item === item) {
      selectedMenu.size = sizeSelect.value;
      refreshPage();
    }
  };
});


buildFields($('#pizzaFields'), PIZZA_GROUPS);
buildFields($('#sideFields'), SIDE_GROUPS);
function setupCustomizer(key, button, dialog, groups, validate) {
  const form = dialog.querySelector('form');
  const error = dialog.querySelector('.error');

  button.onclick = () => {
    restoreChoices(form, savedOrder[key]);
    error.textContent = '';
    dialog.showModal();
  };

  form.onsubmit = event => {
    event.preventDefault();
    const choices = readChoices(form, groups);
    const problem = validate(choices);
    if (problem) {
      error.textContent = problem;
      return;
    }
    const pickedAnything = Object.values(choices).some(values => values.length);
    savedOrder[key] = pickedAnything ? choices : null;
    dialog.close();
    refreshPage();
  };
}

setupCustomizer('pizza', $('#pizzaBtn'), $('#pizzaDialog'), PIZZA_GROUPS, choices => {
  const optional = ['Meats', 'Non-meats'];
  const missing = Object.keys(choices).filter(name => !optional.includes(name) && !choices[name].length);
  return missing.length ? 'Please choose: ' + missing.join(', ').toLowerCase() + '.' : '';
});

setupCustomizer('side', $('#sideBtn'), $('#sideDialog'), SIDE_GROUPS, () => '');

document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

function currentPizza() {
  if (!selectedMenu) return savedOrder.pizza;
  const { item, size } = selectedMenu;
  return {
    MenuName: [item.name], Size: [size], Crust: ['Hand tossed'],
    Cheese: [MENU_CHEESE], 'Cheese amount': ['Normal'],
    Sauce: [item.sauce], Meats: item.meats, 'Non-meats': item.nonMeats
  };
}

function renderSummary(container) {
  const picks = { ...currentPizza(), ...(savedOrder.side || {}) };

  const rows = (group, makeLabel = choice => choice) =>
    (picks[group] || []).map(choice => ({ label: makeLabel(choice), price: PRICES[group][choice] }));

  const size = picks.Size[0];
  const amount = picks['Cheese amount'][0].toLowerCase();
  const isMenu = Boolean(picks.MenuName);
  const firstRow = isMenu
    ? `${picks.MenuName[0]}, ${size.toLowerCase()}`
    : `${size}, ${picks.Crust[0].toLowerCase()}`;

  const sections = [
    [isMenu ? 'Menu pizza' : 'Size and crust', [{ label: firstRow, price: PRICES.Size[size] }]],
    ['Cheese', rows('Cheese', choice => `${choice} (${amount})`)],
    ['Sauce', rows('Sauce')],
    ['Toppings: meats', rows('Meats')],
    ['Toppings: non-meats', rows('Non-meats')],
    ['Pasta', rows('Pasta')],
    ['Chicken', rows('Chicken')],
    ['Fries', rows('Fries')],
    ['Desserts', rows('Desserts')],
    ['Drinks', rows('Drinks')]
  ];

  let total = 0;
  let html = '';
  sections.forEach(([title, items]) => {
    html += `<div class="group"><h3>${title}</h3>`;
    if (!items.length) html += '<div class="line muted"><span>None</span><span>—</span></div>';
    items.forEach(item => {
      total += item.price;
      html += `<div class="line"><span>${item.label}</span><span>${peso(item.price)}</span></div>`;
    });
    html += '</div>';
  });
  html += '<div class="line"><span>Shipping fee</span><span>FREE</span></div>';
  html += `<div class="line total"><span>Order total</span><span>${peso(total)}</span></div>`;

  container.innerHTML = html;
  return total;
}

function refreshPage() {
  const pizza = currentPizza();
  const hasMenu = selectedMenu !== null;
  const hasCustom = savedOrder.pizza !== null;
  const hasSide = savedOrder.side !== null;

  $('#summaryCard').hidden = !pizza;
  if (pizza) renderSummary($('#summaryBody'));
  $('#clearBtn').hidden = !pizza;

  $('#pizzaBtn').disabled = hasMenu;
  setButton($('#pizzaBtn'), hasCustom,
    hasMenu ? 'Locked: you chose a menu pizza' : hasCustom ? 'Done ✓ (tap to edit)' : 'Not done yet');

  MENU.forEach(item => {
    const chosen = hasMenu && selectedMenu.item === item;
    item.card.classList.toggle('selected', chosen);
    item.card.classList.toggle('locked', hasCustom);
    item.card.querySelector('.pick-btn').disabled = hasCustom;
    item.card.querySelector('.card-size').disabled = hasCustom;
    item.card.querySelector('.pick-btn').textContent = chosen ? '✓ Selected (tap to remove)' : 'Choose';
  });

  setButton($('#sideBtn'), hasSide, hasSide ? 'Done ✓ (tap to edit)' : 'Optional');
  setButton($('#checkoutBtn'), Boolean(pizza), pizza ? 'Ready' : 'Choose or customize a pizza first');
  $('#message').textContent = '';
}

$('#clearBtn').onclick = () => {
  selectedMenu = null;
  savedOrder.pizza = null;
  refreshPage();
};

document.querySelectorAll('.details input').forEach(input => {
  input.oninput = () => input.classList.remove('bad');
});

$('#payMethods').innerHTML = PAYMENT_METHODS.map(method =>
  `<label><input type="radio" name="pay" value="${method}"> ${method}</label>`).join('');

$('#checkoutBtn').onclick = () => {
  if (!currentPizza()) {
    $('#message').textContent = 'Choose a menu pizza or customize your own first.';
    return;
  }

  const fields = ['name', 'number', 'address', 'date'].map(id => $('#' + id));
  const empty = fields.filter(input => {
    const isEmpty = !input.value.trim();
    input.classList.toggle('bad', isEmpty);
    return isEmpty;
  });
  if (empty.length) {
    $('#message').textContent = 'Please fill in your ' + empty.map(input => input.id).join(', ') + '.';
    empty[0].focus();
    return;
  }

  $('#message').textContent = '';
  $('#payDialog .error').textContent = '';
  $('#payDialog').showModal();
};

$('#payDialog form').onsubmit = event => {
  event.preventDefault();
  const chosen = $('#payDialog input[name="pay"]:checked');
  if (!chosen) {
    $('#payDialog .error').textContent = 'Please choose a payment method.';
    return;
  }
  $('#payDialog').close();
  openPaymentDetails(chosen.value);
};

function inputField(label, id, attributes, required = true) {
  const mark = required ? ' <b class="req">*</b>' : ' (optional)';
  return `<label class="stack"><span>${label}${mark}</span><input id="${id}" type="text" ${attributes}></label>`;
}

function openPaymentDetails(method) {
  paymentMethod = method;
  const total = renderSummary($('#receiptBody'));
  let fields;

  if (method === 'Cash on delivery') {
    fields = inputField('Prepare change for (₱)', 'payChange', 'inputmode="numeric"', false);
  } else if (method === 'Credit card') {
    fields = inputField('Name on card', 'payName', '')
      + inputField('Last 4 digits of card', 'payLast', 'inputmode="numeric" maxlength="4"')
      + '<p class="muted">Do not enter your full card number or CVV.</p>';
  } else {
    fields = inputField(method + ' account name', 'payName', '')
      + inputField('Registered mobile number', 'payMobile', 'inputmode="numeric" maxlength="11" placeholder="09XXXXXXXXX"')
      + '<p class="muted">Never enter your PIN or OTP.</p>';
  }

  $('#infoTitle').textContent = method + ' details';
  $('#infoFields').innerHTML = `<p>Amount to pay: <b>${peso(total)}</b></p>` + fields;
  $('#infoDialog .error').textContent = '';
  $('#infoDialog').showModal();
}

$('#infoBack').onclick = () => {
  $('#infoDialog').close();
  $('#payDialog').showModal();
};

$('#infoDialog form').onsubmit = event => {
  event.preventDefault();
  const value = id => ($('#' + id) ? $('#' + id).value.trim() : '');
  const total = renderSummary($('#receiptBody'));
  const fail = text => { $('#infoDialog .error').textContent = text; };
  const extraRows = []; // extra lines for the receipt

  if (paymentMethod === 'Cash on delivery') {
    if (value('payChange')) {
      const cash = Number(value('payChange'));
      if (!(cash >= total)) return fail(`Enter an amount of at least ${peso(total)}, or leave it blank.`);
      extraRows.push(['Cash', peso(cash)], ['Change', peso(cash - total)]);
    }
  } else {
    if (!value('payName')) return fail('Please enter the account or card name.');
    extraRows.push(['Account', value('payName')]);

    if (paymentMethod === 'Credit card') {
      if (!/^\d{4}$/.test(value('payLast'))) return fail('Enter the last 4 digits of your card.');
      extraRows.push(['Card', 'ending ' + value('payLast')]);
    } else {
      if (!/^09\d{9}$/.test(value('payMobile'))) return fail('Enter an 11-digit mobile number starting with 09.');
      const mobile = value('payMobile');
      extraRows.push(['Mobile', mobile.slice(0, 4) + '•••' + mobile.slice(-4)]);
    }
  }

  $('#infoDialog').close();
  showReceipt(extraRows);
};

function showReceipt(extraRows) {
  const rows = [
    ['Name', $('#name').value],
    ['Number', $('#number').value],
    ['Address', $('#address').value],
    ['Date', $('#date').value],
    ['Payment', paymentMethod],
    ...extraRows
  ];

  const list = $('#receiptInfo');
  list.textContent = '';
  rows.forEach(([label, text]) => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = text;
    list.append(dt, dd);
  });

  $('#stamp').textContent = new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
  $('#receiptDialog').showModal();
  $('#receiptDialog').scrollTop = 0;
}

$('#confirmBtn').onclick = () => {
  $('#receiptDialog').close();
  selectedMenu = null;
  savedOrder.pizza = null;
  savedOrder.side = null;
  refreshPage();
  $('#message').style.color = 'var(--salmon)';
  $('#message').textContent = 'Thank you! This is a demo, so no order was sent.';
};

refreshPage();