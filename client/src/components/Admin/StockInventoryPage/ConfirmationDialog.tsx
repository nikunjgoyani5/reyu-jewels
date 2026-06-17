import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'error' | 'primary' | 'secondary' | 'success' | 'warning' | 'info';
  confirmVariant?: 'contained' | 'outlined' | 'text';
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmColor = "primary",
  confirmVariant = "contained",
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="confirmation-dialog-title"
      aria-describedby="confirmation-dialog-description"
      PaperProps={{
        sx: {
          borderRadius: '12px',
          padding: '8px',
        },
      }}
    >
      <DialogTitle id="confirmation-dialog-title" sx={{ fontWeight: 600, color: '#1f2937' }}>
        {title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="confirmation-dialog-description" sx={{ color: '#4b5563', fontSize: '14px' }}>
          {message}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ padding: '16px 24px' }}>
        <Button 
          onClick={onClose} 
          sx={{ 
            color: '#6b7280', 
            textTransform: 'none', 
            fontWeight: 500,
            '&:hover': { backgroundColor: '#f3f4f6' }
          }}
        >
          {cancelText}
        </Button>
        <Button 
          onClick={onConfirm} 
          variant={confirmVariant} 
          color={confirmColor}
          sx={{ 
            textTransform: 'none', 
            fontWeight: 500,
            borderRadius: '8px',
            boxShadow: 'none',
          }}
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
