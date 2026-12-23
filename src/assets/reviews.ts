export interface Reviews {
    readonly reviews: readonly Review[];
}

export interface Review {
    readonly rating: number;
    readonly comment: string;
    readonly date: string;
    readonly reviewerName: string;
    readonly reviewerEmail: string;
}

export function normaliseReview(r: any): Review {
    return {
        rating: r.rating ?? 0,
        comment: r.comment ?? "",
        date: r.date ?? "",
        reviewerName: r.reviewerName ?? "",
        reviewerEmail: r.reviewerEmail ?? ""
    }
}
