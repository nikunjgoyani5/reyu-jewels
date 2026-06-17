import React, { useEffect, useState } from "react";
import { Popover } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers-pro/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers-pro/AdapterDayjs";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams, useNavigate } from "react-router-dom";
import StatCardGrid from "./StatCardGrid";
import SalesChart from "./SalesChart";
import DaterangePicker from "./Daterangepicker";
import StockDistribution from "./StockDistribution";
import InquiryTable from "./InquiryTable";
import OrderDetailPanel from "../RecentInquiryPage/Orderdetailpanel";
import { mapInquiryToOrderDetail } from "../RecentInquiryPage/Orderdetail.types";
import { fetchDashboardRequest } from "../../../redux/dashboard/dashboardSlice";
import { fetchInquiriesRequest, fetchInquiryDetailsRequest, clearSelectedInquiry } from "../../../redux/inquiry/inquirySlice";
import { type RootState } from "../../../redux/store";
import { useMemo } from "react";

const Dashboard: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data, loading: dashboardLoading } = useSelector((state: RootState) => state.dashboard);
  const { inquiries, selectedInquiry, loading: inquiriesLoading } = useSelector((state: RootState) => state.inquiry);

  // Selected order for detail panel
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder = useMemo(() => {
    if (!selectedOrderId) return null;
    
    // Use selectedInquiry if it matches the current selectedOrderId
    if (selectedInquiry && (selectedInquiry.id === selectedOrderId || selectedInquiry._id === selectedOrderId || selectedInquiry.inquiryId === selectedOrderId)) {
      return mapInquiryToOrderDetail(selectedInquiry);
    }

    // Fallback to finding in the list (initial partial data)
    const inquiry = inquiries.find((i: any) => (i.id === selectedOrderId || i._id === selectedOrderId || i.inquiryId === selectedOrderId));
    if (!inquiry) return null;
    return mapInquiryToOrderDetail(inquiry);
  }, [selectedOrderId, inquiries, selectedInquiry]);
  
  const startDate = searchParams.get("start") || undefined;
  const endDate = searchParams.get("end") || undefined;

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  useEffect(() => {
    dispatch(fetchDashboardRequest({ startDate, endDate }));
    // Fetch latest 5 inquiries from inquiry service
    dispatch(fetchInquiriesRequest({ page: 1, limit: 5 }));
  }, [dispatch, startDate, endDate]);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleInquiryClick = (id: string) => {
    setSelectedOrderId(id);
    dispatch(fetchInquiryDetailsRequest(id));
  };

  const handleClosePanel = () => {
    setSelectedOrderId(null);
    dispatch(clearSelectedInquiry());
  };

  const applyDateFilter = (start: Date | null, end: Date | null) => {
    if (start && end) {
      const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      
      const startStr = formatDate(start);
      const endStr = formatDate(end);
      navigate(`/admin/dashboard?start=${startStr}&end=${endStr}`);
    }
    handleClose();
  };

  const clearDateFilter = () => {
    navigate("/admin/dashboard");
    handleClose();
  };

  const isLoading = dashboardLoading && !data;

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-[#B88F5F] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="w-full p-10 bg-amber-50/20 min-h-full pt-0">
        <div className=" py-4 font-poppins">
          <h1 className="text-black font-semibold text-xl ">
            Executive Dashboard
          </h1>
          <p className="text-xs text-[#A6A7A9]">
            Welcome back! Here's what's happening today.
          </p>
        </div>

        {data && (
          <>
            <StatCardGrid stats={data.stats} />

            <div className="lg:flex lg:gap-5 mt-px ">
              <SalesChart 
                data={data.salesTrend} 
                onDateClick={handleOpen} 
                startDate={startDate}
                endDate={endDate}
              />
              <StockDistribution 
                distribution={data.stockDistribution} 
                totalValuation={`$${(data.stats.totalStock.totalValue / 1000000).toFixed(1)}M`} 
                totalPieces={data.stats.totalStock.count.toLocaleString()} 
              />
            </div>

            <div className="pt-6 relative">
              {inquiriesLoading && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-[5] rounded-lg">
                  <div className="w-8 h-8 border-3 border-[#B88F5F] border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              <InquiryTable 
                inquiries={inquiries} 
                onRowClick={(item) => handleInquiryClick(item.id || item._id || item.inquiryId)} 
              />
            </div>
          </>
        )}

        <OrderDetailPanel
          order={selectedOrder}
          onClose={handleClosePanel}
        />

        <Popover
          open={Boolean(anchorEl)}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          sx={{
            '& .MuiPaper-root': {
              borderRadius: '20px',
              boxShadow: 'none',
              background: 'transparent'
            }
          }}
        >
          <DaterangePicker 
            onApply={applyDateFilter} 
            onClear={clearDateFilter} 
            initialStart={startDate}
            initialEnd={endDate}
          />
        </Popover>
      </div>
    </LocalizationProvider>
  );
};

export default Dashboard;

