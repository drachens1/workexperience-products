<script lang="ts" setup>
import { useCartManager, type CartItem } from "@/assets/cartManager";
import Panel from "primevue/panel";
import Divider from "primevue/divider";
import { useProductsManager } from "@/assets/productsManager";
import Button from "primevue/button";
import { formatNumberToPrice, toCompactProductName } from "@/assets/helper";

const cartManager = useCartManager();
const productManager = useProductsManager();
</script>

<template>
  <div class="row">
    <Panel class="cart-size">
      <h2 class="center">Shopping Basket</h2>
      <div>
        <div v-if="cartManager.items.length == 0">
          <h1>No items found!</h1>
        </div>
        <div v-else>
              <table class="cart-table-fill">
          <tr>
            <th>Thumbnail</th>
            <th>Title</th>
            <th>Quantity</th>
            <th>Cost</th>
            <th>Savings</th>
          </tr>
          <tr v-for="item in cartManager.items" :key="item.productId">
            <td>
              <RouterLink :to="`/products/${toCompactProductName(item.title)}`"
                ><img class="thumbnail-image" :src="item.image"
              /></RouterLink>
            </td>
            <td>{{ item.title }}</td>
            <td>
              <div class="flex justify-between">
                <span v-if="item.quantity > item.minimumQuantity">
                  <Button severity="secondary" variant="text" @click="cartManager.addItem(productManager.getProduct(item.productId)!, -1)">-</Button>
                </span>
                <span v-else>

                </span>
                {{ item.quantity }}
                <span v-if="item.quantity < item.maximumQuantity">
                  <Button severity="secondary" variant="text" @click="cartManager.addItem(productManager.getProduct(item.productId)!, 1)">+</Button>
                </span>
                <span v-else>
                  
                </span>
              </div>
            </td>
            <td>{{ formatNumberToPrice(item.cost) }}</td>
            <td>{{ formatNumberToPrice(item.savings) }}</td>
          </tr>
        </table>
        </div>
        <Divider />
        <div class="flex justify-between right-container">
          <span class="text-color font-semibold right right-seperate">Savings:</span>
          <span class="text-color bold bigger-right-seperate">
             {{ formatNumberToPrice(cartManager.totalSavings) }}</span
          >
        </div>
        <div class="flex justify-between right-container">
          <span class="text-color font-semibold right right-seperate">Shipping:</span>
          <span class="text-color bold even-bigger-right-seperate">Free</span
          >
        </div>
        <br>
        <div class="flex justify-between right-container">
          <span class="text-color font-semibold right right-seperate">Total:</span>
          <span class="text-color bold bigger-right-seperate">
             {{ formatNumberToPrice(cartManager.totalCost) }}</span
          >
        </div>
      </div>
    </Panel>
    <div class="column">
      <Panel>
        <div class="flex justify-between">
          <span class="text-color font-semibold">Total:</span>
          <span class="text-color pricing-2">
            {{ formatNumberToPrice(cartManager.totalCost) }}</span
          >
        </div>
        <br>
        <Button size="large" severity="info" class="center">Checkout</Button>
      </Panel>
    </div>
  </div>
</template>
