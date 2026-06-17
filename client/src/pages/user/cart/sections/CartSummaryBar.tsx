type Props = {
    subtotal: number;
    itemsCount: number;
    onPlaceInquiry: () => void;
    isPlacing?: boolean;
};

export default function CartSummaryBar({ subtotal, itemsCount, onPlaceInquiry, isPlacing }: Props) {
    return (
        <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
            <div className="max-w-350 mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6 lg:gap-8">

                <p className="font-medium text-base sm:text-xl  text-black text-center sm:text-left">
                    Cart subtotal: ({itemsCount} items): ₹{subtotal.toFixed(2)}
                </p>

                <button
                    onClick={onPlaceInquiry}
                    disabled={isPlacing || itemsCount === 0}
                    className="bg-[#70563F] cursor-pointer flex items-center justify-center 
                    w-full sm:w-95 h-15 rounded-md text-white font-medium text-base sm:text-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {isPlacing ? (
                        <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            Placing...
                        </div>
                    ) : (
                        "Place Inquiry"
                    )}
                </button>

            </div>
        </div>
    );
}