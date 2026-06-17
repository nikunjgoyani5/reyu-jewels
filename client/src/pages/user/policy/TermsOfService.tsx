import React from 'react';
import { FileText } from 'lucide-react';

const TermsOfService: React.FC = () => {
    return (
        <div className="min-h-screen bg-[#F8F9FC] font-poppins py-12 px-6">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-[#B88F5F] px-8 py-10 text-white">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <FileText className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-3xl font-black tracking-tight">Terms of Service</h1>
                    </div>
                    <p className="text-white/80 font-medium tracking-wide uppercase text-xs">
                        Last Updated: April 2026
                    </p>
                </div>
                
                <div className="p-8 md:p-12 space-y-8 text-gray-600 leading-relaxed">
                    <section>
                        <h2 className="text-xl font-bold text-black mb-4">1. Acceptance of Terms</h2>
                        <p>
                            By access or using the website of REYU JEWELS, you agree to comply with and be bound by these terms of service. If you do not agree with any of these terms, please do not use our website.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-black mb-4">2. Use of the Site</h2>
                        <p>
                            You agree to use our website only for lawful purposes and in a manner that does not infringe the rights of any other person, or restrict or inhibit anyone else's use and enjoyment of the website.
                        </p>
                        <ul className="list-disc ml-6 mt-4 space-y-2">
                            <li>You must be at least 18 years old to use this site.</li>
                            <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
                            <li>You agree not to disrupt or interfere with the security or accessibility of our website.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-black mb-4">3. Intellectual Property Rights</h2>
                        <p>
                            All information and materials on our website, including text, logos, icons, images, and software, are the property of REYU JEWELS and are protected by international copyright and trademark laws.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-black mb-4">4. Limitation of Liability</h2>
                        <p>
                            Under no circumstances shall REYU JEWELS be liable for any direct, indirect, incidental, special, or consequential damages resulting from the use or inability to use the website, including, but not limited to, reliance by a user on any information obtained from REYU JEWELS.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-black mb-4">5. Governing Law</h2>
                        <p>
                            These terms shall be governed by and construed in accordance with the laws of India, and any disputes relating to these terms shall be subject to the exclusive jurisdiction of the courts of India.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
