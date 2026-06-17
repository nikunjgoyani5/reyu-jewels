import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
    return (
        <footer className="w-full bg-white border-t border-gray-100 py-10 mt-auto">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <p className="text-[11px] text-gray-400 uppercase tracking-[0.3em] font-bold">
                    © {new Date().getFullYear()} REYU JEWELS <span className="mx-2">·</span> Handcrafted Excellence
                </p>
                <div className="flex items-center gap-8">
                    <Link 
                        to="/user/privacy" 
                        className="text-[11px] text-gray-400 hover:text-[#B88F5F] transition-colors font-bold uppercase tracking-widest cursor-pointer"
                    >
                        Privacy
                    </Link>
                    <Link 
                        to="/user/terms" 
                        className="text-[11px] text-gray-400 hover:text-[#B88F5F] transition-colors font-bold uppercase tracking-widest cursor-pointer"
                    >
                        Terms
                    </Link>
                    <Link 
                        to="/user/support" 
                        className="text-[11px] text-gray-400 hover:text-[#B88F5F] transition-colors font-bold uppercase tracking-widest cursor-pointer"
                    >
                        Support
                    </Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
