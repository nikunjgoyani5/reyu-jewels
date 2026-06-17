import * as React from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

// ─── Style maps ───────────────────────────────────────────────────────────────

const statusConfig: Record<
  string,
  { bg: string; color: string; hoverBg: string; dotColor: string }
> = {
  Pending: {
    bg: "#eff6ff",
    color: "#3b82f6",
    hoverBg: "#dbeafe",
    dotColor: "#3b82f6",
  },
  Rejected: {
    bg: "#fef2f2",
    color: "#ef4444",
    hoverBg: "#fee2e2",
    dotColor: "#ef4444",
  },
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface ItemStatusDropdownProps {
  status: string;
  onChange: (status: string) => void;
  disabled?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ItemStatusDropdown({
  status,
  onChange,
  disabled,
}: ItemStatusDropdownProps) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (s: string) => {
    onChange(s);
    handleClose();
  };

  const cfg = statusConfig[status] || statusConfig.Pending;

  return (
    <div onClick={(e) => e.stopPropagation()}>
      {/* Trigger Button */}
      <Button
        id="item-status-button"
        aria-controls={open ? "item-status-menu" : undefined}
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
          fontSize: "12px",
          fontWeight: 600,
          textTransform: "none",
          borderRadius: "8px",
          padding: "4px 8px 4px 10px",
          minWidth: "110px",
          justifyContent: "space-between",
          border: `1px solid ${cfg.color}22`,
          "&:hover": {
            backgroundColor: cfg.hoverBg,
            border: `1px solid ${cfg.color}44`,
          },
          cursor: "pointer",
          "&:disabled": {
            opacity: 0.45,
            cursor: "not-allowed",
          },
          transition: "all 0.2s ease",
        }}
      >
        <div className="flex items-center gap-1.5 ">
           <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: cfg.dotColor }}
          />
          {status}
        </div>
      </Button>

      {/* Dropdown Menu */}
      <Menu
        id="item-status-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            sx: {
              minWidth: "110px",
              borderRadius: "10px",
              boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
              marginTop: "4px",
              overflow: "hidden",
            },
          },
          list: {
            "aria-labelledby": "item-status-button",
            sx: { padding: "4px" },
          },
        }}
        transformOrigin={{ horizontal: "left", vertical: "top" }}
        anchorOrigin={{ horizontal: "left", vertical: "bottom" }}
      >
        {["Pending", "Rejected"].map((s) => {
          const c = statusConfig[s];
          const isActive = s === status;
          return (
            <MenuItem
              key={s}
              selected={isActive}
              onClick={() => handleSelect(s)}
              sx={{
                fontSize: "12px",
                fontWeight: isActive ? 700 : 600,
                color: c.color,
                borderRadius: "6px",
                padding: "6px 10px",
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
                transition: "background-color 0.1s ease",
                "&::before": {
                  content: '""',
                  display: "inline-block",
                  width: "6px",
                  height: "6px",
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
