export const normalizeDiamond = (d: any) => {
  if (!d) return d;

  // 1. Capture all existing top-level and data-level fields in a flat map
  const rawData: any = {};

  // Recursively collect all non-object fields (to flatten)
  const collectFields = (obj: any) => {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach(key => {
      const val = obj[key];
      if (typeof val !== 'object' || val === null || Array.isArray(val)) {
        rawData[key.toLowerCase()] = val;
      } else {
        collectFields(val);
      }
    });
  };

  if (typeof d === 'object') {
    collectFields(d);
  }

  // 2. Map standard fields for root-level access
  // Robust ID extraction
  const id = (typeof d === 'string' ? d : (d._id || d.id || d.id_)) ||
    rawData.id || rawData._id || rawData.stoneid || rawData.stocknum;

  const shape = rawData.shape || rawData.stoneshape || rawData.staneshaper || rawData.diamondshape || rawData.stone_shape || "-";
  const carat = rawData.carat || rawData.weight || rawData.carats || rawData.cts || 0;


  const colorType = rawData.colortype || rawData.color_type || (rawData.fancyprimarycolor ? "Fancy" : "White");
  let color = "-";

  if (colorType.toLowerCase() === 'white') {
    color = rawData.whitecolor || rawData.white_color || rawData.color || rawData.color_name || rawData.grade || rawData.color_grade || "-";
  } else if (colorType.toLowerCase() === 'fancy') {
    const intensity = rawData.fancyintensity || rawData.fancy_intensity || "";
    const primaryColor = rawData.fancyprimarycolor || rawData.fancy_primary_color || rawData.fancycolor || "";
    color = `${intensity} ${primaryColor}`.trim() || rawData.color || rawData.color_name || "-";
  } else {
    // Fallback search
    color = rawData.whitecolor || rawData.white_color || rawData.fancyprimarycolor || rawData.fancy_primary_color || rawData.color || rawData.color_name || "-";
  }

  const clarity = rawData.clarity || rawData.clarityname || rawData.clarity_grade || "-";
  const cut = rawData.cut || rawData.cutgrade || rawData.cut_grade || "-";
  const polish = rawData.polish || rawData.polish_grade || "-";
  const symmetry = rawData.symmetry || rawData.symmetry_grade || "-";
  const lab = rawData.lab || rawData.labname || rawData.lab_name || "-";
  const stoneId = rawData.stoneid || rawData.stocknum || rawData.id || id || "-";
  const certificateNumber = rawData.certificatenumber || rawData.certnumber || rawData.reportnumber || rawData.cert_number || stoneId;
  // Helper to safely parse numeric strings potentially containing $ or ,
  const parsePrice = (val: any) => {
    if (val === null || val === undefined) return 0;
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      // Remove $, ₹, commas, and whitespace
      const cleaned = val.replace(/[$,₹\s]/g, '');
      const num = Number(cleaned);
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  const totalPrice = parsePrice(rawData.totalprice || rawData.price || rawData.amount || rawData.total_price || rawData.total_amount || rawData.totalamount);
  const pricePerCt = parsePrice(rawData.priceperct || rawData.pricepercarat || rawData.rate || rawData.price_per_carat || rawData.price_per_ct);
  const discount = Number(rawData.discount || rawData.discount_percent || 0);

  // Generated Name
  const name = rawData.name || rawData.title || `${shape} ${Number(carat).toFixed(2)}ct ${color} ${clarity}`;

  // 3. Construct the nested objects for components that expect them
  const diamondInformation = {
    stoneId,
    lab,
    certificateNumber,
    inscription: rawData.inscription || rawData.laser_inscription || stoneId,
    shape,
    carat: Number(carat),
    colorType,
    whiteColor: rawData.whitecolor || rawData.white_color || (colorType.toLowerCase() === 'white' ? color : "-"),
    fancyPrimaryColor: rawData.fancyprimarycolor || rawData.fancy_primary_color || (colorType.toLowerCase() === 'fancy' ? color : "-"),
    fancyIntensity: rawData.fancyintensity || rawData.fancy_intensity || "-",
    color: color,
    clarity,
    cut,
    polish,
    symmetry,
    fluorIntensity: rawData.fluor || rawData.fluorintensity || rawData.fluorescence || rawData.fluor_intensity || "-",
    milky: rawData.milky || rawData.bgm || rawData.milky_white || "-",
    growthType: rawData.growthtype || rawData.growth_type || "-",
    location: rawData.location || rawData.city || rawData.item_location || "-",
    measurement: {
      length: {
        min: Number(rawData.min || rawData.length || rawData.measlength || 0),
        max: Number(rawData.max || rawData.length || rawData.measlength || 0),
      },
      width: Number(rawData.width || rawData.measwidth || 0),
      height: Number(rawData.height || rawData.measheight || 0),
    },
    proportions: {
      depth: Number(rawData.depth || rawData.depth_percent || 0),
      table: Number(rawData.table || rawData.table_percent || 0),
    },
    girdle: {
      percentage: Number(rawData.girdlepercentage || 0),
      description: (typeof d.diamondInformation?.girdle === 'object' ? d.diamondInformation.girdle.description : (rawData.girdle || rawData.girdle_description || "-")),
    },
    culet: rawData.culet || rawData.culet_description || "-",
  };

  const pricing = {
    discount,
    pricePerCarat: pricePerCt,
    totalPrice,
    estimatedValue: Number(rawData.estimatedvalue || rawData.estimated_value || totalPrice),
  };

  const supplierInformation = {
    _id: rawData._id || id,
    fullName: rawData.fullname || rawData.suppliername || rawData.companyname || rawData.supplier || "-",
    companyName: rawData.companyname || rawData.fullname || rawData.suppliername || rawData.supplier || "-",
    email: rawData.email || rawData.supplieremail || "-",
    contactNo: rawData.contactno || rawData.phoneno || rawData.suppliermobile || "-",
    businessType: rawData.businesstype || "-",
    country: rawData.country || rawData.suppliercountry || rawData.location || "-",
  };

  // Standardize Media Refs
  const imageUrl = rawData.imageurl || rawData.image_url || rawData.image || rawData.pic1 || rawData.main_image ||
    (Array.isArray(rawData.images) ? rawData.images[0] : "") || "";
  const videoUrl = rawData.videourl || rawData.video_url || rawData.video || rawData.video_link || "";

  // Exhaustive Certificate Discovery
  let certificateUrl = rawData.certificateurl ||
    rawData.certificate_url ||
    rawData.certurl ||
    rawData.cert_url ||
    rawData.cert ||
    rawData.cert_file ||
    rawData.certificate_file ||
    rawData.reporturl ||
    rawData.report_url || "";

  // If still no certificate, check media array if it exists as raw or nested
  if (!certificateUrl && d.media && Array.isArray(d.media)) {
    const certItem = d.media.find((m: any) => m.type === 'certificate' || m.label?.toLowerCase().includes('cert'));
    if (certItem) certificateUrl = certItem.url;
  }

  // Ultra-aggressive scan for anything looking like a certificate link
  if (!certificateUrl) {
    for (const key in rawData) {
      const val = rawData[key];
      if (typeof val === 'string' && (key.includes('cert') || key.includes('report')) && val.startsWith('http')) {
        certificateUrl = val;
        break;
      }
    }
  }

  const mediaObject = {
    certificateUrl,
    video: videoUrl,
    images: imageUrl ? [imageUrl] : [],
  };

  // 4. Construct final object with BOTH flat and nested fields
  const finalData: any = {
    ...rawData, // All flattened fields at root
    id,
    name,
    shape,
    carat: Number(carat),
    color,
    colorType,
    clarity,
    cut,
    polish,
    symmetry,
    lab,
    stoneId,
    certificateNumber,
    price: totalPrice,
    totalPrice,
    pricePerCt,
    discount,
    supplier: supplierInformation.companyName,
    availabilityStatus: rawData.availabilitystatus || rawData.status || "Available",
    diamondInformation,
    pricing,
    supplierInformation,
    media: mediaObject,

    // Standardize media flat refs
    imageUrl,
    images: imageUrl ? [imageUrl] : [],
    videoUrl,
    certUrl: certificateUrl,
  };

  // Construct media array
  const mediaArray = [];
  if (imageUrl) mediaArray.push({ type: 'image', url: imageUrl });
  if (videoUrl) mediaArray.push({ type: 'video', url: videoUrl });
  if (certificateUrl) mediaArray.push({ type: 'certificate', url: certificateUrl });

  finalData.mediaArray = mediaArray;

  return finalData;
};
