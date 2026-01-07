document.addEventListener("DOMContentLoaded", () => {

/* ================== إعدادات ================== */
const ADMIN_PASS = "black@2025";

let selectedProduct = null;

const products = [];
const orders = [];

/* ================== عناصر ================== */
const shop = document.getElementById("shop");
const order = document.getElementById("order");
const admin = document.getElementById("admin");
const doneOrders = document.getElementById("doneOrders");

const productsEl = document.getElementById("products");
const catsEl = document.getElementById("categories");
const ptable = document.getElementById("ptable");
const ordersEl = document.getElementById("orders");

const loginBox = document.getElementById("loginBox");
const passInput = document.getElementById("pass");

const cname = document.getElementById("cname");
const cphone = document.getElementById("cphone");
const csize = document.getElementById("csize");
const cstate = document.getElementById("cstate");
const ccity = document.getElementById("ccity");

const pPrice = document.getElementById("pPrice");
const dPrice = document.getElementById("dPrice");
const tPrice = document.getElementById("tPrice");

const pname = document.getElementById("pname");
const pcat = document.getElementById("pcat");
const pprice = document.getElementById("pprice");
const pimg = document.getElementById("pimg");

/* ================== الولايات ================== */
cstate.innerHTML = `<option value="">اختر الولاية</option>`;
Object.keys(algeriaStates).forEach(state => {
  cstate.innerHTML += `<option value="${state}">${state}</option>`;
});

cstate.addEventListener("change", () => {
  const state = cstate.value;
  ccity.innerHTML = `<option value="">اختر البلدية</option>`;
  dPrice.innerText = 0;

  if (!state) return;

  algeriaStates[state].cities.forEach(city => {
    ccity.innerHTML += `<option value="${city}">${city}</option>`;
  });

  dPrice.innerText = algeriaStates[state].price;
  tPrice.innerText = Number(pPrice.innerText) + algeriaStates[state].price;
});

/* ================== تسجيل الدخول ================== */
window.login = () => {
  if (passInput.value === ADMIN_PASS) {
    loginBox.style.display = "none";
    shop.classList.add("hidden");
    admin.classList.remove("hidden");
    loadOrders();
  } else {
    alert("كلمة السر خاطئة");
  }
};

/* ================== اختصار الدخول ================== */
document.addEventListener("keydown", e => {
  if (e.ctrlKey && e.shiftKey && e.code === "KeyL") {
    loginBox.style.display = "flex";
    passInput.focus();
  }
});

/* ================== تنقل ================== */
window.backToShop = () => {
  admin.classList.add("hidden");
  order.classList.add("hidden");
  doneOrders.classList.add("hidden");
  shop.classList.remove("hidden");
};

window.backToAdmin = () => {
  doneOrders.classList.add("hidden");
  admin.classList.remove("hidden");
};

/* ================== التصنيفات ================== */
function renderCategories() {
  catsEl.innerHTML = `<button onclick="filterCat('all')">الكل</button>`;
  [...new Set(products.map(p => p.cat))].forEach(c => {
    catsEl.innerHTML += `<button onclick="filterCat('${c}')">${c}</button>`;
  });
}

window.filterCat = cat => {
  if (cat === "all") renderProducts(products);
  else renderProducts(products.filter(p => p.cat === cat));
};

/* ================== عرض المنتجات ================== */
function renderProducts(list) {
  productsEl.innerHTML = "";
  if (!list.length) {
    productsEl.innerHTML = `<p style="grid-column:1/-1;text-align:center">لا توجد منتجات</p>`;
    return;
  }

  list.forEach(p => {
    productsEl.innerHTML += `
      <div class="card">
        <img src="${p.img}">
        <h4>${p.name}</h4>
        <p>${p.price} دج</p>
        <button onclick="selectProduct('${p.id}')">شراء الآن</button>
      </div>
    `;
  });
}

window.selectProduct = id => {
  selectedProduct = products.find(p => p.id === id);
  if (!selectedProduct) return;

  pPrice.innerText = selectedProduct.price;
  dPrice.innerText = 0;
  tPrice.innerText = selectedProduct.price;

  csize.innerHTML = `<option value="">اختر المقاس</option>`;
  selectedProduct.sizes.forEach(s => {
    csize.innerHTML += `<option value="${s}">${s}</option>`;
  });

  shop.classList.add("hidden");
  order.classList.remove("hidden");
};

/* ================== تأكيد الطلب ================== */
window.confirmOrder = () => {
  if (!cname.value || !cphone.value || !csize.value || !cstate.value) {
    alert("يرجى ملء جميع الحقول");
    return;
  }

  push(ref(db, "orders"), {
    product: selectedProduct.name,
    productImg: selectedProduct.img,
    size: csize.value,
    name: cname.value,
    phone: cphone.value,
    state: cstate.value,
    city: ccity.value,
    total: tPrice.innerText,
    date: new Date().toLocaleString(),
    done: false
  });

  alert("تم إرسال الطلب بنجاح ✅");
  backToShop();
};

/* ================== إضافة منتج ================== */
window.addProduct = () => {
  if (!pname.value || !pcat.value || !pprice.value || !pimg.files[0]) {
    alert("أكمل بيانات المنتج");
    return;
  }

  const sizes = [...document.querySelectorAll(".sizes input:checked")]
    .map(i => i.value);

  if (!sizes.length) {
    alert("اختر المقاسات");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    push(ref(db, "products"), {
      name: pname.value,
      cat: pcat.value,
      price: Number(pprice.value),
      img: reader.result,
      sizes
    });
  };
  reader.readAsDataURL(pimg.files[0]);

  pname.value = pcat.value = pprice.value = "";
  pimg.value = "";
  document.querySelectorAll(".sizes input").forEach(i => i.checked = false);
};

/* ================== لوحة الإدارة ================== */
function renderAdmin() {
  ptable.innerHTML = "";
  products.forEach(p => {
    ptable.innerHTML += `
      <tr>
        <td><img src="${p.img}" width="40"></td>
        <td>${p.name}</td>
        <td>${p.price}</td>
        <td>
          <button onclick="deleteProduct('${p.id}')">🗑</button>
        </td>
      </tr>
    `;
  });

  ordersEl.innerHTML = "";
  orders.filter(o => !o.done).forEach((o, i) => {
    ordersEl.innerHTML += `
      <tr>
        <td><img src="${o.productImg}" class="order-img"></td>
        <td>${o.product}</td>
        <td>${o.size}</td>
        <td>${o.name}</td>
        <td>${o.phone}</td>
        <td>${o.state}</td>
        <td>${o.city}</td>
        <td>${o.total}</td>
        <td>${o.date}</td>
        <td>
          <button onclick="finishOrder(${i})" class="success">✔</button>
          <button onclick="deleteOrder(${i})" class="danger">🗑</button>
        </td>
      </tr>
    `;
  });
}

/* ================== Firebase ================== */
function loadProducts() {
  onValue(ref(db, "products"), snap => {
    products.length = 0;
    const data = snap.val();

    if (data) {
      for (let id in data) {
        products.push({ id, ...data[id] });
      }
    }

    renderCategories();
    renderProducts(products);
    renderAdmin();
  });
}

function loadOrders() {
  onValue(ref(db, "orders"), snap => {
    orders.length = 0;
    const data = snap.val();

    if (data) {
      for (let id in data) {
        orders.push({ id, ...data[id] });
      }
    }

    renderAdmin();
  });
}

window.finishOrder = i => {
  update(ref(db, "orders/" + orders[i].id), { done: true });
};

window.deleteOrder = i => {
  remove(ref(db, "orders/" + orders[i].id));
};

window.deleteProduct = id => {
  if (confirm("حذف المنتج؟")) {
    remove(ref(db, "products/" + id));
  }
};

/* ================== تشغيل ================== */
loadProducts();

});
