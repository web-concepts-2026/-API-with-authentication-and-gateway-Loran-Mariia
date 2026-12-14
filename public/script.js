const authSection = document.getElementById("auth-section");
const appSection = document.getElementById("app-section");
const loginForm = document.getElementById("login-form");
const authError = document.getElementById("auth-error");
const currentUser = document.getElementById("current-user");
const logoutBtn = document.getElementById("logout-btn");
const userPanel = document.getElementById("user-panel");


const loginInput = document.getElementById("login-input");
const passwordInput = document.getElementById("password-input");


function getToken(){
    return localStorage.getItem("token")
}

function saveToken(token){
    localStorage.setItem("token", token);
}
function deleteToken(){
    localStorage.removeItem("token");
}

function readToken(token){
    if (!token ) {
        return null;
    }
    try {
        const parts  = token.split(".");
        if(parts.length !==3 || !parts[1]){
            return null;
        }
        let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padLength = (4 - (base64.length % 4)) % 4;
        base64 = base64.padEnd(base64.length + padLength, "=");

        return JSON.parse(atob(base64));
    } catch (e) {
        return null;
    }
}


function renderAuthState(token) {
    const payload = readToken(token);
    const isLoggedIn = Boolean(token && payload);

    if (authSection) {
        authSection.hidden = isLoggedIn;
    }
    if (appSection) {
        appSection.hidden = !isLoggedIn;
    }
    if (userPanel) {
        userPanel.hidden = !isLoggedIn;
    }
    if (isLoggedIn) {
        if (currentUser) {
            currentUser.textContent = payload.login || payload.user || "User";
        }
        if (authError) {
            authError.textContent = "";
        }
    } else {
        if (currentUser) {
            currentUser.textContent = "";
        }
    }
}

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (authError) {
            authError.textContent = "";
        }
        const login = (loginInput?.value ?? "").trim();
        const password = passwordInput?.value ?? "";

        try {
            const response = await fetch("/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ login, password }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok || !data.token) {
                if (authError) {
                    authError.textContent = data.message || "Invalid login or password";
                }
                return;
            }

            saveToken(data.token);
            loginForm.reset();
            renderAuthState(data.token);
            if (typeof loadProducts === "function") {
                loadProducts(1);
            }
        } catch (e) {
            if (authError) {
                authError.textContent = "Network error while signing in";
            }
        }
    });
}

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        deleteToken();
        currentPage = 1;
        if (productsSection) {
            productsSection.replaceChildren();
        }
        renderAuthState(null);
    });
}













