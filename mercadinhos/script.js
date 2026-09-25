document.addEventListener("DOMContentLoaded", () => {
  lucide.createIcons();

  const markets = {
    "sao-jorge": "Mercado São Jorge",
    "sao-luiz": "Mercado São Luiz",
    "olha-praca": "Mercado Olha a Praça",
    "bom-preco": "Mercado Bom Preço",
    "preco-bom": "Mercado Preço Bom"
  };

  const products = {
    cafe: { id: "cafe", name: "Café moído", price: 29 },
    acucar: { id: "acucar", name: "Açúcar cristal", price: 5 },
    feijao: { id: "feijao", name: "Feijão carioca", price: 8 },
    arroz: { id: "arroz", name: "Arroz agulhinha", price: 6 },
    pao: { id: "pao", name: "Pão francês", price: 18 },
    leite: { id: "leite", name: "Leite integral UHT", price: 6 }
  };

  let selectedMarket = "";
  let selectedAddress = "";
  const cart = {};

  const panel = document.getElementById("compra");
  const selectedMarketName = document.getElementById("selected-market-name");
  const cartItems = document.getElementById("cart-items");
  const emptyCart = document.getElementById("empty-cart");
  const filledCart = document.getElementById("filled-cart");
  const cartTotal = document.getElementById("cart-total");
  const headerCount = document.getElementById("header-cart-count");
  const cartMarketNote = document.getElementById("cart-market-note");
  const modal = document.getElementById("confirmation-modal");
  const confirmStep = document.getElementById("confirm-step");
  const searchStep = document.getElementById("search-step");
  const riderStep = document.getElementById("rider-step");
  const confirmError = document.getElementById("confirm-error");
  const routeMap = document.getElementById("route-map");

  const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const totalItems = () => Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = () => Object.values(cart).reduce((sum, item) => sum + item.quantity * item.price, 0);

  function updateCart() {
    const items = Object.values(cart);
    const hasItems = items.length > 0;
    emptyCart.classList.toggle("is-visible", !hasItems);
    filledCart.classList.toggle("is-visible", hasItems);
    headerCount.textContent = totalItems();
    cartTotal.textContent = money(totalPrice());
    cartMarketNote.textContent = hasItems && selectedMarket ? "Compra em " + markets[selectedMarket] : "";

    const existing = new Map([...cartItems.children].map(row => [row.dataset.productId, row]));

    items.forEach(item => {
      let row = existing.get(item.id);
      if (!row) {
        const fragment = document.getElementById("cart-row-template").content.cloneNode(true);
        row = fragment.querySelector(".cart-row");
        row.dataset.productId = item.id;
        row.querySelector(".quantity-minus").addEventListener("click", () => changeQuantity(item.id, -1));
        row.querySelector(".quantity-plus").addEventListener("click", () => changeQuantity(item.id, 1));
        cartItems.appendChild(fragment);
        row = cartItems.lastElementChild;
      }
      row.querySelector(".cart-item-name").textContent = item.name;
      row.querySelector(".cart-item-price").textContent = money(item.price);
      row.querySelector(".cart-item-quantity").textContent = item.quantity;
      existing.delete(item.id);
    });

    existing.forEach(row => row.remove());
    lucide.createIcons();
  }

  function changeQuantity(id, amount) {
    if (!cart[id]) return;
    cart[id].quantity += amount;
    if (cart[id].quantity <= 0) delete cart[id];
    updateCart();
  }

  function chooseMarket(id) {
    const changed = selectedMarket && selectedMarket !== id;
    selectedMarket = id;

    if (changed) {
      Object.keys(cart).forEach(key => delete cart[key]);
    }

    document.querySelectorAll(".market-card").forEach(card => {
      card.classList.toggle("is-selected", card.id === "market-" + id);
    });

    selectedMarketName.textContent = markets[id];
    panel.classList.add("is-visible");
    updateCart();

    setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  }

  function showModalStep(step) {
    [confirmStep, searchStep, riderStep].forEach(element => element.classList.remove("is-visible"));
    step.classList.add("is-visible");
  }

  function openCheckout() {
    if (!selectedMarket || totalItems() === 0) return;
    confirmError.classList.add("hidden");
    showModalStep(confirmStep);
    modal.classList.add("is-visible");
  }

  function closeModal() {
    modal.classList.remove("is-visible");
    routeMap.classList.remove("is-riding");
  }

  function startSearch() {
    showModalStep(searchStep);
    const progress = document.getElementById("search-progress");
    const countdown = document.getElementById("countdown");
    let stage = 0;
    const stages = [
      "Seu pedido está sendo avaliado pelos nossos shoppers.",
      "Um dos nossos shoppers já está preparando o seu pedido.",
      "Os shoppers estão aguardando a retirada do motoboy."
    ];
    progress.style.width = "0%";
    countdown.textContent = stages[0];

    const timer = setInterval(() => {
      stage += 1;
      progress.style.width = (stage / stages.length * 100) + "%";
      countdown.textContent = stages[stage] || "";
      if (stage >= stages.length) {
        clearInterval(timer);
        setTimeout(startRide, 650);
      }
    }, 6000);
  }

  function startRide() {
    showModalStep(riderStep);
    const deliveryStatus = document.getElementById("delivery-status");
    const closeButton = document.getElementById("close-delivery");
    closeButton.classList.add("hidden");
    deliveryStatus.textContent = "O motoboy saiu da loja e está seguindo até sua casa.";
    requestAnimationFrame(() => routeMap.classList.add("is-riding"));

    setTimeout(() => {
      deliveryStatus.textContent = "Chegamos ao seu endereço. Pedido entregue!";
      closeButton.classList.remove("hidden");
      Object.keys(cart).forEach(key => delete cart[key]);
      updateCart();
    }, 8300);
  }

  document.querySelectorAll("[data-market]").forEach(button => {
    button.addEventListener("click", () => chooseMarket(button.dataset.market));
  });

  document.querySelectorAll(".add-product").forEach(button => {
    button.addEventListener("click", () => {
      if (!selectedMarket) return;
      const product = products[button.dataset.product];
      if (!cart[product.id]) cart[product.id] = { ...product, quantity: 0 };
      cart[product.id].quantity += 1;
      updateCart();
    });
  });

  document.getElementById("checkout-button").addEventListener("click", openCheckout);
  document.getElementById("cancel-checkout").addEventListener("click", closeModal);
  document.getElementById("close-delivery").addEventListener("click", closeModal);

  document.querySelectorAll(".address-choice").forEach(button => {
    button.addEventListener("click", () => {
      selectedAddress = button.value;
      document.querySelectorAll(".address-choice").forEach(choice => {
        const isSelected = choice === button;
        choice.classList.toggle("is-selected", isSelected);
        choice.setAttribute("aria-pressed", String(isSelected));
      });
      confirmError.classList.add("hidden");
    });
  });

  document.getElementById("confirm-e-form").addEventListener("submit", event => {
    event.preventDefault();
    if (!selectedAddress) {
      confirmError.textContent = "Selecione um endereço antes de confirmar.";
      confirmError.classList.remove("hidden");
      return;
    }
    confirmError.classList.add("hidden");
    startSearch();
  });

  modal.addEventListener("click", event => {
    if (event.target === modal && !searchStep.classList.contains("is-visible") && !riderStep.classList.contains("is-visible")) {
      closeModal();
    }
  });

  updateCart();
});
