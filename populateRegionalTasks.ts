import { storage } from "./storage";
import { DefaultTask } from "@shared/schema";

interface InsertDefaultTask {
  regionId?: string;
  categoryId: string;
  title: string;
  description?: string;
  priority?: "high" | "medium" | "low";
  estimatedDays?: number;
  isRegionSpecific?: boolean;
}

interface TaskTemplate {
  title: string;
  description: string;
  category: string;
  priority: "high" | "medium" | "low";
  estimatedDays?: number;
  isLegallyRequired: boolean;
}

// Universal legally required tasks across all English-speaking jurisdictions
const universalLegalTasks: TaskTemplate[] = [
  {
    title: "Obtain Official Death Certificate",
    description: "Request multiple certified copies of the death certificate from the vital records office. You'll need these for various legal and financial processes.",
    category: "legal",
    priority: "high",
    estimatedDays: 3,
    isLegallyRequired: true
  },
  {
    title: "Notify Social Security Office",
    description: "Contact the relevant government pension office to report the death and understand benefit implications for survivors.",
    category: "legal", 
    priority: "high",
    estimatedDays: 7,
    isLegallyRequired: true
  },
  {
    title: "Contact Life Insurance Companies",
    description: "Notify all life insurance providers and begin the claims process. Gather policy documents and required forms.",
    category: "legal",
    priority: "high",
    estimatedDays: 14,
    isLegallyRequired: true
  },
  {
    title: "Notify Banks and Financial Institutions",
    description: "Contact all banks, credit unions, and financial institutions where the deceased held accounts.",
    category: "estate",
    priority: "high",
    estimatedDays: 7,
    isLegallyRequired: true
  },
  {
    title: "Locate Will and Estate Documents",
    description: "Find and secure the original will, trust documents, and other estate planning materials.",
    category: "estate",
    priority: "high",
    estimatedDays: 5,
    isLegallyRequired: true
  },
  {
    title: "Apply for Survivors' Benefits",
    description: "Contact government agencies about potential survivor benefits for spouses, children, or dependents.",
    category: "legal",
    priority: "medium",
    estimatedDays: 30,
    isLegallyRequired: true
  }
];

