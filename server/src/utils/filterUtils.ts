export function applyCommonMemoryFilters(
    items: any[],
    filters: {
        search?: string;
        minAmount?: number;
        maxAmount?: number;
        minDiamonds?: number;
        maxDiamonds?: number;
    }
) {
    return items.filter(item => {
        let keep = true;

        // Search filter: matches customer name, company name, or ID
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            const customerName = item.customerName || (item.client?.profileId?.fullName) || "";
            const companyName = item.companyName || (item.client?.profileId?.companyName) || "";
            const idString = (item.orderId || item._id)?.toString() || "";

            keep =
                customerName.toLowerCase().includes(searchLower) ||
                companyName.toLowerCase().includes(searchLower) ||
                idString.toLowerCase().includes(searchLower);
        }

        const totalAmount = item.totalAmount || 0;
        
        // Summing quantity if items is an array, else length.
        const totalDiamonds = item.totalDiamonds ?? 
            (Array.isArray(item.items) 
                ? item.items.reduce((sum: number, i: any) => sum + (i.quantity || 1), 0) 
                : 0);

        // Min / Max amount
        if (keep && filters.minAmount !== undefined) {
            keep = totalAmount >= Number(filters.minAmount);
        }
        if (keep && filters.maxAmount !== undefined) {
            keep = totalAmount <= Number(filters.maxAmount);
        }

        // Min / Max diamonds
        if (keep && filters.minDiamonds !== undefined) {
            keep = totalDiamonds >= Number(filters.minDiamonds);
        }
        if (keep && filters.maxDiamonds !== undefined) {
            keep = totalDiamonds <= Number(filters.maxDiamonds);
        }

        return keep;
    });
}
