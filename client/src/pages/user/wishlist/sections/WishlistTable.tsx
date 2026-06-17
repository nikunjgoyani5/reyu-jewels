import React, { useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper
} from "@tanstack/react-table";
import { Heart, ArrowUpDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlistRequest } from "../../../../redux/wishlist/wishlistSlice";
import { addToBasketRequest } from "../../../../redux/basket/basketSlice";
import type { RootState } from "../../../../redux/store";
import reyu from "../../../../assets/diamonds/reyu.webp";
import toast from "react-hot-toast";

// Simplified type for the normalized diamond
interface NormalizedDiamond {
  id: string;
  name: string;
  stoneId: string;
  shape: string;
  carat: number | string;
  color: string;
  colorType?: string;
  whiteColor?: string;
  fancyPrimaryColor?: string;
  fancyIntensity?: string;
  clarity: string;
  cut: string;
  price: number | string;
  totalPrice: number | string;
  certificateNumber: string;
  imageUrl: string;
  isRemoved?: boolean;
  measurement?: any;
  measurements?: string;
}

const columnHelper = createColumnHelper<NormalizedDiamond>();

const Th = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-1 cursor-pointer hover:text-black">
    {children}
    <ArrowUpDown size={12} className="text-gray-400" />
  </div>
);

export default function WishlistTable({ diamonds }: { diamonds: any[] }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { toggleLoading } = useSelector((state: RootState) => state.wishlist);
  const { addLoading } = useSelector((state: RootState) => state.basket);

  const handleToggle = (e: React.MouseEvent, diamondId: string) => {
    e.stopPropagation();
    if (diamondId) {
      dispatch(toggleWishlistRequest(diamondId));
    }
  };


  const columns = useMemo(() => [
    columnHelper.display({
      id: 'toggle',
      header: () => (
        <Heart size={16} fill="white" className="text-gray-400 mx-auto" />
      ),
      cell: (info) => {
        const diamond = info.row.original;
        const isToggling = toggleLoading === diamond.id;
        // In the wishlist page, anything currently in the list is by definition "favorited"
        // unless it's being removed.
        return (
          <div className="text-center">
            <button
              type="button"
              disabled={isToggling}
              className="hover:scale-110 transition-transform disabled:opacity-50 cursor-pointer"
              onClick={(e) => handleToggle(e, diamond.id)}
            >
              {isToggling ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-500 mx-auto"></div>
              ) : (
                <Heart size={16} fill="#EF4444" stroke="#EF4444" className="mx-auto" />
              )}
            </button>
          </div>
        );
      },
    }),
    columnHelper.accessor('imageUrl', {
      header: () => <span className="text-xs font-semibold text-gray-700">Images</span>,
      cell: (info) => (
        <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
          <img
            src={info.getValue() || reyu}
            alt="diamond"
            className="w-full h-full object-contain"
            onError={(e) => {
              e.currentTarget.src = reyu;
            }}
          />
        </div>
      ),
    }),
    columnHelper.accessor('name', {
      header: () => <Th>Name</Th>,
      cell: (info) => <span className="font-medium text-gray-800">{info.getValue()}</span>,
    }),
    columnHelper.accessor('stoneId', {
      header: () => <Th>Stone ID</Th>,
      cell: (info) => <span className="text-gray-600 font-mono text-[11px]">{info.getValue()}</span>,
    }),
    columnHelper.accessor('shape', {
      header: () => <Th>Shape</Th>,
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('carat', {
      header: () => <Th>Carat</Th>,
      cell: (info) => typeof info.getValue() === 'number' ? Number(info.getValue()).toFixed(2) : info.getValue(),
    }),
    columnHelper.accessor('color', {
      header: () => <Th>Color</Th>,
      cell: (info) => {
        const d = info.row.original;
        const displayColor = (d.color && d.color !== "-") ? d.color : (d.colorType === 'White' ? "" : d.colorType);
        return (
          <div className="flex flex-col">
            <span className="font-medium text-gray-900">{displayColor}</span>
            {d.colorType && (
              <span className={`text-[9px] font-bold uppercase ${d.colorType === 'White' ? 'text-gray-400' : 'text-[#70563F]'}`}>
                {d.colorType}
              </span>
            )}
          </div>
        );
      },
    }),
    columnHelper.accessor('clarity', {
      header: () => <Th>Clarity</Th>,
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('cut', {
      header: () => <Th>Cut</Th>,
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('totalPrice', {
      header: () => <Th>Total Price</Th>,
      cell: (info) => {
        const diamond = info.row.original;
        const val = info.getValue() || diamond.price;
        const isAddingToBasket = !!addLoading;

        const priceStr = typeof val === 'number'
          ? `₹${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : (val || "0.00");

        return (
          <div className="flex items-center">
            <span className="font-medium text-gray-900">{priceStr}</span>
          </div>
        );
      },
    }),
    columnHelper.accessor('certificateNumber', {
      header: () => <Th>Certificate Number</Th>,
      cell: (info) => info.getValue(),
    }),
  ], [toggleLoading, addLoading, navigate, handleToggle]);

  const table = useReactTable({
    data: diamonds,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  });

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="w-full text-sm border-collapse">
        <thead className="bg-[#F4EAE4]">
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={`header-${headerGroup.id}`}>
              {headerGroup.headers.map(header => (
                <th
                  key={`th-${header.id}`}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-700 whitespace-nowrap border-b border-gray-200"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500 italic">
                No diamonds in your wishlist
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row, idx) => (
              <tr
                key={`row-${row.id}`}
                onClick={() => navigate(`/diamonds/${row.original.id}`)}
                className={`border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer ${idx % 2 === 0 ? "bg-white" : "bg-[#fcfcfc]"
                  }`}
              >
                {row.getVisibleCells().map(cell => (
                  <td key={`td-${cell.id}`} className="px-4 py-4 whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}