import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import type { RootState } from "../../../../redux/store";
import TableHeader from "./TableHeader";
import DiamondRow from "./DiamondRow";
import PaginationBar from "./PaginationBar";

export default function DiamondTable({ diamonds }: { diamonds: any[] }) {
  const { diamondsTotal } = useSelector((state: RootState) => state.diamondFilter);

  return (
    <div className="bg-white border border-gray-200 flex flex-col h-full rounded-md shadow-sm overflow-hidden min-w-0">

      <div className="flex-1 overflow-x-auto overflow-y-auto w-full relative">
        <table className="w-full min-w-375 text-sm text-left">
          <TableHeader />
          <tbody>
            {diamonds.map((diamond: any, i: number) => (
              <DiamondRow
                key={diamond.id || i}
                diamond={diamond}
              />
            ))}
          </tbody>
        </table>
      </div>

      <PaginationBar />
    </div>
  );
}