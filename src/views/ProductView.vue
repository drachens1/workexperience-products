<script setup lang="ts">
import { useProductsManager } from '@/assets/productsManager';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Accordion from 'primevue/accordion';
import AccordionPanel from 'primevue/accordionpanel';
import AccordionHeader from 'primevue/accordionheader';
import AccordionContent from 'primevue/accordioncontent';
import ScrollTop from 'primevue/scrolltop';
import Card from 'primevue/card';
import Rating from 'primevue/rating';
import Button from 'primevue/button';
import Fieldset from 'primevue/fieldset';
import Divider from 'primevue/divider';
import { useCartManager } from '@/assets/cartManager';
import Toast from 'primevue/toast';
import { useToast } from 'primevue/usetoast';
import { formatNumberToPrice } from '@/assets/helper';
import MagnifyingGlassComponent from '@/components/MagnifyingGlassComponent.vue';

const route = useRoute();
const router = useRouter();

const toast = useToast();

const cartManager = useCartManager();

const productsManager = useProductsManager();
const product = ref(productsManager.dummyProduct)
const activeImage = ref(0);

function switchImage(index: number) {
    activeImage.value = index
}

function addToCart() {
    cartManager.addItem(product.value, product.value.minimumOrderQuantity)
    toast.add({ severity: 'success', summary: `Added ${product.value.minimumOrderQuantity} ${product.value.title} to the cart`, detail: `The total cost is now ${formatNumberToPrice(cartManager.totalCost)}`, life: 3000 })
}

onMounted(async () => {
    await productsManager.init();
    
    const prod = productsManager.getProductForName(route.params.id as string)
    if (prod) {
        product.value = prod
        switchImage(0)
    } else {
        router.push('/404')
    }
})
</script>

<template>
    <Toast />
    <div class="product-page">
        <div class="row">
            <div class="display-area">
                <MagnifyingGlassComponent :src="product.images[activeImage]" />

                <div v-if="product.images.length > 1" class="gallery-container">
                    <img v-for="(image, index) in product.images" :src='image' class="gallery-image" @click="switchImage(index)"/>
                </div>
            </div>

            <div class="description-area">
                <div class="flex justify-between">
                    <h1 class="text-color">{{ product.title }}</h1>
                    <div class="right-container">
                        <span v-if="product.brand!=''" class="text-muted-color descriptor">from {{ product.brand }}</span>
                        <div>
                            <span class="tag right" v-for="tag in product.tags">
                                {{tag}}
                            </span>
                        </div>
                    </div>
                </div>
               
                
                <p class="description">{{ product.description }}</p>

                <div class="flex justify-between">
                    <Rating v-model="product.rating" readonly />
                    <span class="text-muted-colour another-seperate">({{ product.reviews.reviews.length }})</span>
                </div>
                <p>Category: {{ product.category }}</p>
                <Fieldset>
                    <div class="flex justify-between">
                        <span class="text-color">{{product.shippingInformation}}</span>
                    </div>
                    <div v-if="product.minimumOrderQuantity==1">
                        <div class="flex justify-between">
                            <span class="text-color"></span>
                            <span class="text-muted-color">{{formatNumberToPrice(product.price)}}</span>
                        </div>
                    </div>
                    <div v-else>
                        <div class="flex justify-between">
                            <span class="text-color">Minimum order quantity: </span>
                            <span class="text-muted-color">{{product.minimumOrderQuantity}}</span>
                        </div>
                        <div v-if="product.discountPercentage == 0">
                            <div class="flex justify-between">
                                <span class="text-color pricing-2">{{ formatNumberToPrice(product.price * product.minimumOrderQuantity) }}</span>
                                <span class="descriptor"> ({{formatNumberToPrice(product.price)}}/per)</span>
                            </div>
                        </div>
                        <div v-else>
                            <div class="flex seperate justify-between">
                                <span class="discount">-{{ product.discountPercentage }}% </span>
                                <span class="text-color pricing-2"> {{ formatNumberToPrice(product.price * (1 - product.discountPercentage / 100) * product.minimumOrderQuantity) }}</span>
                                <span class="descriptor"> ({{formatNumberToPrice(product.price * (1 - product.discountPercentage / 100))}}/per)</span>
                            </div>
                            <div class="flex justify-between descriptor">
                                <span class="text-color">Was </span>
                                <span class="text-muted-colour old-price">{{ formatNumberToPrice(product.price * product.minimumOrderQuantity) }}</span>
                            </div>
                        </div>
                    </div>
                    <Divider />
                    <button class="buy-btn another-seperate">Buy</Button>
                    <button class="add-to-cart-btn another-seperate" @click="addToCart">Add to Cart</button>
                </Fieldset>
            </div>
        </div>

        <Accordion class="w-full max-w-md">
            <AccordionPanel value="0">
                <AccordionHeader>
                    Basic Information
                </AccordionHeader>
                <AccordionContent>
                    <ul>
                        <li>Depth: {{product.dimensions.depth}}m</li>
                        <li>Height: {{ product.dimensions.height }}m</li>
                        <li>Width: {{ product.dimensions.width }}m</li>
                        <li>Weight: {{ product.weight }}kg</li>
                    </ul>
                </AccordionContent>
            </AccordionPanel>
            <AccordionPanel value="2">
                <AccordionHeader>
                    Return policy
                </AccordionHeader>
                <AccordionContent>
                    <p>{{ product.returnPolicy }}</p>
                </AccordionContent>
            </AccordionPanel>
            <AccordionPanel value="3">
                <AccordionHeader>
                    Warranty info
                </AccordionHeader>
                <AccordionContent>
                    <p>{{ product.warrantyInformation }}</p>
                </AccordionContent>
            </AccordionPanel>
            <AccordionPanel value="4">
                <AccordionHeader>
                    Page info
                </AccordionHeader>
                <AccordionContent>
                    <p>Created: {{ product.meta.createdAt }}</p>
                    <p>Updated: {{ product.meta.updatedAt }}</p>
                </AccordionContent>
            </AccordionPanel>
            <AccordionPanel value="10">
                <AccordionHeader>
                    Reviews
                </AccordionHeader>
                <AccordionContent>
                    <Card class="max-w-sm w-full" v-for="review in product.reviews.reviews">
                        <template #title>
                            <span>{{ review.reviewerName }}</span>
                            <div>
                                <Rating v-model="review.rating" readonly></Rating>
                            </div>
                        </template>
                        <template #content>
                            <p>{{ review.comment }}</p>
                        </template>
                    </Card>
                </AccordionContent>
            </AccordionPanel>

        </Accordion>
        <ScrollTop />
    </div>
</template>
