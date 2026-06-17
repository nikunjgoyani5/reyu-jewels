import { FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import { EyeIcon, PencilIcon, TrashIcon } from "lucide-react";
import BasicMenu from "./BasicMenu";


interface StockActionDropdownProps {
    id: string;
    onAction: (id: string, action: string) => void;
}

export default function StockActionDropdown({ id, onAction }: StockActionDropdownProps) {
    return (
        <div className="relative inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer group">
            {/* 3 dots icon */}
            <svg className="w-[18px] h-[18px] text-slate-400 group-hover:text-slate-600 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="5" cy="12" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="19" cy="12" r="1.5" />
            </svg>

            {/* Invisible native select dropdown that exactly overlays the icon */}
           

            <BasicMenu id={id} onAction={onAction} />
        </div>
    );
}
