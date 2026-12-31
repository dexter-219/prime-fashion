
const cart = [];

const cartToggle = document.getElementById("cart-toggle");
const cartDrawer = document.getElementById("cart-drawer");
const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const closeCart = document.getElementById("close-cart");

function updateCart() {
  cartCount.textContent = cart.length;

  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.textContent = "Your cart is empty.";
    return;
  }

  cart.forEach((item, index) => {
    const div = document.createElement("div");
    div.style.marginTop = "15px";

    const name = document.createElement("span");
    name.textContent = item;

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.style.marginLeft = "10px";

    remove.addEventListener("click", () => {
      cart.splice(index, 1);
      updateCart();
    });

    div.append(name, remove);
    cartItems.appendChild(div);
  });
}

document.querySelectorAll(".add-to-cart").forEach(button => {
  button.addEventListener("click", () => {
    cart.push(button.dataset.name);
    updateCart();
    cartDrawer.hidden = false;
  });
});

cartToggle.addEventListener("click", () => {
  cartDrawer.hidden = !cartDrawer.hidden;
});

closeCart.addEventListener("click", () => {
  cartDrawer.hidden = true;
});

updateCart();
