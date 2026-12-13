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

function loadProducts(page){
  fetch('https://http-api-1.zavhorodnii.org/api/products?page='+ page + '&limit=' + limit).then((response) => {
    if (!response.ok) {
      throw new Error("Error with downloading");
    }
    return response.json()

  }).then(json => {
    console.log("Answer from site:", json);

    const products = json.data || json.products || json;
    if (!Array.isArray(products)) {
        throw new Error("Site do not deliver");
    }
    const totalPage = json.pagination?.totalPages;
    if (typeof totalPage === 'number'&& totalPage > 0 ) {
        maxPage = totalPage;
    }else {
        maxPage = maxPage || 1;
    }
    productsSection.replaceChildren()
    
    products.forEach(function(prod) {
      const Fragment = createTemplateProduct(prod);
      productsSection.appendChild(Fragment);
    });

    pageInfo.innerText = 'Page '+ page+ ' of ' + maxPage
    if (page <=1 ){
      prevBtn.setAttribute('disabled', 'true')
    }else {
      prevBtn.removeAttribute('disabled')
    }
    if(page >= maxPage){
      nextBtn.setAttribute('disabled', 'true');
    } else {
      nextBtn.removeAttribute('disabled');
    }
  }).catch(e => {
      console.error(e.message || e)
      productsSection.innerText = 'Products from site do not download (('
  })
}


prevBtn.addEventListener('click', () => {
    if (currentPage >1){
      currentPage--;
      loadProducts(currentPage)
    }
});


nextBtn.addEventListener('click', () => {
  if (currentPage < maxPage){
      currentPage++;
      loadProducts(currentPage)
  }
});

loadProducts(currentPage);