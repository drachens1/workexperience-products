import { defineStore } from "pinia";
import type { Product } from "./products";

export const useCartManager = defineStore('cartManager', {
    state: () => ({
        items: [] as CartItem[],
        totalSavings: 0,
        totalCost: 0
    }),
    getters: {

    },
    actions: {
        isInCart(productId: number) {
            for (const item of this.items) {
                if (item.productId == productId) {
                    return true
                }
            }
            return false
        },

        addItem(product: Product, quantity: number) {
            let cost = product.price * (1 - product.discountPercentage / 100) * quantity;
            let prevCost = product.price * quantity;
            this.totalCost += cost;
            let savings = prevCost - cost;
            this.totalSavings += savings;

            for (let item of this.items) {
                if (item.productId == product.id) {
                    item.quantity += quantity
                    item.cost += cost;
                    item.savings += savings;
                    return
                }
            }

            this.items.push({
                productId: product.id,
                title: product.title,
                image: product.images[0]!,
                quantity,
                savings,
                cost,
                minimumQuantity: product.minimumOrderQuantity,
                maximumQuantity: product.stock
            })
        }
    }
});

export interface CartItem {
    productId: number,
    title: string,
    image: string,
    quantity: number,
    savings: number,
    cost: number,
    minimumQuantity: number,
    maximumQuantity: number
}
