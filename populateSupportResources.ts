import { storage } from "./storage";
import { InsertSupportResource } from "@shared/schema";

interface SupportResourceTemplate {
  name: string;
  type: string; // bereavement_counselor, funeral_director, legal_aid, etc.
  category: string; // emotional, legal, financial, practical, spiritual
  description: string;
  contactPhone?: string;
  contactEmail?: string;
  website?: string;
  address?: string;
  availability?: string;
  specializations: string[];
  languages: string[];
  cost: string; // "free", "sliding_scale", "fee_for_service"
  isVerified: boolean;
}

// Universal support resources available in all English-speaking countries
const universalSupportResources: SupportResourceTemplate[] = [
  {
    name: "Crisis Text Line",
    type: "helpline",
    category: "emotional",
    description: "24/7 crisis support via text message for people in crisis",
    contactPhone: "Text HOME to 741741",
    website: "https://www.crisistextline.org",
    availability: "24/7",
    specializations: ["crisis intervention", "suicide prevention", "grief support"],
    languages: ["English", "Spanish"],
    cost: "free",
    isVerified: true
  },
  {
    name: "National Grief Support Directory", 
    type: "organization",
    category: "emotional",
    description: "Online directory of grief support groups and counselors",
    website: "https://www.griefshare.org",
    availability: "Online directory",
    specializations: ["grief counseling", "support groups", "bereavement"],
    languages: ["English"],
    cost: "free",
    isVerified: true
  },
  {
    name: "Local Hospice Care Services",
    type: "hospice_care", 
    category: "emotional",
    description: "End-of-life care and bereavement support services",
    availability: "Varies by location",
    specializations: ["end-of-life care", "family support", "grief counseling"],
    languages: ["English"],
    cost: "varies",
    isVerified: false
  }
];

