import * as React from 'react';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';

interface BasicMenuProps {
    id: string;
    onAction: (id: string, action: string) => void;
}

export default function BasicMenu({ id, onAction: notifyAction }: BasicMenuProps) {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleAction = (action: string) => {
        setAnchorEl(null);
        notifyAction(id, action);
    };

    return (
        <div>
            <Button
                id="basic-button"
                aria-controls={open ? 'basic-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                onClick={handleClick}
                sx={{
                    minWidth: 'auto',
                    padding: '8px',
                    borderRadius: '8px',
                    '&:hover': {
                        backgroundColor: '#f5f5f5',
                    },
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                }}
            >
                <svg className="w-5 h-5 text-slate-600 hover:text-slate-800 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="5" cy="12" r="1.5" />
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="19" cy="12" r="1.5" />
                </svg>
            </Button>

            <Menu
                id="basic-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                slotProps={{
                    paper: {
                        sx: {
                            minWidth: '100px',
                            borderRadius: '12px',
                            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
                            marginTop: '8px',
                        },
                    },
                    list: {
                        'aria-labelledby': 'basic-button',
                        sx: {
                            padding: '6px 0',
                        },
                    },
                }}
                transformOrigin={{ horizontal: 'center', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'center', vertical: 'bottom' }}
            >
                <MenuItem
                    onClick={() => handleAction('View')}
                    sx={{
                        py: 1.2,
                        px: 2,
                        '&:hover': {
                            backgroundColor: '#f0f7ff',
                        },
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                    }}
                >
                    <ListItemIcon sx={{ minWidth: '40px', color: '#2563eb' }}>
                        <VisibilityIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                        primary="View"
                        primaryTypographyProps={{
                            sx: {
                                fontSize: '14px',
                                fontWeight: '500',
                                color: '#1f2937',
                                letterSpacing: '0.3px',
                            },
                        }}
                    />
                </MenuItem>

                <MenuItem
                    onClick={() => handleAction('Edit')}
                    sx={{
                        py: 1.2,
                        px: 2,
                        '&:hover': {
                            backgroundColor: '#fef3f0',
                        },
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                    }}
                >
                    <ListItemIcon sx={{ minWidth: '40px', color: '#f59e0b' }}>
                        <EditIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Edit"
                        primaryTypographyProps={{
                            sx: {
                                fontSize: '14px',
                                fontWeight: '500',
                                color: '#1f2937',
                                letterSpacing: '0.3px',
                            },
                        }}
                    />
                </MenuItem>

                <MenuItem
                    onClick={() => handleAction('Delete')}
                    sx={{
                        py: 1.2,
                        px: 2,
                        '&:hover': {
                            backgroundColor: '#fef2f2',
                        },
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                    }}
                >
                    <ListItemIcon sx={{ minWidth: '40px', color: '#ef4444' }}>
                        <DeleteIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Delete"
                        primaryTypographyProps={{
                            sx: {
                                fontSize: '14px',
                                fontWeight: '500',
                                color: '#1f2937',
                                letterSpacing: '0.3px',
                            },
                        }}
                    />
                </MenuItem>
            </Menu>
        </div>
    );
}