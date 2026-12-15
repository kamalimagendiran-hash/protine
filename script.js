
/* ==========================================
   PROTEIN BITES - WEBSITE FUNCTIONALITY
========================================== */

// EDIT YOUR WHATSAPP NUMBER HERE
var WA = "919000000000";

// MINIMUM ORDER VALUE
var MIN_ORDER = 200;

// PRODUCTS
var PRODUCTS = [
    {
        id: 1,
        n: "Paneer Protein Snack",
        image: "img/Panner%20snack.png",
        d: "Crispy spiced paneer bites, high in protein.",
        w: "200 g",
        p: 180,
        pr: "18 g protein / serving"
    },
    {
        id: 2,
        n: "Moong Dal Snack",
        image: "img/Moondal.png",
        d: "Roasted moong dal crunch with Indian spices.",
        w: "200 g",
        p: 150,
        pr: "14 g protein / serving"
    },
    {
        id: 3,
        n: "Protein Dosa Batter",
        image: "img/Dosa%20batter.png",
        d: "Protein-boosted batter, ready to pour and cook.",
        w: "1 kg",
        p: 120,
        pr: "Protein-boosted"
    }
];

var COMBOS = [
    {
        id: "crunchy",
        n: "Crunchy Snack Combo",
        image: "img/addcrunchy%20snake.webp",
        badge: "POPULAR PICK",
        description: "Crispy moong dal crunch paired with paneer bites.",
        items: [{id: 1, qty: 1}, {id: 2, qty: 1}]
    },
    {
        id: "fitness",
        n: "Fitness Snack Combo",
        image: "img/addfitness%20snak%20combo.jpg",
        badge: "FITNESS FAVORITE",
        description: "A satisfying snack mix with paneer and moong dal.",
        items: [{id: 1, qty: 2}, {id: 2, qty: 1}]
    },
    {
        id: "party",
        n: "Party Snack Box",
        image: "img/addparty%20snack%20box.webp",
        badge: "LIMITED BATCH",
        description: "A shareable assortment for get-togethers and celebrations.",
        items: [{id: 1, qty: 2}, {id: 2, qty: 2}]
    },
    {
        id: "starter",
        n: "Protein Starter Combo",
        image: "img/addProtein%20Starter%20Combo.png",
        badge: "STARTER BOX",
        description: "Try paneer bites, moong dal crunch and protein dosa batter.",
        items: [{id: 1, qty: 1}, {id: 2, qty: 1}, {id: 3, qty: 1}]
    }
];

// CART STORAGE
var cart = {};
var comboCart = {};

// SHORTCUT
var $ = function(id) {
    return document.getElementById(id);
};

