export interface MediaItem {
  type: "image" | "video"
  url: string
}

export interface Diamond {
  id: string;
  name: string;
  availabilityStatus: string;
  colorType: string;
  diamondInformation: {
    stoneId: string;
    lab: string;
    certificateNumber: string | number;
    inscription: string;
    shape: string;
    carat: number;
    colorType: string;
    whiteColor?: string;
    fancyPrimaryColor?: string;
    fancyIntensity?: string;
    color?: string;
    clarity: string;
    cut: string;
    polish: string;
    symmetry: string;
    fluorIntensity: string;
    milky: string;
    growthType: string;
    location: string;
    measurement: {
      length: {
        min: number;
        max: number;
      };
      width: number;
      height?: number;
    };
    proportions: {
      depth: number;
      table: number;
      crownAngle?: number;
      crownHeight?: number;
      pavilionAngle?: number;
      pavilionHeight?: number;
      starLength?: number;
      lowerHalfLength?: number;
    };
    girdle: {
      percentage: number;
      description: string;
      condition: string;
    };
    culet: string;
  };
  pricing: {
    discount: number;
    pricePerCarat: number;
    totalPrice: number;
    estimatedValue: number;
  };
  media: {
    certificateUrl: string;
    video: string;
    images: string[] | MediaItem[];
  };
  supplierInformation: {
    _id: string;
    fullName: string;
    companyName: string;
    email: string;
    contactNo: string;
    businessType: string;
    country: string;
  };
  shareMetadata?: {
    title: string;
    description: string;
    image: string;
  };
  comments?: string;
}