// Country-specific support resources
const countrySpecificResources: Record<string, SupportResourceTemplate[]> = {
  // United States
  "us": [
    {
      name: "National Suicide Prevention Lifeline",
      type: "helpline",
      category: "emotional", 
      description: "24/7 suicide prevention and crisis support hotline",
      contactPhone: "988",
      website: "https://suicidepreventionlifeline.org",
      availability: "24/7",
      specializations: ["suicide prevention", "crisis intervention", "mental health"],
      languages: ["English", "Spanish"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Social Security Administration",
      type: "government",
      category: "practical",
      description: "Federal agency handling death benefits and survivor benefits",
      contactPhone: "1-800-772-1213",
      website: "https://www.ssa.gov",
      availability: "Mon-Fri 8am-7pm",
      specializations: ["death benefits", "survivor benefits", "social security"],
      languages: ["English", "Spanish"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Legal Aid Societies",
      type: "legal_aid",
      category: "legal",
      description: "Low-cost legal assistance for estate and probate matters",
      website: "https://www.lsc.gov/find-legal-aid",
      availability: "Varies by location",
      specializations: ["probate law", "estate planning", "legal aid"],
      languages: ["English", "Spanish"],
      cost: "sliding_scale",
      isVerified: true
    },
    {
      name: "National Funeral Directors Association",
      type: "professional",
      category: "practical",
      description: "Professional association providing funeral director resources",
      contactPhone: "1-800-228-6332",
      website: "https://www.nfda.org",
      availability: "Business hours",
      specializations: ["funeral planning", "professional standards"],
      languages: ["English"],
      cost: "free",
      isVerified: true
    }
  ],

  // United Kingdom
  "uk": [
    {
      name: "Samaritans",
      type: "helpline",
      category: "emotional",
      description: "24/7 emotional support for people in distress",
      contactPhone: "116 123",
      website: "https://www.samaritans.org",
      availability: "24/7",
      specializations: ["emotional support", "suicide prevention", "crisis support"],
      languages: ["English", "Welsh", "Gaelic"],
      cost: "free",
      isVerified: true
    },
    {
      name: "HM Courts & Tribunals Service",
      type: "government_office",
      category: "legal",
      description: "Official probate and court services",
      contactPhone: "0300 123 1024",
      website: "https://www.gov.uk/wills-probate-inheritance",
      availability: "Mon-Fri 8am-6pm",
      specializations: ["probate", "wills", "inheritance"],
      languages: ["English", "Welsh"],
      cost: "fee_for_service",
      isVerified: true
    },
    {
      name: "Citizens Advice",
      type: "organization",
      category: "practical",
      description: "Free advice on legal, financial, and practical matters",
      contactPhone: "03444 111 444",
      website: "https://www.citizensadvice.org.uk",
      availability: "Varies by location",
      specializations: ["legal advice", "financial guidance", "benefits"],
      languages: ["English", "Welsh"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Cruse Bereavement Care",
      type: "bereavement_counselor",
      category: "emotional",
      description: "Leading bereavement charity providing support and counseling",
      contactPhone: "0808 808 1677",
      website: "https://www.cruse.org.uk",
      availability: "Mon-Fri 9:30am-5pm",
      specializations: ["bereavement counseling", "grief support", "widowhood"],
      languages: ["English"],
      cost: "free",
      isVerified: true
    }
  ],

  // Canada
  "ca": [
    {
      name: "Canada Suicide Prevention Service",
      type: "helpline",
      category: "emotional",
      description: "24/7 bilingual suicide prevention support",
      contactPhone: "1-833-456-4566",
      website: "https://www.crisisservicescanada.ca",
      availability: "24/7",
      specializations: ["suicide prevention", "crisis support", "mental health"],
      languages: ["English", "French"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Service Canada",
      type: "government",
      category: "practical",
      description: "Federal services including CPP death benefits",
      contactPhone: "1-800-277-9914",
      website: "https://www.canada.ca/en/services/benefits/publicpensions/cpp/cpp-death-benefit",
      availability: "Mon-Fri 8:30am-4:30pm",
      specializations: ["death benefits", "CPP", "government services"],
      languages: ["English", "French"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Legal Aid Offices",
      type: "legal_aid",
      category: "legal",
      description: "Provincial legal aid for estate and family matters",
      website: "https://www.legalaid.bc.ca", // varies by province
      availability: "Varies by province",
      specializations: ["estate law", "family law", "legal aid"],
      languages: ["English", "French"],
      cost: "sliding_scale",
      isVerified: true
    }
  ],

  // Australia
  "au": [
    {
      name: "Lifeline Australia",
      type: "helpline",
      category: "emotional",
      description: "24/7 crisis support and suicide prevention",
      contactPhone: "13 11 14",
      website: "https://www.lifeline.org.au",
      availability: "24/7",
      specializations: ["crisis support", "suicide prevention", "mental health"],
      languages: ["English"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Services Australia (Centrelink)",
      type: "government",
      category: "practical",
      description: "Government services including bereavement allowances",
      contactPhone: "13 23 00",
      website: "https://www.servicesaustralia.gov.au",
      availability: "Mon-Fri 8am-5pm",
      specializations: ["bereavement allowance", "government benefits"],
      languages: ["English"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Australian Taxation Office",
      type: "government",
      category: "practical",
      description: "Tax obligations and final returns for deceased estates",
      contactPhone: "13 28 61",
      website: "https://www.ato.gov.au",
      availability: "Mon-Fri 8am-6pm",
      specializations: ["tax returns", "deceased estates", "tax law"],
      languages: ["English"],
      cost: "free",
      isVerified: true
    },
    {
      name: "GriefLine Community and Family Services",
      type: "bereavement_counselor",
      category: "emotional",
      description: "Telephone and online grief support services",
      contactPhone: "1300 845 745",
      website: "https://www.griefline.org.au",
      availability: "Mon-Fri 6am-10pm, Weekends 6am-6pm",
      specializations: ["grief counseling", "bereavement support"],
      languages: ["English"],
      cost: "free",
      isVerified: true
    }
  ],

  // New Zealand
  "nz": [
    {
      name: "Lifeline Aotearoa",
      type: "helpline",
      category: "emotional",
      description: "24/7 crisis support and counseling",
      contactPhone: "0800 543 354",
      website: "https://www.lifeline.org.nz",
      availability: "24/7",
      specializations: ["crisis support", "counseling", "mental health"],
      languages: ["English", "Māori"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Work and Income",
      type: "government",
      category: "practical",
      description: "Government support including funeral grants",
      contactPhone: "0800 559 009",
      website: "https://www.workandincome.govt.nz",
      availability: "Mon-Fri 8am-5pm",
      specializations: ["funeral grants", "government assistance"],
      languages: ["English", "Māori"],
      cost: "free",
      isVerified: true
    }
  ],

  // Ireland
  "ie": [
    {
      name: "Samaritans Ireland",
      type: "helpline",
      category: "emotional",
      description: "24/7 emotional support service",
      contactPhone: "116 123",
      website: "https://www.samaritans.org/ireland",
      availability: "24/7",
      specializations: ["emotional support", "crisis intervention"],
      languages: ["English", "Irish"],
      cost: "free",
      isVerified: true
    },
    {
      name: "Citizens Information",
      type: "organization",
      category: "practical",
      description: "Free information service on public services and entitlements",
      contactPhone: "0818 07 4000",
      website: "https://www.citizensinformation.ie",
      availability: "Mon-Fri 9am-8pm",
      specializations: ["public services", "entitlements", "practical advice"],
      languages: ["English", "Irish"],
      cost: "free",
      isVerified: true
    }
  ]
};

export async function populateRegionalSupportResources(): Promise<void> {
  console.log("Starting comprehensive regional support resource population...");
  
  try {
    // Get all regions
    const regions = await storage.getAllRegions();
    console.log(`Found ${regions.length} regions to populate`);

    let totalResourcesCreated = 0;

    for (const region of regions) {
      console.log(`Processing region: ${region.displayName} (${region.id})`);
      
      // Determine country code from region ID
      const countryCode = region.id.split('-')[0]; // e.g., 'us-ca' -> 'us'
      
      // Combine universal resources with country-specific resources
      const allResources: SupportResourceTemplate[] = [
        ...universalSupportResources,
        ...(countrySpecificResources[countryCode] || [])
      ];

      // Get existing resources for this region to avoid duplicates
      const existingResources = await storage.getSupportResourcesByRegion(region.id);
      const existingNames = new Set(existingResources.map(resource => resource.name));

      let regionResourcesCreated = 0;

      for (const resource of allResources) {
        // Skip if resource already exists
        if (existingNames.has(resource.name)) {
          continue;
        }

        // Create support resource
        const resourceData: InsertSupportResource = {
          regionId: region.id,
          name: resource.name,
          type: resource.type,
          category: resource.category,
          description: resource.description,
          contactPhone: resource.contactPhone,
          contactEmail: resource.contactEmail,
          website: resource.website,
          address: resource.address,
          availability: resource.availability,
          specializations: resource.specializations,
          languages: resource.languages,
          cost: resource.cost,
          isVerified: resource.isVerified
        };

        try {
          await storage.createSupportResource(resourceData);
          regionResourcesCreated++;
          totalResourcesCreated++;
        } catch (error) {
          console.error(`Error creating resource "${resource.name}" for region ${region.id}:`, error);
        }
      }

      console.log(`Created ${regionResourcesCreated} new resources for ${region.displayName}`);
    }

    console.log(`Successfully populated ${totalResourcesCreated} new support resources across all regions`);

  } catch (error) {
    console.error("Error in populateRegionalSupportResources:", error);
    throw error;
  }
}

export async function populateSpecificRegionResources(regionId: string): Promise<{ createdCount: number }> {
  console.log(`Populating support resources for specific region: ${regionId}`);
  
  try {
    // Get the region
    const region = await storage.getRegionById(regionId);
    if (!region) {
      throw new Error(`Region ${regionId} not found`);
    }

    // Determine country code from region ID
    const countryCode = regionId.split('-')[0];
    
    // Combine universal resources with country-specific resources
    const allResources: SupportResourceTemplate[] = [
      ...universalSupportResources,
      ...(countrySpecificResources[countryCode] || [])
    ];

    // Get existing resources to avoid duplicates
    const existingResources = await storage.getSupportResourcesByRegion(regionId);
    const existingNames = new Set(existingResources.map(resource => resource.name));

    let createdCount = 0;

    for (const resource of allResources) {
      if (existingNames.has(resource.name)) {
        continue;
      }

      const resourceData: InsertSupportResource = {
        regionId: regionId,
        name: resource.name,
        type: resource.type,
        category: resource.category,
        description: resource.description,
        contactPhone: resource.contactPhone,
        contactEmail: resource.contactEmail,
        website: resource.website,
        address: resource.address,
        availability: resource.availability,
        specializations: resource.specializations,
        languages: resource.languages,
        cost: resource.cost,
        isVerified: resource.isVerified
      };

      try {
        await storage.createSupportResource(resourceData);
        createdCount++;
      } catch (error) {
        console.error(`Error creating resource "${resource.name}" for region ${regionId}:`, error);
      }
    }

    console.log(`Created ${createdCount} new resources for region ${regionId}`);
    return { createdCount };

  } catch (error) {
    console.error(`Error populating resources for region ${regionId}:`, error);
    throw error;
  }
}