// RUPEE FORMAT
function inr(n) {
    return "₹" + n;
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function renderProducts() {

    $("grid").innerHTML = PRODUCTS.map(function(p) {

        return `
            <div class="card">
                <div class="emoji">
                    <img src="${p.image}" alt="${p.n}" loading="lazy">
                </div>

                <h3>${p.n}</h3>

                <p>${p.d}</p>

                <div class="meta">
                    ${p.pr} · ${p.w}
                </div>

                <div class="row">
                    <span class="price">${inr(p.p)}</span>

                    <button class="add" data-id="${p.id}">
                        Add to cart +
                    </button>
                </div>
            </div>
        `;

    }).join("");
}

function productById(id) {
    return PRODUCTS.find(function(product) {
        return product.id === id;
    });
}

function comboBasePrice(combo) {
    return combo.items.reduce(function(sum, item) {
        var product = productById(item.id);
        return sum + product.p * item.qty;
    }, 0);
}

function comboOfferPrice(combo) {
    return Math.round(comboBasePrice(combo) * .9);
}

function comboSavings(combo) {
    return comboBasePrice(combo) - comboOfferPrice(combo);
}

function comboItemsMarkup(combo) {
    return combo.items.map(function(item) {
        var product = productById(item.id);
        return "<li>" + item.qty + " × " + product.n + "</li>";
    }).join("");
}

function renderCombos() {
    $("combo-grid").innerHTML = COMBOS.map(function(combo) {
        return `
            <article class="combo-card">
                <div class="combo-image-wrap">
                    <img class="combo-image" src="${combo.image}" alt="${combo.n}" loading="lazy">
                    <span class="combo-badge">${combo.badge}</span>
                </div>
                <div class="combo-details">
                    <span class="combo-kicker">SMALL-BATCH COMBO</span>
                    <h3>${combo.n}</h3>
                    <p>${combo.description}</p>
                    <ul class="combo-includes">${comboItemsMarkup(combo)}</ul>
                    <div class="combo-pricing">
                        <del class="combo-original">${inr(comboBasePrice(combo))}</del>
                        <strong class="combo-offer">${inr(comboOfferPrice(combo))}</strong>
                        <span class="combo-saving">Save ${inr(comboSavings(combo))}</span>
                    </div>
                    <p class="combo-availability">Limited batches · confirm availability on WhatsApp</p>
                    <div class="combo-actions">
                        <button class="btn" type="button" data-add-combo="${combo.id}">Add Combo to Cart</button>
                        <button class="quick-view" type="button" data-quick-view="${combo.id}">Quick View</button>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

function renderBuilder() {
    $("builder-products").innerHTML = PRODUCTS.map(function(product) {
        return `
            <div class="builder-item">
                <img src="${product.image}" alt="" loading="lazy">
                <div class="builder-item-info">
                    <strong>${product.n}</strong>
                    <span>${inr(product.p)} each · ${product.w}</span>
                </div>
                <div class="builder-quantity">
                    <button type="button" data-custom-id="${product.id}" data-change="-1" aria-label="Remove one ${product.n}">−</button>
                    <input id="custom-qty-${product.id}" type="number" min="0" max="20" value="0" readonly aria-label="${product.n} quantity">
                    <button type="button" data-custom-id="${product.id}" data-change="1" aria-label="Add one ${product.n}">+</button>
                </div>
            </div>
        `;
    }).join("");

    updateBuilderSummary();
}

function updateBuilderSummary() {
    var selectedCount = 0;
    var selectedTotal = 0;

    PRODUCTS.forEach(function(product) {
        var quantity = Number($("custom-qty-" + product.id).value) || 0;
        selectedCount += quantity;
        selectedTotal += quantity * product.p;
    });

    $("custom-count").textContent = selectedCount;
    $("custom-total").textContent = inr(selectedTotal);
}

function changeBuilderQuantity(id, amount) {
    var input = $("custom-qty-" + id);
    var nextQuantity = Number(input.value) + amount;

    input.value = Math.max(0, Math.min(20, nextQuantity));
    updateBuilderSummary();
}

// ==========================================
// CART CALCULATIONS
// ==========================================

function total() {
    var productTotal = PRODUCTS.reduce(function(sum, product) {
        return sum + (cart[product.id] || 0) * product.p;
    }, 0);

    return COMBOS.reduce(function(sum, combo) {
        return sum + (comboCart[combo.id] || 0) * comboOfferPrice(combo);
    }, productTotal);

}

function count() {
    var productCount = Object.keys(cart).reduce(function(sum, id) {
        return sum + cart[id];
    }, 0);

    return Object.keys(comboCart).reduce(function(sum, id) {
        return sum + comboCart[id];
    }, productCount);

}

// ==========================================
// DISPLAY CART
// ==========================================

function renderCart() {

    $("cnt").textContent = count();

    var productHtml = PRODUCTS
        .filter(function(p) {
            return cart[p.id];
        })
        .map(function(p) {

            return `
                <div class="item">

                    <div>
                        ${p.n}
                        <br>
                        <span class="note">${inr(p.p)} each</span>
                    </div>

                    <div class="qty">

                        <button data-m="${p.id}">−</button>

                        <span>${cart[p.id]}</span>

                        <button data-p="${p.id}">+</button>

                    </div>

                </div>
            `;

        }).join("");

    var comboHtml = COMBOS
        .filter(function(combo) {
            return comboCart[combo.id];
        })
        .map(function(combo) {
            return `
                <div class="item">
                    <div>
                        ${combo.n}
                        <br>
                        <span class="note">${inr(comboOfferPrice(combo))} each · Save ${inr(comboSavings(combo))}</span>
                    </div>
                    <div class="qty">
                        <button data-combo-m="${combo.id}" aria-label="Remove one ${combo.n}">−</button>
                        <span>${comboCart[combo.id]}</span>
                        <button data-combo-p="${combo.id}" aria-label="Add one ${combo.n}">+</button>
                    </div>
                </div>
            `;
        }).join("");

    $("items").innerHTML =
        productHtml + comboHtml || '<p class="note">Your cart is empty.</p>';

    $("total").textContent = inr(total());

    $("minnote").textContent =
        "Minimum order " + inr(MIN_ORDER) +
        ". Delivery charge confirmed on WhatsApp.";

}

function bounceCartIcon() {

    var icon = $("open").querySelector(".cart-icon");

    if (!icon) {
        return;
    }

    icon.classList.remove("cart-bounce");

    void icon.offsetWidth;

    icon.classList.add("cart-bounce");

}

function changeCombo(id, amount) {
    comboCart[id] = (comboCart[id] || 0) + amount;

    if (comboCart[id] <= 0) {
        delete comboCart[id];
    }

    renderCart();

    if (amount > 0) {
        bounceCartIcon();
    }
}

function addComboToCart(id) {
    var combo = COMBOS.find(function(item) {
        return item.id === id;
    });

    if (!combo) {
        return;
    }

    changeCombo(id, 1);
    closeComboQuickView();
    $("drawer").classList.add("open");
}

function openComboQuickView(id) {
    var combo = COMBOS.find(function(item) {
        return item.id === id;
    });

    if (!combo) {
        return;
    }

    $("combo-modal-content").innerHTML = `
        <div class="combo-quick-view">
            <img src="${combo.image}" alt="${combo.n}">
            <div>
                <span class="combo-badge">${combo.badge}</span>
                <h2 id="combo-modal-title">${combo.n}</h2>
                <p>${combo.description}</p>
                <h3>Included in this box</h3>
                <ul class="combo-includes">${comboItemsMarkup(combo)}</ul>
                <div class="combo-pricing">
                    <del class="combo-original">${inr(comboBasePrice(combo))}</del>
                    <strong class="combo-offer">${inr(comboOfferPrice(combo))}</strong>
                    <span class="combo-saving">Save ${inr(comboSavings(combo))}</span>
                </div>
                <p class="combo-availability">Small-batch availability is confirmed on WhatsApp.</p>
                <button class="btn" type="button" data-add-combo="${combo.id}">Add Combo to Cart</button>
            </div>
        </div>
    `;

    $("combo-modal").classList.add("open");
    $("combo-modal").setAttribute("aria-hidden", "false");
    $("combo-close").focus();
}

function closeComboQuickView() {
    $("combo-modal").classList.remove("open");
    $("combo-modal").setAttribute("aria-hidden", "true");
}

function addCustomComboToCart() {
    var selectedItems = PRODUCTS.map(function(product) {
        return {
            id: product.id,
            quantity: Number($("custom-qty-" + product.id).value) || 0
        };
    }).filter(function(item) {
        return item.quantity > 0;
    });

    if (!selectedItems.length) {
        alert("Choose at least one snack for your custom combo.");
        return;
    }

    selectedItems.forEach(function(item) {
        cart[item.id] = (cart[item.id] || 0) + item.quantity;
    });

    renderCart();
    bounceCartIcon();
    $("drawer").classList.add("open");
}

// ==========================================
// UPDATE CART
// ==========================================

function change(id, quantity) {

    cart[id] = (cart[id] || 0) + quantity;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    renderCart();

    if (quantity > 0) {
        bounceCartIcon();
    }

}

// ==========================================
// ADD PRODUCT
// ==========================================

$("grid").addEventListener("click", function(e) {

    var id = e.target.getAttribute("data-id");

    if (id) {

        change(Number(id), 1);

        $("drawer").classList.add("open");

    }

});

$("combo-grid").addEventListener("click", function(e) {
    var addButton = e.target.closest("[data-add-combo]");
    var quickViewButton = e.target.closest("[data-quick-view]");

    if (addButton) {
        addComboToCart(addButton.getAttribute("data-add-combo"));
    } else if (quickViewButton) {
        openComboQuickView(quickViewButton.getAttribute("data-quick-view"));
    }
});

$("combo-modal-content").addEventListener("click", function(e) {
    var addButton = e.target.closest("[data-add-combo]");

    if (addButton) {
        addComboToCart(addButton.getAttribute("data-add-combo"));
    }
});

$("builder-products").addEventListener("click", function(e) {
    var quantityButton = e.target.closest("[data-custom-id]");

    if (quantityButton) {
        changeBuilderQuantity(
            Number(quantityButton.getAttribute("data-custom-id")),
            Number(quantityButton.getAttribute("data-change"))
        );
    }
});

$("add-all-to-cart").onclick = addCustomComboToCart;

$("combo-close").onclick = closeComboQuickView;

$("combo-modal").addEventListener("click", function(e) {
    if (e.target === $("combo-modal")) {
        closeComboQuickView();
    }
});

document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
        closeComboQuickView();
    }
});

// ==========================================
// INCREASE / DECREASE CART QUANTITY
// ==========================================

$("items").addEventListener("click", function(e) {

    var plus = e.target.getAttribute("data-p");

    var minus = e.target.getAttribute("data-m");
    var comboPlus = e.target.getAttribute("data-combo-p");
    var comboMinus = e.target.getAttribute("data-combo-m");

    if (plus) {
        change(Number(plus), 1);
    }

    if (minus) {
        change(Number(minus), -1);
    }

    if (comboPlus) {
        changeCombo(comboPlus, 1);
    }

    if (comboMinus) {
        changeCombo(comboMinus, -1);
    }

});

// ==========================================
// OPEN CART
// ==========================================

$("open").onclick = function() {

    $("drawer").classList.add("open");

};

// ==========================================
// CLOSE CART
// ==========================================

$("close").onclick = function() {

    $("drawer").classList.remove("open");

};

$("drawer").addEventListener("click", function(e) {

    if (e.target === $("drawer")) {

        $("drawer").classList.remove("open");

    }

});

// ==========================================
// SEND ORDER TO WHATSAPP
// ==========================================

$("send").onclick = function() {

    if (!count()) {

        alert("Please add items to your cart first.");

        return;

    }

    if (total() < MIN_ORDER) {

        alert(
            "Minimum order is " + inr(MIN_ORDER) +
            ". Please add more products."
        );

        return;

    }

    var name = $("name").value.trim();

    var addr = $("addr").value.trim();

    if (!name || !addr) {

        alert("Please enter your name and delivery address.");

        return;

    }

    var giftRecipient = $("giftRecipient").value.trim();
    var giftMessage = $("giftMessage").value.trim();

    if ($("giftBox").checked && !giftRecipient) {
        alert("Please enter the gift recipient's name.");
        return;
    }

    var productLines = PRODUCTS
        .filter(function(p) {
            return cart[p.id];
        })
        .map(function(p) {

            return "• " + p.n +
                " x " + cart[p.id] +
                " = " + inr(p.p * cart[p.id]);

        });

    var comboLines = COMBOS
        .filter(function(combo) {
            return comboCart[combo.id];
        })
        .map(function(combo) {
            return "• " + combo.n +
                " x " + comboCart[combo.id] +
                " = " + inr(comboOfferPrice(combo) * comboCart[combo.id]) +
                " (save " + inr(comboSavings(combo) * comboCart[combo.id]) + ")";
        });

    var lines = productLines.concat(comboLines);

    var msg =
        "Hi! I'd like to place an order:\n\n" +
        lines.join("\n") +
        "\n\nTotal: " + inr(total()) +
        "\nName: " + name +
        "\nAddress: " + addr;

    if ($("weeklyPlan").checked) {
        msg += "\nWeekly plan: Please confirm a recurring weekly order.";
    }

    if ($("giftBox").checked) {
        msg += "\nGift order for: " + giftRecipient;

        if (giftMessage) {
            msg += "\nGift note: " + giftMessage;
        }
    }

    var url =
        "https://wa.me/" + WA +
        "?text=" + encodeURIComponent(msg);

    window.open(url, "_blank", "noopener");

};

// ==========================================
// FLOATING WHATSAPP
// ==========================================

$("wafloat").href =
    "https://wa.me/" + WA +
    "?text=" +
    encodeURIComponent(
        "Hi! I would like to know more about Protein Bites products."
    );

function setupScrollReveal() {

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !("IntersectionObserver" in window)) {
        return;
    }

    var sections = document.querySelectorAll("main > section:not(.hero)");
    var observer = new IntersectionObserver(function(entries, currentObserver) {

        entries.forEach(function(entry) {

            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                currentObserver.unobserve(entry.target);
            }

        });

    }, {threshold: 0.12});

    sections.forEach(function(section) {
        section.classList.add("scroll-reveal");
        observer.observe(section);
    });

}

// ==========================================
// INITIALIZE WEBSITE
// ==========================================

renderProducts();

renderCombos();

renderBuilder();

renderCart();

setupScrollReveal();