function createTemplateProduct(product) {
    const fragment2 = new DocumentFragment()
    const productArticle = document.createElement('article')
    if(product.is_featured === 1){
      productArticle.setAttribute('class', 'product featured')
    }else if (product.stock_quantity === 0){
      productArticle.setAttribute('class', 'product out-of-stock')
    }else {
      productArticle.setAttribute('class', 'product')
    }

    fragment2.appendChild(productArticle)

    const productImage = document.createElement('div')
    productImage.setAttribute('class', 'product-image')
    productArticle.appendChild(productImage)

    if(product.is_featured === 1){
      const span = document.createElement('span')
      span.setAttribute('class', 'tag')
      span.innerText = 'Featured'
      productImage.appendChild(span)
    }

    if (product.stock_quantity === 0){
      const span = document.createElement('span')
      span.setAttribute('class', 'tag tag-muted')
      span.innerText = 'Sold out'
      productImage.appendChild(span)
    }


    const productBody = document.createElement('div')
    productBody.setAttribute('class', 'product-body')
    productArticle.appendChild(productBody);

    const header = document.createElement('h2')
    header.setAttribute('class', 'product-title')
    header.innerText = product.name;
    productBody.appendChild(header)

    const desc = document.createElement('p')
    desc.setAttribute('class', 'product-desc')
    desc.innerText = product.description;
    productBody.appendChild(desc)
    
    const meta = document.createElement('p')
    meta.setAttribute('class', 'product-meta')
    meta.innerText = product.rating_average + '(' + product.rating_count + ') · In stock: '+product.stock_quantity ;
    productBody.appendChild(meta)

    const productFooter = document.createElement('div')
    productFooter.setAttribute('class', 'product-footer')
    productBody.appendChild(productFooter);
    
    const price = document.createElement('p')
    price.setAttribute('class', 'price')
    price.innerText ="$"+ product.price;
    productFooter.appendChild(price)

    if(product.sale_price !== null && product.sale_price !== undefined) {
      const saleprice = document.createElement('p')
      saleprice.setAttribute('class', 'sale')
      saleprice.innerText = "$"+ product.sale_price;
      productFooter.appendChild(saleprice)
    }

//     <button type="button" class="btn btn-primary     btn-sm">Add to cart</button>

    const button = document.createElement('button');
    button.setAttribute('type','button')
    button.setAttribute('class','btn btn-primary btn-sm')
    button.innerText = 'Add to cart'

// <button type="button" class="btn" disabled>← Prev</button>
    if (product.stock_quantity === 0){
      button.setAttribute('disabled','true')
    }

    button.addEventListener('click', (event) => {
        const btn = event.target;
        console.log("Click on product: ", product.name);
    });

    productFooter.appendChild(button);

    return fragment2;
}

const productsSection = document.getElementById('products');
const paginationNav = document.getElementById('pagination')
const prevBtn = paginationNav.querySelector('button:first-of-type')
const nextBtn = paginationNav.querySelector('button:last-of-type')
const pageInfo = paginationNav.querySelector('.page-info')

let currentPage =1
const limit =10
let maxPage =7

function loadProducts(page) {
    const token = getToken();
    if (!token) {
        renderAuthState(null);
        return;
    }

    const query = new URLSearchParams({
        page: String(page),
        limit: String(limit),
    });

    fetch(`/api/products?${query.toString()}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    })
        .then((response) => {
            if (response.status === 401) {
                deleteToken();
                renderAuthState(null);
                return null;
            }
            if (!response.ok) {
                throw new Error("Error with downloading");
            }
            return response.json();
        })
        .then((json) => {
            if (!json) return;

            console.log("Answer from site:", json);

            const products = json.data || json.products || json;
            if (!Array.isArray(products)) {
                throw new Error("Site do not deliver");
            }
            const totalPage = json.pagination?.totalPages;
            if (typeof totalPage === "number" && totalPage > 0) {
                maxPage = totalPage;
            } else {
                maxPage = maxPage || 1;
            }
            if (productsSection) {
                productsSection.replaceChildren();
                products.forEach(function (prod) {
                    const Fragment = createTemplateProduct(prod);
                    productsSection.appendChild(Fragment);
                });
            }

            if (pageInfo) {
                pageInfo.innerText = "Page " + page + " of " + maxPage;
            }
            if (prevBtn) {
                if (page <= 1) {
                    prevBtn.setAttribute("disabled", "true");
                } else {
                    prevBtn.removeAttribute("disabled");
                }
            }
            if (nextBtn) {
                if (page >= maxPage) {
                    nextBtn.setAttribute("disabled", "true");
                } else {
                    nextBtn.removeAttribute("disabled");
                }
            }
        })
        .catch((e) => {
            console.error(e.message || e);
            if (productsSection) {
                productsSection.innerText = "Products from site do not download ((";
            }
        });
}

if (prevBtn) {
    prevBtn.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            loadProducts(currentPage);
        }
    });
}

if (nextBtn) {
    nextBtn.addEventListener("click", () => {
        if (currentPage < maxPage) {
            currentPage++;
            loadProducts(currentPage);
        }
    });
}

const initialToken = getToken();
renderAuthState(initialToken);
if (initialToken) {
    loadProducts(currentPage);
}