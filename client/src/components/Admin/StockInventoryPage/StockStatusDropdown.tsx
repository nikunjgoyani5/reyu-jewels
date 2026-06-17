import * as React from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { type StockStatus, ALL_STATUSES } from "./stockInventory.types";

// ─── Style maps ───────────────────────────────────────────────────────────────

const statusConfig: Record<
  StockStatus | "All",
  { bg: string; color: string; hoverBg: string; dotColor: string }
> = {
  Sold: {
    bg: "#fef2f2",
    color: "#ef4444",
    hoverBg: "#fee2e2",
    dotColor: "#ef4444",
  },
  "On-Hold": {
    bg: "#fffbeb",
    color: "#f59e0b",
    hoverBg: "#fef3c7",
    dotColor: "#f59e0b",
  },
  "On-Memo": {
    bg: "#f0fdfa",
    color: "#14b8a6",
    hoverBg: "#ccfbf1",
    dotColor: "#14b8a6",
  },
  Available: {
    bg: "#f1f5f9",
    color: "#475569",
    hoverBg: "#e2e8f0",
    dotColor: "#475569",
  },
  All: {
    bg: "#f8fafc",
    color: "#64748b",
    hoverBg: "#f1f5f9",
    dotColor: "#94a3b8",
  },
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface StockStatusDropdownProps {
  status: StockStatus | "All";
  onChange: (status: any) => void;
  disabled?: boolean;
  allowAll?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function StockStatusDropdown({
  status,
  onChange,
  disabled,
  allowAll = false,
}: StockStatusDropdownProps) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (s: StockStatus | "All") => {
    onChange(s);
    handleClose();
  };

  const cfg = statusConfig[status];

  return (
    <div onClick={(e) => e.stopPropagation()}>
      {/* Trigger Button */}
      <Button
        id="status-button"
        aria-controls={open ? "status-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
        disabled={disabled}
        endIcon={
          <KeyboardArrowDownIcon
            sx={{
              fontSize: "16px !important",
              transition: "transform 0.2s ease",
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              color: cfg.color,
            }}
          />
        }
        sx={{
          backgroundColor: cfg.bg,
          color: cfg.color,
          fontSize: "13px",
          fontWeight: 600,
          textTransform: "none",
          borderRadius: "8px",
          padding: "5px 10px 5px 12px",
          minWidth: "130px",
          justifyContent: "space-between",
          border: `1.5px solid ${cfg.color}22`,
          gap: "4px",
          "&:hover": {
            backgroundColor: cfg.hoverBg,
            border: `1.5px solid ${cfg.color}44`,
          },
          cursor: "pointer",
          "&:disabled": {
            opacity: 0.45,
            cursor: "not-allowed",
          },
          transition: "all 0.2s ease",
          "&::before": {
            content: '""',
            display: "inline-block",
            width: "7px",
            height: "7px",
            borderRadius: "50%",
            // backgroundColor: cfg.dotColor,
            flexShrink: 0,
          },
        }}
      >
        {status}
      </Button>

      {/* Dropdown Menu */}
      <Menu
        id="status-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            sx: {
              minWidth: "140px",
              borderRadius: "12px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.10)",
              marginTop: "6px",
              overflow: "hidden",
            },
          },
          list: {
            "aria-labelledby": "status-button",
            sx: { padding: "5px" },
          },
        }}
        transformOrigin={{ horizontal: "left", vertical: "top" }}
        anchorOrigin={{ horizontal: "left", vertical: "bottom" }}
      >
        {allowAll && (
          <MenuItem
            onClick={() => handleSelect("All")}
            sx={{
              fontSize: "13px",
              fontWeight: status === "All" ? 700 : 600,
              color: statusConfig.All.color,
              borderRadius: "8px",
              padding: "7px 12px",
              gap: "8px",
              backgroundColor: status === "All" ? statusConfig.All.bg : "transparent",
              cursor: "pointer",
              "&:hover": { backgroundColor: statusConfig.All.hoverBg },
              "&::before": {
                content: '""',
                display: "inline-block",
                width: "7px",
                height: "7px",
                borderRadius: "50%",
                backgroundColor: statusConfig.All.dotColor,
                flexShrink: 0,
              },
            }}
          >
            All Status
          </MenuItem>
        )}

        {ALL_STATUSES.map((s) => {
          const c = statusConfig[s];
          const isActive = s === status;
          return (
            <MenuItem
              key={s}
              selected={isActive}
              onClick={() => handleSelect(s)}
              sx={{
                fontSize: "13px",
                fontWeight: isActive ? 700 : 600,
                color: c.color,
                borderRadius: "8px",
                padding: "7px 12px",
                gap: "8px",
                backgroundColor: isActive ? c.bg : "transparent",
                cursor: "pointer",
                "&:hover": {
                  backgroundColor: c.hoverBg,
                },
                "&.Mui-selected": {
                  backgroundColor: c.bg,
                  "&:hover": { backgroundColor: c.hoverBg },
                },
                transition: "background-color 0.15s ease",
                "&::before": {
                  content: '""',
                  display: "inline-block",
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  backgroundColor: c.dotColor,
                  flexShrink: 0,
                },
              }}
            >
              {s}
            </MenuItem>
          );
        })}
      </Menu>
    </div>
  );
}