// Region-specific legal requirements
const regionSpecificTasks: Record<string, TaskTemplate[]> = {
  // United States specific tasks
  "us": [
    {
      title: "File Final Tax Return (IRS Form 1041)",
      description: "Prepare and file the deceased's final income tax return and any necessary estate tax returns with the IRS.",
      category: "legal",
      priority: "high",
      estimatedDays: 90,
      isLegallyRequired: true
    },
    {
      title: "Apply for Social Security Death Benefit",
      description: "Contact Social Security Administration to apply for the one-time death benefit if eligible.",
      category: "legal",
      priority: "medium",
      estimatedDays: 30,
      isLegallyRequired: true
    },
    {
      title: "Transfer Vehicle Registration and Title",
      description: "Update vehicle ownership with the Department of Motor Vehicles according to state requirements.",
      category: "legal",
      priority: "medium",
      estimatedDays: 30,
      isLegallyRequired: true
    },
    {
      title: "Update Voter Registration Records",
      description: "Notify election officials to remove the deceased from voter registration rolls.",
      category: "legal",
      priority: "low",
      estimatedDays: 60,
      isLegallyRequired: true
    }
  ],

  // United Kingdom specific tasks
  "uk": [
    {
      title: "Register Death with Register Office",
      description: "Officially register the death with the local Register Office within 5 days (8 days in Scotland).",
      category: "legal",
      priority: "high",
      estimatedDays: 5,
      isLegallyRequired: true
    },
    {
      title: "Apply for Probate (Grant of Representation)",
      description: "Apply for probate through HM Courts & Tribunals Service if the estate value exceeds £5,000.",
      category: "legal",
      priority: "high",
      estimatedDays: 60,
      isLegallyRequired: true
    },
    {
      title: "Notify HM Revenue & Customs (HMRC)",
      description: "Contact HMRC about inheritance tax requirements and final tax obligations.",
      category: "legal",
      priority: "high",
      estimatedDays: 14,
      isLegallyRequired: true
    },
    {
      title: "Cancel UK Passport",
      description: "Return the deceased's passport to HM Passport Office for cancellation.",
      category: "legal",
      priority: "medium",
      estimatedDays: 30,
      isLegallyRequired: true
    },
    {
      title: "Notify Department for Work and Pensions",
      description: "Contact DWP to cancel state pension and benefits, and inquire about survivor benefits.",
      category: "legal",
      priority: "high",
      estimatedDays: 14,
      isLegallyRequired: true
    }
  ],

  // Canada specific tasks
  "ca": [
    {
      title: "Apply for Canada Pension Plan Death Benefit",
      description: "Contact Service Canada to apply for CPP death benefit and survivor benefits if applicable.",
      category: "legal",
      priority: "high",
      estimatedDays: 30,
      isLegallyRequired: true
    },
    {
      title: "File Final Income Tax Return (T1)",
      description: "Prepare and file the deceased's final income tax return with Canada Revenue Agency.",
      category: "legal",
      priority: "high",
      estimatedDays: 90,
      isLegallyRequired: true
    },
    {
      title: "Apply for Probate in Provincial Court",
      description: "Apply for probate (or letters of administration) through the appropriate provincial court.",
      category: "legal",
      priority: "high",
      estimatedDays: 60,
      isLegallyRequired: true
    },
    {
      title: "Cancel Social Insurance Number",
      description: "Notify Service Canada to cancel the deceased's Social Insurance Number.",
      category: "legal",
      priority: "medium",
      estimatedDays: 30,
      isLegallyRequired: true
    }
  ],

  // Australia specific tasks
  "au": [
    {
      title: "Apply for Australian Government Bereavement Allowance",
      description: "Contact Services Australia (Centrelink) for bereavement assistance and survivor payments.",
      category: "legal",
      priority: "high",
      estimatedDays: 14,
      isLegallyRequired: true
    },
    {
      title: "Lodge Final Income Tax Return",
      description: "Prepare and lodge the deceased's final tax return with the Australian Taxation Office (ATO).",
      category: "legal",
      priority: "high",
      estimatedDays: 90,
      isLegallyRequired: true
    },
    {
      title: "Apply for Grant of Probate",
      description: "Apply for probate through the Supreme Court of the relevant state or territory.",
      category: "legal",
      priority: "high",
      estimatedDays: 60,
      isLegallyRequired: true
    },
    {
      title: "Cancel Australian Passport",
      description: "Return the deceased's passport to the Australian Passport Office for cancellation.",
      category: "legal",
      priority: "medium",
      estimatedDays: 30,
      isLegallyRequired: true
    }
  ],

  // New Zealand specific tasks
  "nz": [
    {
      title: "Apply for Funeral Grant",
      description: "Contact Work and Income to apply for funeral assistance if eligible.",
      category: "legal",
      priority: "medium",
      estimatedDays: 14,
      isLegallyRequired: true
    },
    {
      title: "File Final Income Tax Return (IR3)",
      description: "Complete final tax return with Inland Revenue Department (IRD).",
      category: "legal",
      priority: "high",
      estimatedDays: 90,
      isLegallyRequired: true
    },
    {
      title: "Apply for Grant of Probate",
      description: "Apply for probate through the High Court of New Zealand if estate value exceeds $15,000.",
      category: "legal",
      priority: "high",
      estimatedDays: 45,
      isLegallyRequired: true
    }
  ],

  // Ireland specific tasks
  "ie": [
    {
      title: "Apply for Grant of Probate",
      description: "Apply for probate through the Probate Office if the estate value exceeds €25,000.",
      category: "legal",
      priority: "high",
      estimatedDays: 60,
      isLegallyRequired: true
    },
    {
      title: "File Final Income Tax Return",
      description: "Complete final tax return with Revenue Commissioners within required timeframe.",
      category: "legal",
      priority: "high",
      estimatedDays: 90,
      isLegallyRequired: true
    },
    {
      title: "Contact Department of Social Protection",
      description: "Notify about death and apply for any survivor benefits or bereavement assistance.",
      category: "legal",
      priority: "high",
      estimatedDays: 21,
      isLegallyRequired: true
    }
  ]
};

// Generic helpful tasks (not legally required but important)
const genericHelpfulTasks: TaskTemplate[] = [
  {
    title: "Create Memorial Service Plans",
    description: "Plan and organize a memorial service, celebration of life, or other commemorative gathering.",
    category: "funeral",
    priority: "medium",
    estimatedDays: 14,
    isLegallyRequired: false
  },
  {
    title: "Organize Important Documents",
    description: "Gather and organize all important documents including insurance policies, financial statements, and legal papers.",
    category: "estate",
    priority: "medium",
    estimatedDays: 30,
    isLegallyRequired: false
  },
  {
    title: "Notify Subscription Services",
    description: "Cancel or transfer subscriptions, memberships, and recurring services.",
    category: "universal",
    priority: "low",
    estimatedDays: 60,
    isLegallyRequired: false
  },
  {
    title: "Update Medical Records",
    description: "Retrieve final medical records and notify healthcare providers.",
    category: "universal",
    priority: "medium",
    estimatedDays: 30,
    isLegallyRequired: false
  },
  {
    title: "Secure and Inventory Personal Belongings",
    description: "Secure the home and create an inventory of personal belongings and valuables.",
    category: "estate",
    priority: "medium",
    estimatedDays: 14,
    isLegallyRequired: false
  },
  {
    title: "Plan Long-term Financial Management",
    description: "Review and plan long-term financial management for survivors, including budgeting and investment decisions.",
    category: "estate",
    priority: "low",
    estimatedDays: 90,
    isLegallyRequired: false
  }
];

