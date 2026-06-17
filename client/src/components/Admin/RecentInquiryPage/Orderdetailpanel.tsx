import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { OrderDetail } from "./Orderdetail.types";
import { formatDate } from "./Orderdetail.types";
import { updateInquiryItemStatusRequest } from "../../../redux/inquiry/inquirySlice";
import { placeOrderRequest, resetOrderState } from "../../../redux/order/orderSlice";
import StatusBadge from "./StatusBadge";
import ItemStatusDropdown from "./ItemStatusDropdown";
import { type RootState } from "../../../redux/store";
import ConfirmationDialog from "../StockInventoryPage/ConfirmationDialog";

// ─── Icons ────────────────────────────────────────────────────────────────────

const CloseIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

// ─── Diamond placeholder image ────────────────────────────────────────────────

const DiamondPlaceholder = () => (
  <div className="w-40 h-40 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
    <svg className="w-10 h-10 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2l8 6-8 14L4 8l8-6z" />
    </svg>
  </div>
);

// ─── Diamond image component ──────────────────────────────────────────────────

function DiamondImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);

  if (!src || error) return <DiamondPlaceholder />;

  return (
    <div className="w-40 h-40 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
      <img
        src={src}
        alt={alt}
        className="object-cover w-full h-full"
        onError={() => setError(true)}
      />
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface OrderDetailPanelProps {
  order: OrderDetail | null;
  onClose: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function OrderDetailPanel({ order, onClose }: OrderDetailPanelProps) {
  const dispatch = useDispatch();
  const isOpen = !!order;

  const { loading: isPlacing, success: placeSuccess } = useSelector(
    (state: RootState) => state.order
  );

  const { detailsLoading } = useSelector(
    (state: RootState) => state.inquiry
  );

  // Order confirmation state
  const [orderConfirmOpen, setOrderConfirmOpen] = useState(false);
  const lastProcessedId = useRef<string | null>(null);

  // Prevent body scroll when panel is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle success - close panel
  useEffect(() => {
    if (placeSuccess) {
      onClose();
      dispatch(resetOrderState());
    }
  }, [placeSuccess, onClose, dispatch]);

  // Track selected diamonds and their quantities
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    if (isOpen && order) {
      const currentIds = new Set(order.items.map((item) => item.id));
      const isItemReadOnly = (item: any) => {
        return item.status === "Rejected" || (item.status === "Ordered" && item.diamondStatus === "Sold");
      };

      const initialQuantities = order.items.reduce(
        (acc, item) => ({
          ...acc,
          [item.id]: item.quantity || 1,
        }),
        {}
      );

      // Handle selection state pruning/initialization
      setSelectedItems((prev) => {
        if (lastProcessedId.current !== order.id) {
          lastProcessedId.current = order.id;
          // Only select non-readonly items by default
          const selectableIds = order.items
            .filter(item => !isItemReadOnly(item))
            .map(item => item.id);
          return new Set(selectableIds);
        }
        // Prune stale IDs and newly readonly IDs
        const pruned = new Set(
          [...prev].filter(id => {
            const item = order.items.find(i => i.id === id);
            return item && !isItemReadOnly(item);
          })
        );
        return pruned;
      });

      setItemQuantities((prev) => {
        const merged: Record<string, number> = { ...initialQuantities };
        Object.keys(prev).forEach(id => {
          if (currentIds.has(id) && (prev as Record<string, number>)[id]) {
            merged[id] = (prev as Record<string, number>)[id];
          }
        });
        return merged;
      });
    } else {
      setSelectedItems(new Set());
      setItemQuantities({});
      lastProcessedId.current = null;
    }
  }, [isOpen, order?.id, order?.items]);

  const toggleItemSelection = (itemId: string) => {
    const item = order?.items.find(i => i.id === itemId);
    const isReadOnly = item && (item.status === "Rejected" || (item.status === "Ordered" && item.diamondStatus === "Sold"));
    if (isReadOnly) return; // Cannot select readonly items

    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  };

  const updateItemQuantity = (itemId: string, newQuantity: number) => {
    setItemQuantities((prev) => ({
      ...prev,
      [itemId]: Math.max(1, newQuantity),
    }));
  };

  const handlePlaceOrderClick = () => {
    if (!order?.id || selectedItems.size === 0) return;
    setOrderConfirmOpen(true);
  };

  const confirmPlaceOrder = () => {
    if (!order?.id || selectedItems.size === 0) return;

    const activeItemIds = new Set(order.items.map((i) => i.id));
    const items = Array.from(selectedItems)
      .filter((itemId) => activeItemIds.has(itemId))
      .map((itemId) => ({
        diamondId: itemId,
        quantity: itemQuantities[itemId] || 1,
      }));

    if (items.length === 0) return;

    dispatch(placeOrderRequest({ inquiryId: order.id, items }));
    setOrderConfirmOpen(false);
  };

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const total = order?.items.reduce((sum, item) => {
    if (selectedItems.has(item.id)) {
      return sum + (item.price * (itemQuantities[item.id] || 1));
    }
    return sum;
  }, 0) ?? 0;

  const formattedDate = order?.orderDate
    ? new Date(order.orderDate).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
    : "-";

  return (
    <>
      <div
        onClick={onClose}
        className={[
          "fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 cursor-pointer",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        ].join(" ")}
      />

      <div
        className={[
          "fixed top-0 right-0 h-full z-50 bg-white shadow-2xl flex flex-col",
          "transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
        style={{ width: "700px", fontFamily: "'Poppins', sans-serif" }}
      >
        {detailsLoading && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center z-[60]">
            <div className="w-10 h-10 border-4 border-[#B88F5F] border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        {order && (
          <>
            <div className="px-7 pt-7 pb-5 flex items-center justify-between border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-2xl font-semibold text-[#000000]">
                  {order.orderNumber}
                </h2>
                <p className="text-[13px] text-[#90A1B9] mt-0.5">
                  {formattedDate}
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-7 py-5 flex flex-col gap-6">
              {/* ── Reported Issue ── */}
              {order.issue && order.issue.message && order.issue.message.trim() !== "" && (
                <div className={`p-5 rounded-2xl border transition-all ${
                  order.status === "Cancelled"
                    ? "bg-rose-50 border-rose-100 shadow-sm shadow-rose-100/20"
                    : order.issue.isResolved 
                      ? "bg-emerald-50 border-emerald-100 shadow-sm shadow-emerald-100/20" 
                      : "bg-rose-50 border-rose-100 shadow-sm shadow-rose-100/20"
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        order.status === "Cancelled"
                          ? "bg-rose-500"
                          : order.issue.isResolved ? "bg-emerald-500" : "bg-rose-500 animate-pulse"
                      }`} />
                      <span className={`text-[11px] font-bold uppercase tracking-wider ${
                        order.status === "Cancelled"
                          ? "text-rose-700"
                          : order.issue.isResolved ? "text-emerald-700" : "text-rose-700"
                      }`}>
                        {order.status === "Cancelled" 
                          ? "Order Cancelled" 
                          : order.issue.isResolved 
                            ? "Issue Resolved" 
                            : "Reported Issue"}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">
                      {formatDate(order.issue.raisedAt)}
                    </span>
                  </div>
                  <div className={`p-4 rounded-xl border-l-[3px] ${
                    order.status === "Cancelled"
                      ? "bg-white/50 border-rose-200"
                      : order.issue.isResolved 
                        ? "bg-white/50 border-emerald-200" 
                        : "bg-white/50 border-rose-200"
                  }`}>
                    <p className={`text-[13px] font-semibold italic leading-relaxed ${
                      order.status === "Cancelled" 
                        ? "text-slate-900"
                        : order.issue.isResolved ? "text-slate-600" : "text-slate-900"
                    }`}>
                      "{order.issue.message}"
                    </p>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-md font-semibold text-[#000000]">
                    Order items{" "}
                    <span className="text-[#90A1B9] font-semibold">{order.items.length}</span>
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  {order.items.map((item) => {
                    const isSelected = selectedItems.has(item.id);
                    const qty = itemQuantities[item.id] || 1;
                    const isReadOnly = item.status === "Rejected" || (item.status === "Ordered" && item.diamondStatus === "Sold");

                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-5 pb-6 border-b border-slate-100 last:border-0 last:pb-0"
                      >
                        <div className="flex items-center justify-center min-w-[24px]">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={isReadOnly}
                            onChange={() => toggleItemSelection(item.id)}
                            className={`w-5 h-5 rounded-md border-slate-300 text-[#b8924a] focus:ring-[#b8924a] transition-all ${isReadOnly ? "cursor-not-allowed opacity-40" : "cursor-pointer hover:border-[#b8924a]"}`}
                          />
                        </div>

                        <div className={`${!isSelected ? 'opacity-50 grayscale-[50%]' : ''} transition-all`}>
                          <DiamondImage src={item.image} alt={item.title} />
                        </div>

                        <div className="flex-1 min-w-0 my-auto">
                          <div className={`${!isSelected ? 'opacity-60' : ''} transition-all`}>
                            <p className="text-md font-medium text-[#000000]">
                              {item.title}
                            </p>
                            <p className="text-sm text-[#A6A7A9] font-medium mt-0.5">
                              {item.grading}
                            </p>
                            <p className="text-[13px] text-[#6B7E8F] mt-1">
                              Last Refreshed:{" "}
                              <span className="text-[#000000] text-[14px]">{item.lastRefreshed}</span>
                            </p>
                          </div>
                          <div className="mt-4 grid grid-cols-2 gap-0 p-[1px] bg-slate-50/80 rounded-[14px] border border-slate-100 shadow-sm overflow-hidden">
                            <div className="flex flex-col gap-2 p-3.5 border-r border-slate-100/80">
                              <span className="text-[9px] font-extrabold text-[#90A1B9] uppercase font-poppins tracking-[0.10em]">Diamond Status</span>
                              <div className="flex items-center">
                                <StatusBadge status={item.diamondStatus} />
                              </div>
                            </div>
                            <div className="flex flex-col gap-2 p-3.5 bg-white/40">
                              <span className="text-[9px] font-extrabold text-[#90A1B9] uppercase tracking-[0.10em] font-poppins">Inquiry Status</span>
                              <div className="mt-0.5">
                                <ItemStatusDropdown
                                  status={item.status}
                                  onChange={(newStatus) => {
                                    dispatch(updateInquiryItemStatusRequest({ 
                                      inquiryId: order.id, 
                                      diamondId: item.id, 
                                      status: newStatus 
                                    }));
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 mt-2">
                            <span className="text-[11px] text-slate-400 font-medium">Stock ID:</span>
                            <span className="text-[12px] text-[#000000] font-semibold">{item.stockId}</span>
                          </div>
                        </div>

                        <div className={`text-right flex flex-col justify-center items-end my-auto gap-3 ${!isSelected ? 'opacity-60' : ''} transition-all`}>
                          <div className="flex flex-col items-end gap-0.5">
                            <p className="text-lg font-semibold text-[#000000]">₹{(item.price * qty).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                            <p className="text-xs font-medium text-[#A6A7A9]">Total Price</p>
                          </div>

                          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden shrink-0 mt-1">
                            <button
                              onClick={() => updateItemQuantity(item.id, qty - 1)}
                              disabled={!isSelected || qty <= 1}
                              className="px-2 py-1 bg-slate-50 hover:bg-slate-100 disabled:bg-slate-100 disabled:text-slate-300 text-slate-600 transition-colors cursor-pointer text-xs"
                            >
                              -
                            </button>
                            <div className="px-2 py-1 text-[13px] font-medium text-slate-800 min-w-[32px] text-center border-x border-slate-200 bg-white">
                              {qty}
                            </div>
                            <button
                              onClick={() => updateItemQuantity(item.id, qty + 1)}
                              disabled={!isSelected}
                              className="px-2 py-1 bg-slate-50 hover:bg-slate-100 disabled:bg-slate-100 disabled:text-slate-300 text-slate-600 transition-colors cursor-pointer text-xs"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <p className="text-xl font-medium text-[#90A1B9]">Total</p>
                <div className="flex justify-center items-center">
                  <span className="text-lg font-semibold text-[#000000]">₹{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <span className="text-[12px] text-[#A6A7A9] ml-1.5 font-medium">Total Price</span>
                </div>
              </div>

              <div className="pb-10">
                <p className="text-xl font-semibold text-slate-800 mb-3">Contacts</p>
                <div className="flex flex-col gap-2.5">
                  {[
                    { label: "Name", value: order.customerName },
                    { label: "Email", value: order.contactEmail },
                    { label: "Phone", value: order.contactPhone },
                    { label: "Country", value: order.contactCountry },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex gap-4">
                      <span className="text-md text-[#90A1B9] w-16 shrink-0">{label}</span>
                      <span className="text-sm text-[#000000] ml-5 ">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 bg-white shrink-0 mt-auto">
              <button
                onClick={handlePlaceOrderClick}
                disabled={selectedItems.size === 0 || isPlacing}
                className="w-full py-3.5 px-4 bg-[#b8924a] hover:bg-[#a38040] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {isPlacing ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Placing Order...
                  </>
                ) : (
                  `Place Order (${selectedItems.size} items)`
                )}
              </button>
            </div>
          </>
        )}
      </div>

      <ConfirmationDialog 
        open={orderConfirmOpen}
        onClose={() => setOrderConfirmOpen(false)}
        onConfirm={confirmPlaceOrder}
        title="Confirm Order Placement"
        message={`Are you sure you want to place this order for ${selectedItems.size} item(s)? This will notify the customer and prepare the order for processing.`}
        confirmText="Confirm Order"
        confirmColor="primary"
      />
    </>
  );
}