// Utility functions for formatting region names
export function formatRegionName(displayName: string): string {
  if (!displayName) return "";
  
  // Remove country prefix and format cleanly
  // e.g., "United States - California" -> "California"
  // e.g., "United Kingdom - England" -> "England"
  // e.g., "Australia - New South Wales" -> "New South Wales"
  
  if (displayName.includes(" - ")) {
    const parts = displayName.split(" - ");
    return parts[parts.length - 1]; // Return the last part (region name)
  }
  
  return displayName;
}

export function formatRegionNameWithCountry(displayName: string): string {
  if (!displayName) return "";
  
  // Convert to shorter format
  // e.g., "United States - California" -> "California, US"
  // e.g., "United Kingdom - England" -> "England, UK"
  // e.g., "Australia - New South Wales" -> "NSW, Australia"
  
  if (displayName.includes(" - ")) {
    const parts = displayName.split(" - ");
    const country = parts[0];
    const region = parts[1];
    
    // Map countries to shorter abbreviations
    const countryAbbreviations: Record<string, string> = {
      "United States": "US",
      "United Kingdom": "UK",
      "Australia": "Australia",
      "Canada": "Canada",
      "New Zealand": "New Zealand",
      "Ireland": "Ireland"
    };
    
    // Map regions to shorter names where helpful
    const regionAbbreviations: Record<string, string> = {
      "New South Wales": "NSW",
      "Queensland": "QLD", 
      "Victoria": "VIC",
      "Western Australia": "WA",
      "British Columbia": "BC",
      "Northern Ireland": "Northern Ireland"
    };
    
    const shortCountry = countryAbbreviations[country] || country;
    const shortRegion = regionAbbreviations[region] || region;
    
    return `${shortRegion}, ${shortCountry}`;
  }
  
  return displayName;
}

export function getRegionDisplayName(regionId: string): string {
  const regionNames: Record<string, string> = {
    // Australia
    'au-nsw': 'Australia - New South Wales',
    'au-vic': 'Australia - Victoria', 
    'au-qld': 'Australia - Queensland',
    'au-sa': 'Australia - South Australia',
    'au-tas': 'Australia - Tasmania',
    'au-wa': 'Australia - Western Australia',
    'au-act': 'Australia - Australian Capital Territory',
    'au-nt': 'Australia - Northern Territory',
    
    // Canada
    'ca-on': 'Canada - Ontario',
    'ca-bc': 'Canada - British Columbia',
    'ca-ab': 'Canada - Alberta',
    'ca-mb': 'Canada - Manitoba',
    'ca-nb': 'Canada - New Brunswick',
    'ca-nl': 'Canada - Newfoundland and Labrador',
    'ca-ns': 'Canada - Nova Scotia',
    'ca-pe': 'Canada - Prince Edward Island',
    'ca-qc': 'Canada - Quebec',
    'ca-sk': 'Canada - Saskatchewan',
    'ca-nt': 'Canada - Northwest Territories',
    'ca-nu': 'Canada - Nunavut',
    'ca-yt': 'Canada - Yukon',
    
    // Ireland & New Zealand
    'ie': 'Ireland',
    'nz': 'New Zealand',
    
    // United Kingdom
    'uk-england': 'United Kingdom - England',
    'uk-scotland': 'United Kingdom - Scotland',
    'uk-wales': 'United Kingdom - Wales',
    'uk-northern-ireland': 'United Kingdom - Northern Ireland',
    
    // United States - All 50 states
    'us-al': 'United States - Alabama',
    'us-ak': 'United States - Alaska',
    'us-az': 'United States - Arizona',
    'us-ar': 'United States - Arkansas',
    'us-ca': 'United States - California',
    'us-co': 'United States - Colorado',
    'us-ct': 'United States - Connecticut',
    'us-de': 'United States - Delaware',
    'us-fl': 'United States - Florida',
    'us-ga': 'United States - Georgia',
    'us-hi': 'United States - Hawaii',
    'us-id': 'United States - Idaho',
    'us-il': 'United States - Illinois',
    'us-in': 'United States - Indiana',
    'us-ia': 'United States - Iowa',
    'us-ks': 'United States - Kansas',
    'us-ky': 'United States - Kentucky',
    'us-la': 'United States - Louisiana',
    'us-me': 'United States - Maine',
    'us-md': 'United States - Maryland',
    'us-ma': 'United States - Massachusetts',
    'us-mi': 'United States - Michigan',
    'us-mn': 'United States - Minnesota',
    'us-ms': 'United States - Mississippi',
    'us-mo': 'United States - Missouri',
    'us-mt': 'United States - Montana',
    'us-ne': 'United States - Nebraska',
    'us-nv': 'United States - Nevada',
    'us-nh': 'United States - New Hampshire',
    'us-nj': 'United States - New Jersey',
    'us-nm': 'United States - New Mexico',
    'us-ny': 'United States - New York',
    'us-nc': 'United States - North Carolina',
    'us-nd': 'United States - North Dakota',
    'us-oh': 'United States - Ohio',
    'us-ok': 'United States - Oklahoma',
    'us-or': 'United States - Oregon',
    'us-pa': 'United States - Pennsylvania',
    'us-ri': 'United States - Rhode Island',
    'us-sc': 'United States - South Carolina',
    'us-sd': 'United States - South Dakota',
    'us-tn': 'United States - Tennessee',
    'us-tx': 'United States - Texas',
    'us-ut': 'United States - Utah',
    'us-vt': 'United States - Vermont',
    'us-va': 'United States - Virginia',
    'us-wa': 'United States - Washington',
    'us-wv': 'United States - West Virginia',
    'us-wi': 'United States - Wisconsin',
    'us-wy': 'United States - Wyoming'
  };
  
  return regionNames[regionId] || regionId;
}

