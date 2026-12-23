<script lang="ts" setup>
import { onBeforeMount, ref } from 'vue';
import { useProductsManager } from '@/assets/productsManager';
import { capitalizeFirstLetter, setClipboard } from '@/assets/helper';
import { useToast } from 'primevue/usetoast';
import Toast from 'primevue/toast';
import ContextMenu from 'primevue/contextmenu';
import ScrollTop from 'primevue/scrolltop';
import { useRouter } from 'vue-router';

const toast = useToast();
const router = useRouter();

const productsManager = useProductsManager();

const rightCLickMenu = ref();
const selectedCategory = ref<string | null>(null);
const selectedBrand = ref<string | null>(null);

const rightClickButtons = ref([
    {
        label: 'Open',
        command: () => {
            if (selectedCategory.value != null) {
                router.replace(`/products/category/${selectedCategory.value}`)
            } else if (selectedBrand.value != null) {
                router.replace(`/products/brand/${selectedBrand.value}`)
            }
        }
    },
    {
        label: 'Open in new tab',
        command: () => {
            if (selectedCategory.value  != null) {
                console.log("a")
                const opened = window.open(`http://localhost:5173/products/category/${selectedCategory.value}`, '_blank');
                if (opened) {
                    opened.focus();
                }            
            }
            else if (selectedBrand.value  != null) {
                console.log("b")
                const opened = window.open(`http://localhost:5173/products/brand/${selectedBrand.value}`, '_blank');
                if (opened) {
                    opened.focus();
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
            if (selectedCategory.value) {
                setClipboard(`http://localhost:5173/products/category/${selectedCategory.value}`)
                toast.add({ severity: 'success', summary: `Copied to clipboard!`, life: 2000 })
            }
            else if (selectedBrand.value) {
                setClipboard(`http://localhost:5173/products/brand/${selectedBrand.value}`)
                toast.add({ severity: 'success', summary: `Copied to clipboard!`, life: 2000 })
            }
        }
    }
])

const quote_text = ref();
const quote_author = ref();

onBeforeMount(async () => {
    await productsManager.init();
    let res = await fetch('https://dummyjson.com/quotes/random')
    let actual_quote = await res.json();
    quote_text.value = actual_quote.quote;
    quote_author.value = actual_quote.author
})

function showRightClickMenu(payload: PointerEvent, category?: string, brand?: string) {
    if (category) {
        console.log("c")
        selectedCategory.value = category
        selectedBrand.value = null;
    }
    if (brand) { 
        console.log("d")
        selectedBrand.value = brand
        selectedCategory.value = null
    }
    rightCLickMenu.value.show(payload)
}
</script>

<template>
    <Toast />
    <h1 class="brand-header-heading">Dummy Emporium</h1>
    <h2 class="center">{{ quote_text }}</h2>
    <h3 class="center">{{ quote_author }}</h3>
    <br>
    <h2 class="center">Categories</h2>
    <div class="categories-container">
        <RouterLink class="category-container" v-for="category in productsManager.categories" :to="`/products/category/${category.name}`"  @contextmenu="showRightClickMenu($event, category.name)"> 
            <img :src="category.image_src">
            <h3 class="category-header">{{ capitalizeFirstLetter(category.name) }}</h3>
        </RouterLink>
    </div>
    <br>
    <h2 class="center">Our Brands</h2>
    <br>
    <div class="categories-container">
        <RouterLink class="category-container" v-for="brand in productsManager.getBrands" :to="`/products/brand/${brand}`"  @contextmenu="showRightClickMenu($event, undefined, brand)"> 
            <h3 class="category-header">{{ capitalizeFirstLetter(brand) }}</h3>
        </RouterLink>
    </div>
    
    <ScrollTop />
    <ContextMenu ref="rightCLickMenu" :model="rightClickButtons">
    </ContextMenu>
</template>
