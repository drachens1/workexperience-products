import { defineStore } from "pinia";
import { normaliseProductsFetched } from "./normaliseProduct";
import { createDummyProduct, type Product, type ProductsFetched } from "./products";
import { range_contains, type Range } from "./other"
import { toCompactProductName } from "./helper";
import type { Category } from "./category";

interface Filter {query?: string, category?: string, branding?: string, tags?: string[], weight?: Range,
            price?: Range, ratings?: number, highToLow?: boolean, alphabetical?: boolean
}

export async function fetchAllProducts(): Promise<ProductsFetched> {
    const res = await fetch(`https://dummyjson.com/products?limit=195&skip=0`);
    const json = await res.json();
    let fetched = normaliseProductsFetched(json);
    while (fetched.products.length < 194) {
        const toSend = `https://dummyjson.com/products?limit=${194-fetched.products.length * 2}&skip=${fetched.products.length}`;
        const res = await fetch(toSend);
        const json = await res.json();
        let newFetched = normaliseProductsFetched(json);
        fetched = {
            products: fetched.products.concat(newFetched.products),
            skip: 0,
            limit: 194,
            total: 194
        }
    }
    return fetched;
}


export const useProductsManager = defineStore('productsManager', {
    state: () => ({
        dummyProduct: createDummyProduct(),
        productNameMap: new Map() as Map<string, number>,
        products: [] as Product[],
        tagsMap: new Map() as Map<string, Set<string>>,
        brands: new Map() as Map<string, Set<string>>,
        currentFilter: {} as Filter,
        categories: [] as Category[],
        uniqueBrandSet: [] as string[],
        initiated: false,
    }),
    getters: {
        numberOfProducts(state): number {
            return state.products.length;
        },

        getDummyProduct(state): Product {
            return state.dummyProduct
        },

        hasInitiated(): boolean {
            return this.initiated
        },

        getBrands(state): string[] {
            return state.uniqueBrandSet
        }
    },
    actions: {
        async init() {
            if (this.initiated) { console.log("didnt init"); return }
            console.log("init")
            const productsFetched = await fetchAllProducts();
            let tags: Map<string, Set<string>> = new Map();
            let brands: Map<string, Set<string>> = new Map();
            let productNameMap: Map<string, number> = new Map();
            let takenCats: Set<string> = new Set();
            let categories: Category[] = [];
            let uniqueBrandSet: Set<string> = new Set();

            productsFetched.products.forEach(product => {
                let category = product.category;
                if (tags.has(category)) {
                    let currentList = tags.get(category)!;
                    for (const tag of product.tags) {
                        currentList.add(tag)
                    }
                    tags.set(category, currentList)
                } else {
                    let currentList: Set<string> = new Set()
                    for (const tag of product.tags) {
                        currentList.add(tag)
                    }
                    tags.set(category, currentList)
                }

                if (product.brand!="") {
                    if (brands.has(category)) {
                        let currentList = brands.get(category)!;
                        currentList.add(product.brand)
                        brands.set(category, currentList)
                    } else {
                        let s: Set<string> = new Set();
                        s.add(product.brand)
                        brands.set(category, s)
                    }

                    uniqueBrandSet.add(product.brand)
                }

                if (!takenCats.has(product.category)) {
                    categories.push({
                        name: product.category,
                        image_src: product.images[0]!
                    });
                    takenCats.add(product.category)
                }

                productNameMap.set(toCompactProductName(product.title), product.id)
            });
            
            this.initiated = true;
            this.products = productsFetched.products;
            this.tagsMap = tags
            this.brands = brands;
            this.productNameMap = productNameMap;
            this.categories = categories
            this.uniqueBrandSet = Array.from(uniqueBrandSet)
        },

        getBrandNamesAutoComp(query: string, category?: string): string[] {
            if (category && category!="" && this.brands.has(category!)) {
                const brandCat = this.brands.get(category!)!
                if (query == "") {
                    return Array.from(brandCat)
                } else {
                    return Array.from(brandCat).filter(brand => brand.toLowerCase().includes(query))
                }
            }
            if (query == "") {
                return this.uniqueBrandSet
            }
            return this.uniqueBrandSet.filter(brand => brand.toLowerCase().includes(query))
        },

        getProductNamesAutoComp(query: string): string[] {
            return this.products.filter((product) => product.title.toLowerCase().includes(query)).map((product) => product.title)
        },

        getTagsAutoComp(query: string, category: string): string[] {
            if (category == "") {
                return []
            }
            const tags = this.tagsMap.get(category)
            if (tags) {
                if (query == "") {
                    return Array.from(tags)
                }
                return Array.from(tags).filter(tag => tag.toLowerCase().includes(query))
            }
            return []
        },

        getCategoryNamesAutoComp(query: string): string[] {
            if (query == "") {
                return Array.from(this.tagsMap.keys())
            }
            return Array.from(this.tagsMap.keys()).filter(cat => cat.toLowerCase().includes(query))
        },

        getProducts(start: number, batch: number): Product[] {
            let outP: Product[] = this.products;
            const filter = this.currentFilter;

            if (filter.branding && filter.branding != "") {
                outP = outP.filter(p => p.brand==filter.branding!)
            }

            if (filter.category && filter.category != "") {
                outP = outP.filter(p => p.category==filter.category!)
            }

            if (filter.weight && (filter.weight.min != -1 && filter.weight.max != -1)) {
                outP = outP.filter(p => range_contains(filter.weight!, p.weight))
            }

            if (filter.price && (filter.price.min != -1 && filter.price.max != -1)) {
                outP = outP.filter(p => range_contains(filter.price!, p.price))
            }

            if (filter.ratings && filter.ratings != -1) {
                outP = outP.filter(p => p.rating >= filter.ratings!)
            }

            if (filter.query && filter.query != "") {
                outP = outP.filter(p => p.title.toLowerCase().includes(filter.query!))
            }

            if (filter.tags) {
                outP = outP.filter(p => hasAllTags(p.tags, filter.tags!))
            }

            if (filter.highToLow != undefined) {
                if (filter.highToLow!.valueOf()) {
                    outP = outP.sort((p1, p2) => p2.price - p1.price)
                } else {
                    outP = outP.sort((p1, p2) => p1.price - p2.price)
                }
            }

            if (filter.alphabetical != undefined) {
                if (filter.alphabetical) {
                    outP = outP.sort((n1, n2) => {
                        if (n1.title < n2.title) {
                            return -1;
                        } else if (n2.title < n1.title) {
                            return 1;
                        }
                        return 0;
                    })
                }
            }
            
            return outP.slice(start, start+batch)
        },

        getProductForName(name: string): Product | undefined {
            const idx = this.productNameMap.get(name);
            if (idx) {
                return this.products[idx]
            }
            return
        },

        setFilter(filter: Filter) {
            this.currentFilter = filter
        },

        addToFilter(filter: Filter) {
            if (filter.branding) {
                this.currentFilter.branding = filter.branding
            }
            if (filter.category) {
                this.currentFilter.category = filter.category
            }
            if (filter.price) {
                this.currentFilter.price = filter.price
            }
            if (filter.query) {
                this.currentFilter.query = filter.query
            }
            if (filter.ratings) {
                this.currentFilter.ratings = filter.ratings
            }
            if (filter.tags) {
                this.currentFilter.tags = filter.tags
            }
            if (filter.weight) {
                this.currentFilter.weight = filter.weight
            }
            if (filter.highToLow != undefined) {
                this.currentFilter.highToLow = filter.highToLow.valueOf()
            }
            if (filter.alphabetical != undefined) {
                this.currentFilter.alphabetical = filter.alphabetical.valueOf();
            }
        },

        removeFromFilter(filter: Filter) {
            if (filter.branding) {
                this.currentFilter.branding = undefined
            }
            if (filter.category) {
                this.currentFilter.category = undefined
            }
            if (filter.price) {
                this.currentFilter.price = undefined
            }
            if (filter.query) {
                this.currentFilter.query = undefined
            }
            if (filter.ratings) {
                this.currentFilter.ratings = undefined
            }
            if (filter.tags) {
                this.currentFilter.tags = undefined
            }
            if (filter.weight) {
                this.currentFilter.weight = undefined
            }
            if (filter.highToLow) {
                this.currentFilter.highToLow = undefined;
            }
            if (filter.alphabetical) {
                this.currentFilter.alphabetical = undefined;
            }
        },

        getCategory(id: number): Category | undefined {
            return this.categories[id]
        },

        getProduct(id: number): Product | undefined {
            return this.products[id]
        },
    }
})

function hasAllTags(productTags: string[], filterTags: string[]): boolean {
    for (const f_tag in filterTags) {
        let isIn = false
        for (const p_tag in productTags) {
            if (f_tag == p_tag) {
                isIn = true;
            }
        }
        if (!isIn) {
            return false;
        }
    }

    return true
}
