import React from 'react';
import { Mail, Phone, MessageSquare, Clock } from 'lucide-react';

const SupportPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-[#F8F9FC] font-poppins py-12 px-6">
            <div className="max-w-5xl mx-auto space-y-10">
                {/* Header Section */}
                <div className="text-center space-y-6">
                    <h1 className="text-5xl font-black text-black tracking-tight leading-tight">
                        How can we <span className="text-[#B88F5F]">help you?</span>
                    </h1>
                    <p className="text-gray-500 max-w-2xl mx-auto text-lg">
                        Our dedicated support team is here to assist you with any questions or concerns you may have about our handcrafted excellence.
                    </p>
                </div>

                {/* Contact Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
                    <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                        <div className="w-14 h-14 bg-[#B88F5F]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#B88F5F] transition-colors">
                            <Mail className="w-7 h-7 text-[#B88F5F] group-hover:text-white transition-colors" />
                        </div>
                        <h3 className="text-xl font-bold text-black mb-2">Email Us</h3>
                        <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                            Send us an email and we'll get back to you within 24 hours.
                        </p>
                        <a href="mailto:support@reyujewels.com" className="text-[#B88F5F] font-bold hover:underline">
                            info@reyujewels.com
                        </a>
                    </div>

                    <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                        <div className="w-14 h-14 bg-[#B88F5F]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#B88F5F] transition-colors">
                            <Phone className="w-7 h-7 text-[#B88F5F] group-hover:text-white transition-colors" />
                        </div>
                        <h3 className="text-xl font-bold text-black mb-2">Call Us</h3>
                        <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                            Available Mon - Fri, 9am - 6pm for immediate assistance.
                        </p>
                        <a href="tel:+911234567890" className="text-[#B88F5F] font-bold hover:underline">
                            +91 98980 76868
                        </a>
                    </div>

                    <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                        <div className="w-14 h-14 bg-[#B88F5F]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#B88F5F] transition-colors">
                            <Clock className="w-7 h-7 text-[#B88F5F] group-hover:text-white transition-colors" />
                        </div>
                        <h3 className="text-xl font-bold text-black mb-2">Working Hours</h3>
                        <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                            Our team is available to help during these times:
                        </p>
                        <div className="flex items-center gap-2 text-black font-bold text-sm">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                            Mon - Sat: 9:00 AM - 8:00 PM
                        </div>
                    </div>
                </div>

                {/* FAQ / Simple Contact Form Section */}
                <div className="bg-white p-10 rounded-2x border border-gray-100 shadow-sm mt-10">
                    <div className="flex flex-col lg:flex-row gap-12">
                        <div className="lg:w-1/2 space-y-6">
                            <h2 className="text-3xl font-black text-black">Request a Callback</h2>
                            <p className="text-gray-500 leading-relaxed">
                                Fill out the form below and one of our jewel experts will get in touch with you shortly to discuss your requirements.
                            </p>
                            <div className="space-y-4 pt-4">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-slate-50 rounded-lg">
                                        <MessageSquare className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-black font-bold">Personalized Consultation</p>
                                        <p className="text-gray-500 text-sm">Get expert advice on stones and designs.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:w-1/2">
                            <form className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input 
                                        type="text" 
                                        placeholder="Full Name" 
                                        className="w-full px-5 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#B88F5F] focus:ring-1 focus:ring-[#B88F5F] transition-all"
                                    />
                                    <input 
                                        type="email" 
                                        placeholder="Email Address" 
                                        className="w-full px-5 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#B88F5F] focus:ring-1 focus:ring-[#B88F5F] transition-all"
                                    />
                                </div>
                                <input 
                                    type="text" 
                                    placeholder="Subject" 
                                    className="w-full px-5 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#B88F5F] focus:ring-1 focus:ring-[#B88F5F] transition-all"
                                />
                                <textarea 
                                    placeholder="How can we help?" 
                                    rows={4}
                                    className="w-full px-5 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#B88F5F] focus:ring-1 focus:ring-[#B88F5F] transition-all resize-none"
                                ></textarea>
                                <button className="w-full py-4 bg-[#B88F5F] text-white font-black rounded-xl hover:bg-[#a67e52] transition-colors shadow-lg shadow-[#B88F5F]/20 cursor-pointer">
                                    Send Message
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupportPage;