export async function populateRegionalTasks(): Promise<void> {
  console.log("Starting comprehensive regional task population...");
  
  try {
    // Get all regions
    const regions = await storage.getAllRegions();
    console.log(`Found ${regions.length} regions to populate`);

    // Get all categories to map category names to IDs
    const categories = await storage.getAllCategories();
    console.log("Available categories:", categories.map(c => c.name));
    
    // Create a flexible category mapping
    const categoryMap = new Map();
    for (const cat of categories) {
      const name = cat.name.toLowerCase();
      categoryMap.set(name, cat.id);
      
      // Add alternative mappings
      if (name.includes('legal')) categoryMap.set('legal', cat.id);
      if (name.includes('funeral')) categoryMap.set('funeral', cat.id);
      if (name.includes('estate')) categoryMap.set('estate', cat.id);
      if (name.includes('support') || name.includes('universal')) categoryMap.set('universal', cat.id);
    }
    
    console.log("Category mappings:", Array.from(categoryMap.entries()));

    let totalTasksCreated = 0;

    for (const region of regions) {
      console.log(`Processing region: ${region.displayName} (${region.id})`);
      
      // Determine country code from region ID
      const countryCode = region.id.split('-')[0]; // e.g., 'us-ca' -> 'us'
      
      // Combine universal tasks with region-specific tasks
      const allTasks: TaskTemplate[] = [
        ...universalLegalTasks,
        ...(regionSpecificTasks[countryCode] || []),
        ...genericHelpfulTasks
      ];

      // Get existing tasks for this region to avoid duplicates
      const existingTasks = await storage.getDefaultTasksByRegion(region.id);
      const existingTitles = new Set(existingTasks.map(task => task.title));

      let regionTasksCreated = 0;

      for (const task of allTasks) {
        // Skip if task already exists
        if (existingTitles.has(task.title)) {
          continue;
        }

        // Get category ID
        const categoryId = categoryMap.get(task.category);
        if (!categoryId) {
          console.warn(`Category '${task.category}' not found, skipping task: ${task.title}`);
          continue;
        }

        // Create default task
        const defaultTaskData: InsertDefaultTask = {
          regionId: region.id,
          categoryId: categoryId,
          title: task.title,
          description: task.description,
          priority: task.priority,
          estimatedDays: task.estimatedDays,
          isRegionSpecific: true
        };

        try {
          await storage.createDefaultTask(defaultTaskData);
          regionTasksCreated++;
          totalTasksCreated++;
        } catch (error) {
          console.error(`Error creating task "${task.title}" for region ${region.id}:`, error);
        }
      }

      console.log(`Created ${regionTasksCreated} new tasks for ${region.displayName}`);
    }

    console.log(`Successfully populated ${totalTasksCreated} new tasks across all regions`);

  } catch (error) {
    console.error("Error in populateRegionalTasks:", error);
    throw error;
  }
}

export async function populateSpecificRegion(regionId: string): Promise<{ createdCount: number }> {
  console.log(`Populating tasks for specific region: ${regionId}`);
  
  try {
    // Get the region
    const region = await storage.getRegionById(regionId);
    if (!region) {
      throw new Error(`Region ${regionId} not found`);
    }

    // Get categories
    const categories = await storage.getAllCategories();
    console.log("Available categories:", categories.map(c => c.name));
    
    // Create a flexible category mapping
    const categoryMap = new Map();
    for (const cat of categories) {
      const name = cat.name.toLowerCase();
      categoryMap.set(name, cat.id);
      
      // Add alternative mappings
      if (name.includes('legal')) categoryMap.set('legal', cat.id);
      if (name.includes('funeral')) categoryMap.set('funeral', cat.id);
      if (name.includes('estate')) categoryMap.set('estate', cat.id);
      if (name.includes('support') || name.includes('universal')) categoryMap.set('universal', cat.id);
    }
    
    console.log("Category mappings:", Array.from(categoryMap.entries()));

    // Determine country code from region ID
    const countryCode = regionId.split('-')[0];
    
    // Combine universal tasks with region-specific tasks
    const allTasks: TaskTemplate[] = [
      ...universalLegalTasks,
      ...(regionSpecificTasks[countryCode] || []),
      ...genericHelpfulTasks
    ];

    // Get existing tasks to avoid duplicates
    const existingTasks = await storage.getDefaultTasksByRegion(regionId);
    const existingTitles = new Set(existingTasks.map(task => task.title));

    let createdCount = 0;

    for (const task of allTasks) {
      if (existingTitles.has(task.title)) {
        continue;
      }

      const categoryId = categoryMap.get(task.category);
      if (!categoryId) {
        console.warn(`Category '${task.category}' not found, skipping task: ${task.title}`);
        continue;
      }

      const defaultTaskData: InsertDefaultTask = {
        regionId: regionId,
        categoryId: categoryId,
        title: task.title,
        description: task.description,
        priority: task.priority,
        estimatedDays: task.estimatedDays,
        isRegionSpecific: true
      };

      try {
        await storage.createDefaultTask(defaultTaskData);
        createdCount++;
      } catch (error) {
        console.error(`Error creating task "${task.title}" for region ${regionId}:`, error);
      }
    }

    console.log(`Created ${createdCount} new tasks for region ${regionId}`);
    return { createdCount };

  } catch (error) {
    console.error(`Error populating region ${regionId}:`, error);
    throw error;
  }
}