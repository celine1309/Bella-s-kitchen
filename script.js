/* =============================================
   BELLA'S KITCHEN — script.js
   ============================================= */

/* ---- Navbar: scroll effect + active link ---- */
const navbar    = document.getElementById('navbar');
const navLinks  = document.querySelectorAll('.nav-link');
const sections  = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);

  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 100) current = sec.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
});

/* ---- Hamburger menu ---- */
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('open');
  hamburger.classList.toggle('open');
});

navMenu.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
  });
});

/* ---- Menu Filter ---- */
const filterBtns = document.querySelectorAll('.filter-btn');
const menuCards  = document.querySelectorAll('.menu-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    menuCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      if (match) {
        card.classList.remove('hidden');
        card.style.animation = 'none';
        void card.offsetWidth;
        card.style.animation = 'fadeInUp 0.4s ease both';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ---- Scroll Reveal ---- */
const revealEls = document.querySelectorAll(
  '.menu-card, .about-grid, .contact-grid, .stat-item, .contact-card'
);
revealEls.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

/* =============================================
   SHOPPING CART
   ============================================= */

let cart = []; // { name, price, img, qty }

/* -- DOM refs -- */
const cartNavBtn      = document.getElementById('cartNavBtn');
const cartNavBadge    = document.getElementById('cartNavBadge');
const cartDrawer      = document.getElementById('cartDrawer');
const cartBackdrop    = document.getElementById('cartBackdrop');
const cartDrawerClose = document.getElementById('cartDrawerClose');
const cartItemsWrap   = document.getElementById('cartItemsWrap');
const cartEmpty       = document.getElementById('cartEmpty');
const cartFooter      = document.getElementById('cartFooter');
const cartItemCount   = document.getElementById('cartItemCount');
const cartTotalPrice  = document.getElementById('cartTotalPrice');
const cartClearBtn    = document.getElementById('cartClearBtn');
const btnCheckout     = document.getElementById('btnCheckout');
const toast           = document.getElementById('toast');
const toastText       = document.getElementById('toastText');

/* ---- Open / Close drawer ---- */
function openCart() {
  cartDrawer.classList.add('open');
  cartBackdrop.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartBackdrop.classList.remove('show');
  document.body.style.overflow = '';
}

cartNavBtn.addEventListener('click', openCart);
cartDrawerClose.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

/* ---- Show Toast ---- */
function showToast(msg) {
  toastText.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ---- Format price ---- */
function formatRp(num) {
  return 'Rp ' + num.toLocaleString('id-ID');
}

/* ---- Add to Cart ---- */
document.querySelectorAll('.card-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const name  = btn.dataset.name;
    const price = parseInt(btn.dataset.price);
    const img   = btn.dataset.img;

    const existing = cart.find(i => i.name === name);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ name, price, img, qty: 1 });
    }

    renderCart();
    showToast(`${name} ditambahkan ke keranjang!`);

    /* Animate button */
    btn.innerHTML = '<i class="fas fa-check"></i> Ditambahkan!';
    btn.style.background = '#2ecc71';
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-cart-plus"></i> Add to Cart';
      btn.style.background = '';
    }, 1500);
  });
});

/* ---- Clear Cart ---- */
cartClearBtn.addEventListener('click', () => {
  if (cart.length === 0) return;
  if (confirm('Kosongkan semua item dari keranjang?')) {
    cart = [];
    renderCart();
  }
});

