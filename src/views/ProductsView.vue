<script setup lang="ts">
import { onBeforeMount, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import type { Product } from '../assets/products';
import { useProductsManager } from '@/assets/productsManager';
import Slider from 'primevue/slider';
import AutoComplete, { type AutoCompleteCompleteEvent } from 'primevue/autocomplete';
import Rating from 'primevue/rating';
import ScrollTop from 'primevue/scrolltop';
import Toolbar from 'primevue/toolbar';
import Button from 'primevue/button';
import Popover from 'primevue/popover';
import RadioButton from 'primevue/radiobutton';
import FloatLabel from 'primevue/floatlabel';
import { useCartManager } from '@/assets/cartManager';
import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';
import { formatNumberToPrice, onlyFirstSentence, setClipboard, toCompactProductName } from '@/assets/helper';
import ContextMenu from 'primevue/contextmenu';
import Checkbox from 'primevue/checkbox';

const toast = useToast();

const route = useRoute();
const router = useRouter();

const intersector = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null; 

const productsManager = useProductsManager();
const cartManager = useCartManager();

const totalProducts = 194; 
const currentOffset = ref(0);
const batchSize = 34;

const products = ref<Product[] | null>(null);

const extraFilters = ref();

const ratingsLower = ref(0)
const rangePrice = ref([0, 100])
const rangeWeight = ref([0, 100]) //divided by 10

const toggleExtraFilters = (event) => {
    extraFilters.value.toggle(event)
};

function fetchProducts() {
    const productsFetched = productsManager.getProducts(currentOffset.value, batchSize);
    if (products.value) {
        products.value = products.value.concat(productsFetched)
    } else {
        products.value = productsFetched
    }
}

function handleFetchProducts() {
    if (currentOffset.value < totalProducts) {
        fetchProducts();
        currentOffset.value+=batchSize;
    }
}

function refreshFetchProducts() {
    reset();
    handleFetchProducts();
}

watch(rangePrice, (newP, oldP) => {
    productsManager.addToFilter({ price: { min: newP[0]!, max: newP[1]! } })
    refreshFetchProducts()
})

watch(rangeWeight, (newW, oldW) => {
    productsManager.addToFilter({ weight: { min: newW[0]! / 10, max: newW[1]! / 10 } })
    refreshFetchProducts()
})

watch(ratingsLower, (newR, oldR) => {
    productsManager.addToFilter({ ratings: newR })
    refreshFetchProducts()
})

function reset() {
    currentOffset.value = 0;
    products.value = null;
}

const selectedTags = ref();
const filteredTagNames = ref<string[]>([]);

function tagsAutoComp(event: AutoCompleteCompleteEvent) {
    const query = event.query.toLowerCase();

    filteredTagNames.value = productsManager.getTagsAutoComp(query, selectedCategory.value);
}

function updateParams() {
    console.log("update")
    if (selectedCategory.value) {
        router.replace(`/products/category/${selectedCategory.value}`)
    } else if (selectedBrandName.value) {
        router.replace(`/products/brand/${selectedBrandName.value}`)
    }  else {
        router.replace('/products/')
    }
}

watch(selectedTags, (newTag, oldTag) => {
    console.log(newTag)
    if (newTag) {
        productsManager.setFilter({ tags: newTag })
    } else {
        productsManager.removeFromFilter({ tags: [""] })
    }
    refreshFetchProducts();
})

const priceFiltering = ref(0);

const selectedBrandName = ref();
const filteredBrandNames = ref<string[]>(productsManager.getBrandNamesAutoComp(""));

watch(priceFiltering, (newPrice, oldPrice) => {
    if (newPrice==0) {
        productsManager.removeFromFilter({ highToLow: true })
    } else {
        productsManager.addToFilter({ highToLow: newPrice == 2 })
    }
    refreshFetchProducts();
})

const sortAlphabetically = ref();

watch(sortAlphabetically, (newAlpha, oldAlpha) => {
    if (newAlpha) {
        console.log()
        productsManager.addToFilter({ alphabetical: newAlpha })
    } else {
        productsManager.removeFromFilter({ alphabetical: true })
    }
    refreshFetchProducts();
})

function brandAutoComp(event: AutoCompleteCompleteEvent) {
    const query = event.query.toLowerCase();

    filteredBrandNames.value = productsManager.getBrandNamesAutoComp(query, selectedCategory.value);
}

watch(selectedBrandName, (newBrand, oldBrand) => {
    if (newBrand) {
        productsManager.addToFilter({ branding: newBrand })
    } else {
        productsManager.removeFromFilter({ branding: "remove" })
    }
    refreshFetchProducts();
    updateParams();
})

const selectedItemName = ref();
const filteredItemName = ref<string[]>(productsManager.getProductNamesAutoComp(""));

function autoComp(event: AutoCompleteCompleteEvent) {
    const query = event.query.toLowerCase();

    filteredItemName.value = productsManager.getProductNamesAutoComp(query);
}

watch(selectedItemName, (newSelected, oldSelected) => {
    if (newSelected) {
        productsManager.addToFilter({ query: newSelected.toLowerCase()! })
    } else {
        productsManager.removeFromFilter({ query: "remove" })
    }
    refreshFetchProducts();
})

const selectedCategory = ref();
const filteredCategory = ref<string[]>(productsManager.getCategoryNamesAutoComp(""));

function categoryAutoComp(event: AutoCompleteCompleteEvent) {
    const query = event.query.toLowerCase();
    
    filteredCategory.value = productsManager.getCategoryNamesAutoComp(query);
}

watch(selectedCategory, (category, oldS) => {
    if (category) {
        productsManager.addToFilter({ category })
        filteredTagNames.value = productsManager.getTagsAutoComp("", category)
        filteredBrandNames.value = productsManager.getBrandNamesAutoComp("", category);
    } else {
        productsManager.removeFromFilter({ category: "remove" })
    }
    refreshFetchProducts();
    updateParams();
})

function clearFilters(shouldToast: boolean) {
    rangePrice.value = [0, 100];
    rangeWeight.value = [0, 100];
    selectedBrandName.value = undefined;
    selectedCategory.value = undefined;
    selectedItemName.value = undefined;
    selectedTags.value = undefined;
    priceFiltering.value = 0;
    sortAlphabetically.value = undefined;
    
    productsManager.setFilter({})
    clear();

    if (shouldToast) {
        toast.add({ severity: 'success', summary: 'Cleared filters successfully', life: 1000 })
    }

    router.replace(`/products/`)
}

function clear() {
    reset();
    handleFetchProducts();
}

onBeforeMount(async () => {
    await productsManager.init();
    reset();
    handleFetchProducts();
})

onMounted(async () => {
    clearFilters(false);
    observer = new IntersectionObserver((entries) => {
        if (entries[0]?.isIntersecting) {
            handleFetchProducts()
        }
    }, {
        rootMargin: "200px"
    });
    
    if (intersector.value) {
        observer.observe(intersector.value)
    }

    const category = route.params.category;
    if (category) {
        selectedCategory.value = category as string
    }

    const brand = route.params.brand;
    if (brand) {
        selectedBrandName.value = brand as string
    }
})

onUnmounted(() => {
    if (observer) {
        observer.disconnect()
    }
})

const rightCLickMenu = ref();
const rightSelectedId = ref<number | null>(null);


function addToCart() {
    if (rightSelectedId) {
        const product = productsManager.getProduct(rightSelectedId.value!)
        if (product) {
            cartManager.addItem(product, product.minimumOrderQuantity)
            toast.add({ severity: 'success', summary: `Added ${product.minimumOrderQuantity} ${product.title} to the cart`, detail: `The total cost is now ${formatNumberToPrice(cartManager.totalCost)}`, life: 3000 })
        }
    }
}

const rightClickButtons = ref([
    {
        label: 'Buy',
    },
    {
        label: 'Add',
        command: () => {
            addToCart();
        }
    },
    {
        separator: true
    },
    {
        label: 'Open',
        command: () => {
            if (rightSelectedId) {
                const product = productsManager.getProduct(rightSelectedId.value!)
                if (product) {
                    window.location.href = `/product/${toCompactProductName(product.title)}`
                }
            }
        }
    },
    {
        label: 'Open in new tab',
        command: () => {
            if (rightSelectedId) {
                const product = productsManager.getProduct(rightSelectedId.value!)
                if (product) {
                    const opened = window.open(`http://localhost:5173/product/${toCompactProductName(product.title)}`, '_blank');
                    if (opened) {
                        opened.focus();
                    }
                }
            }
        }
    },
    {
        separator: true
    },
    {
        label: 'Copy',
        command: () => {
            if (rightSelectedId) {
                const product = productsManager.getProduct(rightSelectedId.value!)
                if (product) {
                    setClipboard(`http://localhost:5173/product/${toCompactProductName(product.title)}`)
                    toast.add({ severity: 'success', summary: `Copied to clipboard!`, life: 2000 })
                }
            }
        }
    }
])

function showRightClickMenu(payload: PointerEvent, productId: number) {
    rightSelectedId.value = productId;
    rightCLickMenu.value.show(payload)
}

</script>


<template>
    <Toast />
    <Toolbar class="sticky" style="border-radius: 12px;">
        <template #start>
            <FloatLabel variant="on">
                <AutoComplete v-model="selectedItemName" input-id="search" :auto-option-focus="true" :suggestions="filteredItemName" showClear @complete="autoComp" optionLabel="label" inputClass="w-full md:w-56" scrollHeight="14rem">
                    <template #option="product">
                        <label>{{ product.option }}</label>
                    </template>
                </AutoComplete>
                <label for="search" class="text-muted-color">Products</label>
            </FloatLabel>
        </template>

        <template #center>
            <div class="search-containers">
            <FloatLabel variant="on">
                <AutoComplete v-model="selectedCategory" input-id="categories" :auto-option-focus="true" dropdown :suggestions="filteredCategory" showClear @complete="categoryAutoComp" inputClass="w-full md:w-56" scrollHeight="14rem">
                    <template #option="category">
                        <label>{{ category.option }}</label>
                    </template>
                </AutoComplete>
                <label for="categories" class="text-muted-color">Categories</label>
            </FloatLabel>
            <div v-if="selectedCategory && selectedCategory!=''">
                <FloatLabel variant="on">
                    <AutoComplete  v-model="selectedTags" input-id="tags" :suggestions="filteredTagNames" multiple dropdown showClear @complete="tagsAutoComp" inputClass="w-full md:w-56" scrollHeight="14rem">
                        <template #option="tag">
                            <span>{{tag.option}}</span>
                        </template>
                    </AutoComplete>
                    <label for="tags" class="text-muted-color">Tags</label>
                </FloatLabel>
            </div>

            <FloatLabel variant="on">
                <AutoComplete v-model="selectedBrandName" input-id="brands" :auto-option-focus="true" dropdown :suggestions="filteredBrandNames" showClear @complete="brandAutoComp" inputClass="w-full md:w-56" scrollHeight="14rem">
                    <template #option="brand">
                        <label>{{ brand.option }}</label>
                    </template>
                </AutoComplete>
                <label for="brands" class="text-muted-color">Brands</label>
            </FloatLabel>
            </div>

        </template>

        <template #end>
            <div id="myToolbar" ref="myToolbar"/>
            <div class="search-containers">
                <Button iconOnly severity="secondary" arial-label="Filter" variant="outlined" class="filter-icon-container" @click="toggleExtraFilters"><img class="filter-icon" src="https://cdn-icons-png.flaticon.com/512/107/107799.png"></img></Button>
               
                <Button severity="danger" variant="outlined" @click="clearFilters(true)">Clear Filters</Button>
            </div>
        </template>
    </Toolbar>
    <div class="products-container">
        
        <RouterLink class="product-container" v-for="product in products" @contextmenu="showRightClickMenu($event, product.id)" 
        :key="product.id" :to="`/product/${toCompactProductName(product.title)}`">
            <img :src="product.images[0]">
            <h3>{{ product.title }}</h3>
            <span>{{ onlyFirstSentence(product.description) }}</span>
            <div class="row center on-the-bottom">
                <p class="pricing">{{ formatNumberToPrice(product.price) }}</p>
                <Rating class="bigger-another-seperate" v-model="product.rating" readonly />
                <span class="another-seperate">({{ product.reviews.reviews.length }})</span>
            </div>
            <button class="add-to-cart-btn">Read more</button><!--Looks nice but doesnt work lol-->
        </RouterLink>
    </div>
    <ScrollTop />
    <ContextMenu ref="rightCLickMenu" :model="rightClickButtons" @hide="rightSelectedId=null">
    </ContextMenu>

    <Popover ref="extraFilters" class="max-w-xs w-full" append-to="#myToolbar">
        <div class="flex justify-between">
            <span>Weight:</span>
            <span v-if="rangeWeight[1]==100" class="another-seperate">{{ rangeWeight[0]!/10 }}kg - {{ rangeWeight[1]!/10 }}kg+</span>
            <span v-else class="another-seperate">{{ rangeWeight[0]!/10 }}kg - {{ rangeWeight[1]!/10 }}kg</span>
            <Slider v-model="rangeWeight" range :minStepsBetweenHandles="20" class="max-w-3xs mx-auto w-full top-seperate" />
        </div>
        <br>
        <div class="flex justify-between">
            <span>Ratings</span>
            <span class="another-seperate">minimum:</span>
            <div>
                <rating v-model="ratingsLower" allowHalf />
            </div>
        </div>
        <br>
        <div>
            <label>Prices:</label>
            <label v-if="rangePrice[1]==100" class="another-seperate">£{{ rangePrice[0] }} - £{{ rangePrice[1] }}+</label>
            <label v-else>£{{ rangePrice[0] }} - £{{ rangePrice[1] }}</label>
            <div>
                <Slider v-model="rangePrice" range :minStepsBetweenHandles="20" class="max-w-3xs mx-auto w-full top-seperate" />
            </div>
            <div class="top-seperate">
                <RadioButton v-model="priceFiltering" input-id="price-high" name="price" value="2"/>
                <label class="another-seperate" for="price-high">High to low</label>
                <RadioButton v-model="priceFiltering" input-id="price-high" name="price" value="0" class="another-seperate" />
                <label class="another-seperate" for="price-high">Neither</label>
                <RadioButton v-model="priceFiltering" input-id="price-low" name="price" value="1" class="another-seperate" />
                <label class="another-seperate" for="price-low">Low to high</label>
            </div>

        </div>
        <br>
        <div>
            <Checkbox v-model="sortAlphabetically" binary></Checkbox>
            <label class="another-seperate">Alphabetical</label>
        </div>
        </Popover>

    <div ref="intersector"></div>
</template>
