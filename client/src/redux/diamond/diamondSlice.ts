import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface DiamondState {
    loading: boolean;
    success: boolean;
    error: string | null;
    sessionId: string | null;
    previewData: any[]; // Using any[] temporarily until we map it to StockItem[] inside the UI
    isParsing: boolean;
    isConfirming: boolean;
    isCanceling: boolean;
    previewTotalRecords: number;
    processedRecords: number;
    failedRecords: number;
    diamonds: any[];
    diamondDetails: any | null;
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
        hasNext: boolean;
        hasPrev: boolean;
    } | null;
    errorDetails: any[] | null;
}

const initialState: DiamondState = {
    loading: false,
    success: false,
    error: null,
    sessionId: null,
    previewData: [],
    previewTotalRecords: 0,
    processedRecords: 0,
    failedRecords: 0,
    isConfirming: false,
    isCanceling: false,
    isParsing: false,
    diamonds: [],
    diamondDetails: null,
    pagination: null,
    errorDetails: null,
};

const diamondSlice = createSlice({
    name: "diamond",
    initialState,
    reducers: {
        addDiamondRequest: (state, _action: PayloadAction<FormData>) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        },
        addDiamondSuccess: (state) => {
            state.loading = false;
            state.success = true;
        },
        addDiamondFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        importExcelRequest: (state, _action: PayloadAction<FormData>) => {
            state.loading = true;
            state.isParsing = true;
            state.success = false;
            state.error = null;
            state.sessionId = null;
            state.previewData = [];
            state.previewTotalRecords = 0;
            state.processedRecords = 0;
            state.failedRecords = 0;
            state.errorDetails = null;
        },
        importExcelSuccess: (state, action: PayloadAction<{ sessionId: string, totalRecords: number, processedRecords: number, failedRecords: number }>) => {
            state.loading = false;
            state.isParsing = false;
            state.success = true;
            state.sessionId = action.payload.sessionId;
            state.previewTotalRecords = action.payload.totalRecords;
            state.processedRecords = action.payload.processedRecords;
            state.failedRecords = action.payload.failedRecords;
            state.previewData = [];
            state.errorDetails = null;
        },
        importExcelFailure: (state, action: PayloadAction<{ message: string, details?: any[] }>) => {
            state.loading = false;
            state.isParsing = false;
            state.error = action.payload.message;
            state.errorDetails = action.payload.details || null;
        },
        fetchPreviewChunkRequest: (_state, _action: PayloadAction<{ sessionId: string, page: number, limit: number }>) => {
            // no specific loading toggle to avoid UI flickering, handled via intersection observers mostly
        },
        fetchPreviewChunkSuccess: (state, action: PayloadAction<{ previewData: any[] }>) => {
            // Append the new generic block of data
            state.previewData = [...state.previewData, ...action.payload.previewData];
        },
        fetchPreviewChunkFailure: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
        },
        confirmImportRequest: (state, _action: PayloadAction<string>) => {
            state.isConfirming = true;
            state.error = null;
        },
        confirmImportSuccess: (state) => {
            state.isConfirming = false;
            state.success = true;
            state.sessionId = null;
            state.previewData = [];
            state.previewTotalRecords = 0;
        },
        confirmImportFailure: (state, action: PayloadAction<string>) => {
            state.isConfirming = false;
            state.error = action.payload;
        },
        cancelImportRequest: (state, _action: PayloadAction<string>) => {
            state.isCanceling = true;
            state.error = null;
        },
        cancelImportSuccess: (state) => {
            state.isCanceling = false;
            state.success = true;
            state.sessionId = null;
            state.previewData = [];
            state.previewTotalRecords = 0;
        },
        cancelImportFailure: (state, action: PayloadAction<string>) => {
            state.isCanceling = false;
            state.error = action.payload;
        },
        fetchDiamondsRequest: (state, _action: PayloadAction<{ page?: number, limit?: number, filters?: any } | undefined>) => {
            state.loading = true;
            state.error = null;
        },
        fetchDiamondsSuccess: (state, action: PayloadAction<{ diamonds: any[], pagination: any }>) => {
            state.loading = false;
            state.success = true;
            state.diamonds = action.payload.diamonds;
            state.pagination = action.payload.pagination;
        },
        fetchDiamondsFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        fetchDiamondDetailsRequest: (state, _action: PayloadAction<string>) => {
            state.loading = true;
            state.success = false;
            state.error = null;
            state.diamondDetails = null;
        },
        fetchDiamondDetailsSuccess: (state, action: PayloadAction<any>) => {
            state.loading = false;
            state.success = true;
            state.diamondDetails = action.payload;
        },
        fetchDiamondDetailsFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        updateDiamondRequest: (state, _action: PayloadAction<{ id: string, data: FormData }>) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        },
        updateDiamondSuccess: (state) => {
            state.loading = false;
            state.success = true;
        },
        updateDiamondFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        deleteDiamondRequest: (state, _action: PayloadAction<string>) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        },
        deleteDiamondSuccess: (state) => {
            state.loading = false;
            state.success = true;
        },
        deleteDiamondFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        updateDiamondStatusRequest: (state, action: PayloadAction<{ id: string, status: string }>) => {
            state.loading = true;
            state.success = false;
            state.error = null;
            // console.log(action.payload.status, "mnnn")
            // Optimistic update
            const diamondIndex = state.diamonds.findIndex(d => (d.id === action.payload.id || d._id === action.payload.id));
            if (diamondIndex !== -1) {
                state.diamonds[diamondIndex] = {
                    ...state.diamonds[diamondIndex],
                    status: action.payload.status
                };
            }
            // console.log("after update", state.diamonds[diamondIndex])
        },
        updateDiamondStatusSuccess: (state) => {
            state.loading = false;
            state.success = true;
        },
        updateDiamondStatusFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        resetDiamondState: (state) => {
            state.loading = false;
            state.success = false;
            state.error = null;
            state.sessionId = null;
            state.previewData = [];
            state.previewTotalRecords = 0;
            state.processedRecords = 0;
            state.failedRecords = 0;
            state.isConfirming = false;
            state.isCanceling = false;
            state.isParsing = false;
            state.diamondDetails = null;
            state.pagination = null;
            state.errorDetails = null;
        },
    },
});

export const {
    addDiamondRequest,
    addDiamondSuccess,
    addDiamondFailure,
    importExcelRequest,
    importExcelSuccess,
    importExcelFailure,
    fetchPreviewChunkRequest,
    fetchPreviewChunkSuccess,
    fetchPreviewChunkFailure,
    confirmImportRequest,
    confirmImportSuccess,
    confirmImportFailure,
    cancelImportRequest,
    cancelImportSuccess,
    cancelImportFailure,
    fetchDiamondsRequest,
    fetchDiamondsSuccess,
    fetchDiamondsFailure,
    fetchDiamondDetailsRequest,
    fetchDiamondDetailsSuccess,
    fetchDiamondDetailsFailure,
    updateDiamondRequest,
    updateDiamondSuccess,
    updateDiamondFailure,
    deleteDiamondRequest,
    deleteDiamondSuccess,
    deleteDiamondFailure,
    updateDiamondStatusRequest,
    updateDiamondStatusSuccess,
    updateDiamondStatusFailure,
    resetDiamondState,
} = diamondSlice.actions;

export default diamondSlice.reducer;