/* ---- Render Cart ---- */
function renderCart() {
  /* Badge */
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  cartNavBadge.textContent = totalQty;
  cartNavBadge.classList.toggle('zero', totalQty === 0);

  /* Total */
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  cartTotalPrice.textContent = formatRp(total);
  cartItemCount.textContent  = totalQty + ' item';

  /* Empty / filled state */
  if (cart.length === 0) {
    cartItemsWrap.style.display = 'none';
    cartEmpty.classList.add('show');
    cartFooter.style.display = 'none';
  } else {
    cartItemsWrap.style.display = 'flex';
    cartEmpty.classList.remove('show');
    cartFooter.style.display = 'flex';
  }

  /* Build items */
  cartItemsWrap.innerHTML = '';
  cart.forEach((item, idx) => {
    const subtotal = item.price * item.qty;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="cart-item-img">
        <img src="${item.img}" alt="${item.name}" />
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatRp(item.price)} / porsi</div>
        <div class="cart-item-subtotal">${formatRp(subtotal)}</div>
      </div>
      <div class="cart-item-controls">
        <div class="qty-row">
          <button class="qty-btn" data-idx="${idx}" data-action="dec">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" data-idx="${idx}" data-action="inc">+</button>
        </div>
        <button class="cart-item-delete" data-idx="${idx}" title="Hapus">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>`;
    cartItemsWrap.appendChild(div);
  });

  /* Qty & delete events */
  cartItemsWrap.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx    = parseInt(btn.dataset.idx);
      const action = btn.dataset.action;
      if (action === 'inc') {
        cart[idx].qty++;
      } else {
        cart[idx].qty--;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
      }
      renderCart();
    });
  });

  cartItemsWrap.querySelectorAll('.cart-item-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      cart.splice(idx, 1);
      renderCart();
    });
  });
}

/* Initial render */
renderCart();

/* =============================================
   CHECKOUT MODAL
   ============================================= */
const checkoutOverlay  = document.getElementById('checkoutOverlay');
const checkoutClose    = document.getElementById('checkoutClose');
const btnBackCart      = document.getElementById('btnBackCart');
const btnConfirmPay    = document.getElementById('btnConfirmPay');
const checkoutOrderList = document.getElementById('checkoutOrderList');
const checkoutTotal    = document.getElementById('checkoutTotal');
const inputName        = document.getElementById('inputName');
const inputNote        = document.getElementById('inputNote');
const detailQris       = document.getElementById('detailQris');
const detailTransfer   = document.getElementById('detailTransfer');

/* Open Checkout */
btnCheckout.addEventListener('click', () => {
  if (cart.length === 0) { showToast('Keranjang masih kosong!'); return; }
  populateCheckout();
  closeCart();
  checkoutOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
});

function closeCheckout() {
  checkoutOverlay.classList.remove('show');
  document.body.style.overflow = '';
}

checkoutClose.addEventListener('click', closeCheckout);
checkoutOverlay.addEventListener('click', e => {
  if (e.target === checkoutOverlay) closeCheckout();
});

btnBackCart.addEventListener('click', () => {
  closeCheckout();
  openCart();
});

function populateCheckout() {
  checkoutOrderList.innerHTML = '';
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  cart.forEach(item => {
    const row = document.createElement('div');
    row.className = 'checkout-order-row';
    row.innerHTML = `
      <span>${item.name} x${item.qty}</span>
      <span>${formatRp(item.price * item.qty)}</span>`;
    checkoutOrderList.appendChild(row);
  });

  checkoutTotal.textContent = formatRp(total);
}

/* Payment method toggle */
document.querySelectorAll('input[name="payment"]').forEach(radio => {
  radio.addEventListener('change', () => {
    detailQris.classList.remove('show');
    detailTransfer.classList.remove('show');
    if (radio.value === 'qris')     detailQris.classList.add('show');
    if (radio.value === 'transfer') detailTransfer.classList.add('show');
  });
});

/* Copy rekening helpers */
function copyRek() {
  navigator.clipboard.writeText('1234567890').then(() => showToast('No. rekening BCA disalin!'));
}
function copyRek2() {
  navigator.clipboard.writeText('0987654321').then(() => showToast('No. rekening BNI disalin!'));
}

/* =============================================
   CONFIRM PAYMENT → RECEIPT
   ============================================= */
const receiptOverlay  = document.getElementById('receiptOverlay');
const receiptBody     = document.getElementById('receiptBody');
const btnReceiptClose = document.getElementById('btnReceiptClose');

btnConfirmPay.addEventListener('click', () => {
  const name = inputName.value.trim();
  if (!name) {
    inputName.focus();
    inputName.style.borderColor = '#e74c3c';
    showToast('Mohon isi nama pemesan terlebih dahulu.');
    setTimeout(() => { inputName.style.borderColor = ''; }, 2000);
    return;
  }

  const note    = inputNote.value.trim() || '—';
  const method  = document.querySelector('input[name="payment"]:checked').value;
  const total   = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const orderNo = 'BK-' + Date.now().toString().slice(-6);
  const now     = new Date();
  const timeStr = now.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

  const methodLabel = { cash: '💵 Cash (Bayar di Kasir)', qris: '📱 QRIS', transfer: '🏦 Transfer Bank' };

  /* Build receipt */
  receiptBody.innerHTML = `
    <div class="receipt-info-row"><span>No. Pesanan</span><span>${orderNo}</span></div>
    <div class="receipt-info-row"><span>Waktu</span><span>${timeStr}</span></div>
    <div class="receipt-info-row"><span>Nama</span><span>${escapeHtml(name)}</span></div>
    <div class="receipt-info-row"><span>Catatan</span><span>${escapeHtml(note)}</span></div>
    <div class="receipt-info-row"><span>Pembayaran</span><span>${methodLabel[method]}</span></div>
    <p class="receipt-items-title">Detail Pesanan</p>
    ${cart.map(i => `
      <div class="receipt-item-row">
        <span>${i.name} x${i.qty}</span>
        <span>${formatRp(i.price * i.qty)}</span>
      </div>`).join('')}
    <div class="receipt-grand-total">
      <span>Total Pembayaran</span>
      <strong>${formatRp(total)}</strong>
    </div>`;

  /* Close checkout, open receipt */
  closeCheckout();
  receiptOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';

  /* Reset */
  cart = [];
  renderCart();
  inputName.value = '';
  inputNote.value = '';
  document.querySelector('input[name="payment"][value="cash"]').checked = true;
  detailQris.classList.remove('show');
  detailTransfer.classList.remove('show');
});

btnReceiptClose.addEventListener('click', () => {
  receiptOverlay.classList.remove('show');
  document.body.style.overflow = '';
});

receiptOverlay.addEventListener('click', e => {
  if (e.target === receiptOverlay) {
    receiptOverlay.classList.remove('show');
    document.body.style.overflow = '';
  }
});

/* =============================================
   CHATBOT
   ============================================= */
const chatToggle  = document.getElementById('chatToggle');
const chatWindow  = document.getElementById('chatWindow');
const chatClose   = document.getElementById('chatClose');
const chatMessages = document.getElementById('chatMessages');
const chatInput   = document.getElementById('chatInput');
const chatSend    = document.getElementById('chatSend');
const chatNotif   = document.querySelector('.chat-notif');
const chatIcon    = document.getElementById('chatIcon');

/* Open / Close */
chatToggle.addEventListener('click', () => {
  chatWindow.classList.toggle('open');
  if (chatWindow.classList.contains('open')) {
    chatNotif.classList.add('hidden');
    chatIcon.className = 'fas fa-times';
    chatInput.focus();
  } else {
    chatIcon.className = 'fas fa-comment-dots';
  }
});

chatClose.addEventListener('click', () => {
  chatWindow.classList.remove('open');
  chatIcon.className = 'fas fa-comment-dots';
});

/* Quick question buttons */
function sendQuick(text) {
  appendUserMsg(text);
  const reply = getBotReply(text);
  showTyping(reply);
}

/* Send */
chatSend.addEventListener('click', handleSend);
chatInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleSend(); });

function handleSend() {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = '';
  appendUserMsg(text);
  showTyping(getBotReply(text));
}

function appendUserMsg(text) {
  const div = document.createElement('div');
  div.className = 'chat-msg user';
  div.innerHTML = `<div class="msg-bubble">${escapeHtml(text)}</div>`;
  chatMessages.appendChild(div);
  scrollChat();
}

function appendBotMsg(html) {
  const div = document.createElement('div');
  div.className = 'chat-msg bot';
  div.innerHTML = `<div class="msg-bubble">${html}</div>`;
  chatMessages.appendChild(div);
  scrollChat();
}

function showTyping(replyHtml) {
  const typing = document.createElement('div');
  typing.className = 'chat-msg bot typing-indicator';
  typing.innerHTML = `
    <div class="msg-bubble">
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    </div>`;
  chatMessages.appendChild(typing);
  scrollChat();

  setTimeout(() => {
    typing.remove();
    appendBotMsg(replyHtml);
  }, 900 + Math.random() * 400);
}

function scrollChat() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ---- Chatbot Responses ---- */
const menuList = `
  <strong>Menu kami:</strong><br/>
  🍗 Chicken Steak – Rp 45.000<br/>
  🍔 Beef Burger – Rp 35.000<br/>
  🍝 Spaghetti Carbonara – Rp 40.000<br/>
  🍟 French Fries – Rp 20.000<br/>
  🥗 Garden Salad – Rp 22.000<br/>
  🎂 Chocolate Cake – Rp 25.000<br/>
  ☕ Iced Coffee – Rp 18.000<br/>
  🍊 Fresh Orange Juice – Rp 20.000`;

const priceList = `
  <strong>Daftar harga:</strong><br/>
  Chicken Steak → Rp 45.000<br/>
  Beef Burger → Rp 35.000<br/>
  Spaghetti Carbonara → Rp 40.000<br/>
  French Fries → Rp 20.000<br/>
  Garden Salad → Rp 22.000<br/>
  Chocolate Cake → Rp 25.000<br/>
  Iced Coffee → Rp 18.000<br/>
  Fresh Orange Juice → Rp 20.000`;

const responses = [
  {
    keys: ['halo', 'hai', 'hi', 'hello', 'hey', 'selamat', 'pagi', 'siang', 'malam', 'sore'],
    reply: 'Halo! 😊 Selamat datang di <strong>Bella\'s Kitchen</strong>! Ada yang bisa saya bantu hari ini?'
  },
  {
    keys: ['menu', 'ada apa', 'makanan apa', 'makan apa', 'lihat menu', 'daftar menu', 'apa saja', 'ada menu', 'tersedia'],
    reply: menuList + '<br/><br/>Ketik nama menu untuk cek harga detail! 😋'
  },
  {
    keys: ['cek harga', 'harga semua', 'berapa harganya', 'daftar harga', 'harga menu'],
    reply: priceList
  },
  {
    keys: ['chicken steak', 'steak ayam', 'steak'],
    reply: '🍗 <strong>Chicken Steak</strong> tersedia dengan harga <strong>Rp 45.000</strong>.<br/>Dada ayam panggang juicy dengan saus mushroom creamy, disajikan bersama mashed potato dan sayuran segar. Ini salah satu menu best seller kami! 🌟'
  },
  {
    keys: ['beef burger', 'burger sapi', 'burger'],
    reply: '🍔 <strong>Beef Burger</strong> tersedia dengan harga <strong>Rp 35.000</strong>.<br/>Burger daging sapi premium dengan keju cheddar, selada segar, tomat, dan saus spesial rumah kami.'
  },
  {
    keys: ['spaghetti', 'carbonara', 'pasta'],
    reply: '🍝 <strong>Spaghetti Carbonara</strong> tersedia dengan harga <strong>Rp 40.000</strong>.<br/>Pasta spaghetti dengan saus krim lembut, bacon crispy, dan keju parmesan. Favorit pelanggan kami! ⭐'
  },
  {
    keys: ['french fries', 'kentang goreng', 'kentang', 'fries'],
    reply: '🍟 <strong>French Fries</strong> tersedia dengan harga <strong>Rp 20.000</strong>.<br/>Kentang goreng renyah keemasan dengan taburan garam himalaya dan saus pilihan.'
  },
  {
    keys: ['garden salad', 'salad'],
    reply: '🥗 <strong>Garden Salad</strong> tersedia dengan harga <strong>Rp 22.000</strong>.<br/>Salad segar dengan campuran sayuran hijau, tomat cherry, timun, dan dressing Caesar homemade.'
  },
  {
    keys: ['chocolate cake', 'kue coklat', 'coklat', 'cake', 'dessert', 'kue'],
    reply: '🎂 <strong>Chocolate Cake</strong> tersedia dengan harga <strong>Rp 25.000</strong>.<br/>Kue coklat lapis lembut dengan frosting ganache premium dan buah segar. Cocok untuk penutup makan! 😍'
  },
  {
    keys: ['iced coffee', 'kopi', 'ice coffee', 'coffee'],
    reply: '☕ <strong>Iced Coffee</strong> tersedia dengan harga <strong>Rp 18.000</strong>.<br/>Kopi arabika pilihan diseduh dingin dengan susu segar yang kaya dan menyegarkan.'
  },
  {
    keys: ['orange juice', 'jus jeruk', 'jeruk', 'juice'],
    reply: '🍊 <strong>Fresh Orange Juice</strong> tersedia dengan harga <strong>Rp 20.000</strong>.<br/>Jus jeruk segar diperas langsung, kaya vitamin C dan tanpa gula tambahan.'
  },
  {
    keys: ['rekomendasi', 'saran', 'enak', 'favorit', 'terbaik', 'best', 'paling laku', 'populer', 'popular'],
    reply: '⭐ Rekomendasi chef kami:<br/><br/>1. 🍗 <strong>Chicken Steak</strong> (Rp 45.000) — Best seller nomor satu!<br/>2. 🍝 <strong>Spaghetti Carbonara</strong> (Rp 40.000) — Favorit semua pelanggan.<br/>3. 🍔 <strong>Beef Burger</strong> (Rp 35.000) — Perfect untuk makan siang!<br/><br/>Dijamin memuaskan selera Anda! 😊'
  },
  {
    keys: ['jam buka', 'jam operasional', 'buka jam', 'tutup jam', 'jam berapa', 'operasional', 'waktu buka', 'jam'],
    reply: '🕐 <strong>Jam Operasional Bella\'s Kitchen:</strong><br/><br/>📅 Setiap hari (Senin – Minggu)<br/>⏰ Pukul <strong>10.00 – 22.00 WIB</strong><br/><br/>Kami siap melayani Anda setiap hari! 😊'
  },
  {
    keys: ['alamat', 'lokasi', 'dimana', 'di mana', 'tempat', 'letak'],
    reply: '📍 <strong>Alamat Bella\'s Kitchen:</strong><br/><br/>Jl. Kuliner Indah No. 12,<br/>Tangerang, Banten, Indonesia.<br/><br/>Kami mudah dijangkau dengan transportasi umum maupun kendaraan pribadi. 🗺️'
  },
  {
    keys: ['whatsapp', 'telepon', 'phone', 'hubungi', 'kontak', 'nomor', 'wa'],
    reply: '📞 <strong>Kontak Bella\'s Kitchen:</strong><br/><br/>WhatsApp: <strong>+62 812-3456-7890</strong><br/>Instagram: <strong>@bellaskitchen.id</strong><br/><br/>Silakan hubungi kami untuk reservasi atau pemesanan! 😊'
  },
  {
    keys: ['instagram', 'ig', 'sosmed', 'medsos', 'social media'],
    reply: '📸 Follow kami di Instagram: <strong>@bellaskitchen.id</strong><br/><br/>Dapatkan update menu terbaru, foto-foto makanan lezat, dan promo spesial setiap harinya! ✨'
  },
  {
    keys: ['promo', 'diskon', 'discount', 'spesial', 'special', 'hemat', 'murah', 'paket'],
    reply: '🎉 <strong>Promo & Menu Spesial Bella\'s Kitchen:</strong><br/><br/>🌟 <strong>Happy Hour</strong> (14.00–16.00 WIB): Diskon 10% untuk semua minuman!<br/>👫 <strong>Couple Set</strong>: 2 Main Course + 2 Drinks hanya Rp 110.000.<br/>🎂 <strong>Birthday Treat</strong>: Free Chocolate Cake untuk pelanggan yang berulang tahun!<br/><br/>Ikuti Instagram kami @bellaskitchen.id untuk promo terbaru! 😍'
  },
  {
    keys: ['terima kasih', 'makasih', 'thanks', 'thank you', 'thx'],
    reply: 'Sama-sama! 😊 Senang bisa membantu Anda. Jangan ragu untuk bertanya lagi ya. Selamat menikmati makanan di Bella\'s Kitchen! 🍽️❤️'
  },
  {
    keys: ['bye', 'sampai jumpa', 'dadah', 'selamat tinggal', 'pamit'],
    reply: 'Sampai jumpa! 👋 Terima kasih sudah mengunjungi Bella\'s Kitchen. Kami menantikan kehadiran Anda! Selamat makan! 🍽️😊'
  },
  {
    keys: ['pesan', 'order', 'pesan sekarang', 'cara pesan', 'booking', 'reservasi'],
    reply: '🛒 Untuk memesan, klik tombol <strong>"Add to Cart"</strong> pada menu pilihan Anda, lalu klik ikon 🛒 di navbar untuk checkout!<br/><br/>Atau hubungi kami:<br/>📱 WhatsApp: <strong>+62 812-3456-7890</strong><br/>📲 Instagram: <strong>@bellaskitchen.id</strong>'
  },
  {
    keys: ['keranjang', 'cart', 'checkout', 'bayar', 'pembayaran'],
    reply: '🛒 Klik ikon keranjang di pojok kanan atas navbar untuk membuka keranjang belanja Anda.<br/><br/>Di sana Anda bisa:<br/>✅ Lihat & atur item pesanan<br/>✅ Pilih metode pembayaran (Cash, QRIS, Transfer Bank)<br/>✅ Konfirmasi & dapatkan struk pesanan!'
  },
  {
    keys: ['vegetarian', 'vegan', 'halal', 'bebas gluten'],
    reply: '🥗 Kami menyediakan beberapa pilihan untuk berbagai kebutuhan diet:<br/><br/>✅ Menu halal tersedia<br/>✅ Pilihan vegetarian tersedia (Garden Salad, dll.)<br/><br/>Hubungi kami langsung untuk informasi lebih lanjut tentang alergen atau kebutuhan diet khusus Anda! 😊'
  }
];

function getBotReply(input) {
  const lc = input.toLowerCase().trim();

  for (const item of responses) {
    if (item.keys.some(k => lc.includes(k))) {
      return item.reply;
    }
  }

  return `Maaf, saya kurang mengerti pertanyaan Anda. 😊<br/><br/>Anda bisa tanya tentang:<br/>
    🍽️ <em>Menu & harga</em><br/>
    ⭐ <em>Rekomendasi makanan</em><br/>
    🕐 <em>Jam operasional</em><br/>
    📍 <em>Alamat & kontak</em><br/>
    🎉 <em>Promo spesial</em><br/>
    🛒 <em>Cara pesan / keranjang</em><br/><br/>
    Atau hubungi kami di WhatsApp: <strong>+62 812-3456-7890</strong>`;
}
