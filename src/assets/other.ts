export interface Dimensions {
    readonly width?: number;
    readonly height?: number;
    readonly depth?: number;
}

export interface Meta {
    readonly createdAt?: string;
    readonly updatedAt?: string;
    readonly barCode?: string;
    readonly qrCode?: string;
}

export function normaliseDimensions(d: any): Dimensions {
    return {
        width: d.width,
        height: d.height,
        depth: d.depth
    }
}

export function normaliseMeta(m: any): Meta {
    return {
        createdAt: m.createdAt,
        updatedAt: m.updatedAt,
        barCode: m.barCode,
        qrCode: m.qrCode
    }
}

export interface Range {
    readonly min: number,
    readonly max: number
}


export function range_contains(range: Range, num: number): boolean {
    if (range.max == 100) {
        return range.min < num
    }
    return (range.min < num && num < range.max)
}