export function getRegionCurrency(regionId: string): { symbol: string, code: string } {
  const currencyMap: Record<string, { symbol: string, code: string }> = {
    // Australia - All states and territories use AUD
    'au-nsw': { symbol: 'A$', code: 'AUD' },
    'au-vic': { symbol: 'A$', code: 'AUD' },
    'au-qld': { symbol: 'A$', code: 'AUD' },
    'au-sa': { symbol: 'A$', code: 'AUD' },
    'au-tas': { symbol: 'A$', code: 'AUD' },
    'au-wa': { symbol: 'A$', code: 'AUD' },
    'au-act': { symbol: 'A$', code: 'AUD' },
    'au-nt': { symbol: 'A$', code: 'AUD' },
    
    // Canada - All provinces and territories use CAD
    'ca-on': { symbol: 'C$', code: 'CAD' },
    'ca-bc': { symbol: 'C$', code: 'CAD' },
    'ca-ab': { symbol: 'C$', code: 'CAD' },
    'ca-mb': { symbol: 'C$', code: 'CAD' },
    'ca-nb': { symbol: 'C$', code: 'CAD' },
    'ca-nl': { symbol: 'C$', code: 'CAD' },
    'ca-ns': { symbol: 'C$', code: 'CAD' },
    'ca-pe': { symbol: 'C$', code: 'CAD' },
    'ca-qc': { symbol: 'C$', code: 'CAD' },
    'ca-sk': { symbol: 'C$', code: 'CAD' },
    'ca-nt': { symbol: 'C$', code: 'CAD' },
    'ca-nu': { symbol: 'C$', code: 'CAD' },
    'ca-yt': { symbol: 'C$', code: 'CAD' },
    
    // Ireland
    'ie': { symbol: '€', code: 'EUR' },
    
    // New Zealand
    'nz': { symbol: 'NZ$', code: 'NZD' },
    
    // United Kingdom - All use GBP
    'uk-england': { symbol: '£', code: 'GBP' },
    'uk-scotland': { symbol: '£', code: 'GBP' },
    'uk-wales': { symbol: '£', code: 'GBP' },
    'uk-northern-ireland': { symbol: '£', code: 'GBP' },
    
    // United States - All 50 states use USD
    'us-al': { symbol: '$', code: 'USD' },
    'us-ak': { symbol: '$', code: 'USD' },
    'us-az': { symbol: '$', code: 'USD' },
    'us-ar': { symbol: '$', code: 'USD' },
    'us-ca': { symbol: '$', code: 'USD' },
    'us-co': { symbol: '$', code: 'USD' },
    'us-ct': { symbol: '$', code: 'USD' },
    'us-de': { symbol: '$', code: 'USD' },
    'us-fl': { symbol: '$', code: 'USD' },
    'us-ga': { symbol: '$', code: 'USD' },
    'us-hi': { symbol: '$', code: 'USD' },
    'us-id': { symbol: '$', code: 'USD' },
    'us-il': { symbol: '$', code: 'USD' },
    'us-in': { symbol: '$', code: 'USD' },
    'us-ia': { symbol: '$', code: 'USD' },
    'us-ks': { symbol: '$', code: 'USD' },
    'us-ky': { symbol: '$', code: 'USD' },
    'us-la': { symbol: '$', code: 'USD' },
    'us-me': { symbol: '$', code: 'USD' },
    'us-md': { symbol: '$', code: 'USD' },
    'us-ma': { symbol: '$', code: 'USD' },
    'us-mi': { symbol: '$', code: 'USD' },
    'us-mn': { symbol: '$', code: 'USD' },
    'us-ms': { symbol: '$', code: 'USD' },
    'us-mo': { symbol: '$', code: 'USD' },
    'us-mt': { symbol: '$', code: 'USD' },
    'us-ne': { symbol: '$', code: 'USD' },
    'us-nv': { symbol: '$', code: 'USD' },
    'us-nh': { symbol: '$', code: 'USD' },
    'us-nj': { symbol: '$', code: 'USD' },
    'us-nm': { symbol: '$', code: 'USD' },
    'us-ny': { symbol: '$', code: 'USD' },
    'us-nc': { symbol: '$', code: 'USD' },
    'us-nd': { symbol: '$', code: 'USD' },
    'us-oh': { symbol: '$', code: 'USD' },
    'us-ok': { symbol: '$', code: 'USD' },
    'us-or': { symbol: '$', code: 'USD' },
    'us-pa': { symbol: '$', code: 'USD' },
    'us-ri': { symbol: '$', code: 'USD' },
    'us-sc': { symbol: '$', code: 'USD' },
    'us-sd': { symbol: '$', code: 'USD' },
    'us-tn': { symbol: '$', code: 'USD' },
    'us-tx': { symbol: '$', code: 'USD' },
    'us-ut': { symbol: '$', code: 'USD' },
    'us-vt': { symbol: '$', code: 'USD' },
    'us-va': { symbol: '$', code: 'USD' },
    'us-wa': { symbol: '$', code: 'USD' },
    'us-wv': { symbol: '$', code: 'USD' },
    'us-wi': { symbol: '$', code: 'USD' },
    'us-wy': { symbol: '$', code: 'USD' }
  };
  
  return currencyMap[regionId] || { symbol: '$', code: 'USD' };
}