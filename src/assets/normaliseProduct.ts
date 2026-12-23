import { normaliseDimensions, normaliseMeta } from "./other";
import type { Product, ProductsFetched } from "./products";
import { normaliseReview } from "./reviews";


export function normaliseProductsFetched(products_json: any): ProductsFetched {
    let products: Product[] = products_json.products.map(normaliseProduct);

    return {
        products,
        total: products_json.total ?? 0,
        skip: products_json.skip ?? 0,
        limit: products_json.limit ?? 0
    }
}

function niceName(s: string): string {
    return s.replaceAll('-', ' ')
}

export function normaliseProduct(p: any): Product {
    return {
        id: p.id - 1, //Very important to - 1 so that it is cool
        title: p.title ?? "",
        description: p.description ?? "",
        category: niceName(p.category ?? ""),
        price: p.price ?? 0,
        discountPercentage: p.discountPercentage ?? 0,
        rating: p.rating ?? 0,
        stock: p.stock ?? 0,
        tags: p.tags ?? [],
        brand: p.brand ?? "",
        sku: p.sku ?? "",
        weight: p.weight ?? 0,
        dimensions: normaliseDimensions(p.dimensions ?? ""),
        warrantyInformation: p.warrantyInformation ?? "",
        shippingInformation: p.shippingInformation ?? "",
        availabilityStatus: p.availabilityStatus ?? "",
        reviews: {
            reviews: p.reviews?.map(normaliseReview)
        },
        returnPolicy: p.returnPolicy ?? "",
        minimumOrderQuantity: p.minimumOrderQuantity ?? 0,
        meta: normaliseMeta(p.meta ?? ""),
        thumbnail: p.thumbnail ?? "Thumbnail not found",
        images: p.images ?? []
    }
}
