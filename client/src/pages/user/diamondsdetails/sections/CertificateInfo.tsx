import { ExternalLink } from "lucide-react";

interface Props {
  certificateNumber: string | number;
  certificateUrl: string;
}

export default function CertificateInfo({ certificateNumber, certificateUrl }: Props) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <h3 className="font-poppins font-medium text-base sm:text-lg text-black">Certificate</h3>
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-poppins font-normal text-[14px] text-[#6B7E8F]">Certificate Number</span>
          <span className="font-poppins font-medium text-[14px] text-black">{certificateNumber}</span>
        </div>
        
        {certificateUrl && (
          <div className="flex items-center justify-between">
            <span className="font-poppins font-normal text-[14px] text-[#6B7E8F]">Certificate Link</span>
            <a 
              href={certificateUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[#70563F] font-medium text-[14px] hover:underline"
            >
              View Certificate <ExternalLink size={14} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
