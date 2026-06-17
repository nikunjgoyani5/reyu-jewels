import { Menu, Heart, ShoppingCart } from 'lucide-react';
import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import logo from "../../assets/images/logo.png";
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import { getRoleName } from '../../utils/constants/authUtils';

const Navbar = ({ userRole, toggleSidebar }: any) => {
    const { user } = useSelector((state: RootState) => state.auth);
    const wishlist = useSelector((state: RootState) => state.wishlist);
    const basket = useSelector((state: RootState) => state.basket);
    const location = useLocation();
    const navigate = useNavigate()
    const isSidebarHidden = location.pathname === '/diamonds/listing' || location.pathname === '/user/cart';

    const getInitials = (name: string) => {
        const words = name.trim().split(" ");
        if (words.length >= 2) {
            // "Alex Sterling" → "AS"
            return words[0][0].toUpperCase() + words[1][0].toUpperCase();
        } else {
            // "johndoe" → "JO"
            return name.slice(0, 2).toUpperCase();
        }
    };

    return (
        <div>
            <div className={`bg-white border-b border-gray-200 py-4 flex items-center px-5 ${isSidebarHidden ? 'justify-between' : 'justify-between xl:justify-end'}`}>

                {/* Left Section: Mobile toggle and conditional Logo */}
                <div className="flex items-center gap-4">
                    {/* Mobile menu button */}
                    <button
                        onClick={toggleSidebar}
                        className="xl:hidden text-gray-600 hover:text-black transition shrink-0 cursor-pointer"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <div className={`ml-2 hidden md:block ${!isSidebarHidden ? 'xl:hidden' : ''}`}>
                        <Link to="/">
                            <img
                                src={logo}
                                alt="Reyu Jewels"
                                className="w-30 xl:w-37.5 object-contain cursor-pointer"
                            />
                        </Link>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {userRole === "USER" && <div className="flex items-center gap-5 text-gray-600 mr-5">
                        <div className="relative group">
                            <Heart
                                onClick={() => navigate("/user/favourites")}
                                className="w-5 h-5 cursor-pointer hover:text-black transition" 
                            />
                            {((wishlist?.pagination?.total) || (wishlist?.items?.length || 0)) > 0 && (
                                <span className="absolute -top-1 -right-2 bg-[#70563F] text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full border border-white shadow-sm pointer-events-none">
                                    {wishlist?.pagination?.total || wishlist?.items?.length || 0}
                                </span>
                            )}
                        </div>
                        <div className="relative group">
                            <ShoppingCart
                                onClick={() => navigate("/user/cart")}
                                className="w-6 h-6 cursor-pointer hover:text-black transition" 
                            />
                            {basket.items.length > 0 && (
                                <span className="absolute -top-1 -right-2 bg-[#70563F] text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full border border-white shadow-sm pointer-events-none">
                                    {basket.items.length}
                                </span>
                            )}
                        </div>
                    </div>}
                    <div>
                        <h1 className="text-black text-lg font-poppins">{
                            (typeof user?.fullName === 'string' ? user.fullName : null) ||
                            (typeof user?.userName === 'string' ? user.userName : null) ||
                            "Alex Sterling"
                        }</h1>
                        <p className="text-[#A9A9A9] font-poppins text-xs">{getRoleName(user?.role) || "Premium Partner"}</p>
                    </div>
                    <div className="w-11 h-11 rounded-full bg-[#70563F] flex items-center justify-center shrink-0">
                        <span className="text-white text-sm font-semibold font-poppins">
                            {getInitials(
                                (typeof user?.fullName === "string" ? user.fullName : null) ||
                                (typeof user?.userName === "string" ? user.userName : null) ||
                                "Alex Sterling"
                            )}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Navbar