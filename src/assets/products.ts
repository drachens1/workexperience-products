import type { Dimensions, Meta } from './other';
import type { Reviews } from './reviews';

export interface ProductsFetched {
    readonly products: Product[],
    readonly total: number;
    readonly skip: number;
    readonly limit: number;
}

export interface Product {
    readonly id: number;
    readonly title: string;
    readonly description: string;
    readonly category: string,
    readonly price: number;
    readonly discountPercentage: number;
    readonly rating: number;
    readonly stock: number;
    readonly tags: string[];
    readonly brand: string;
    readonly sku: string;
    readonly weight: number;
    readonly dimensions: Dimensions;
    readonly warrantyInformation: string;
    readonly shippingInformation: string;
    readonly availabilityStatus: string;
    readonly reviews: Reviews;
    readonly returnPolicy: string;
    readonly minimumOrderQuantity: number;
    readonly meta: Meta;
    readonly thumbnail: string;
    readonly images: string[]
}

export function createDummyProduct(): Product {
    return {
    id: 0,
    title: '',
    description: '',
    category: '',
    price: 0,
    discountPercentage: 0,
    rating: 0,
    stock: 0,
    tags: [],
    brand: '',
    sku: '',
    weight: 0,
    dimensions: {},
    warrantyInformation: '',
    shippingInformation: '',
    availabilityStatus: '',
    reviews: {
        reviews: []
    },
    returnPolicy: '',
    minimumOrderQuantity: 0,
    meta: {},
    thumbnail: '',
    images: [""]
}
}
