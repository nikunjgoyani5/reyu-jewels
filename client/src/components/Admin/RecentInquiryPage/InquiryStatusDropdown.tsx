import * as React from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { type InquiryStatus, ALL_STATUSES } from "./recentInquiry.types";

// ─── Style maps ───────────────────────────────────────────────────────────────

const statusConfig: Record<
  InquiryStatus,
  { bg: string; color: string; hoverBg: string; dotColor: string }
> = {
  Available: {
    bg: "#f0fdfa",
    color: "#14b8a6",
    hoverBg: "#ccfbf1",
    dotColor: "#14b8a6",
  },
  "On-Hold": {
    bg: "#fffbeb",
    color: "#f59e0b",
    hoverBg: "#fef3c7",
    dotColor: "#f59e0b",
  },
  Sold: {
    bg: "#fef2f2",
    color: "#ef4444",
    hoverBg: "#fee2e2",
    dotColor: "#ef4444",
  },
  "On-Memo": {
    bg: "#f4f3ff",
    color: "#8b5cf6",
    hoverBg: "#ede9fe",
    dotColor: "#8b5cf6",
  },
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface InquiryStatusDropdownProps {
  status: InquiryStatus;
  onChange: (status: InquiryStatus) => void;
  disabled?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function InquiryStatusDropdown({
  status,
  onChange,
  disabled,
}: InquiryStatusDropdownProps) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (s: InquiryStatus) => {
    onChange(s);
    handleClose();
  };

  const cfg = statusConfig[status];

  return (
    <div onClick={(e) => e.stopPropagation()}>
      {/* Trigger Button */}
      <Button
        id="inquiry-status-button"
        aria-controls={open ? "inquiry-status-menu" : undefined}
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
        id="inquiry-status-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            sx: {
              minWidth: "130px",
              borderRadius: "12px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.10)",
              marginTop: "6px",
              overflow: "hidden",
            },
          },
          list: {
            "aria-labelledby": "inquiry-status-button",
            sx: { padding: "5px" },
          },
        }}
        transformOrigin={{ horizontal: "left", vertical: "top" }}
        anchorOrigin={{ horizontal: "left", vertical: "bottom" }}
      >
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