import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      // Mobile-constrained breakpoints - limit maximum viewport width
      screens: {
        'xs': '375px',  // Small mobile phones
        'sm': '640px',  // Default
        'md': '768px',  // Default - maximum effective width
        'lg': '768px',  // Constrained to mobile width
        'xl': '768px',  // Constrained to mobile width  
        '2xl': '768px', // Constrained to mobile width
      },
      // Mobile-first maximum widths
      maxWidth: {
        'none': 'none',
        'xs': '375px',
        'sm': '640px',
        'md': '768px',
        'lg': '768px',  // Force mobile constraint
        'xl': '768px',  // Force mobile constraint
        '2xl': '768px', // Force mobile constraint
        '3xl': '768px', // Force mobile constraint
        '4xl': '768px', // Force mobile constraint
        '5xl': '768px', // Force mobile constraint
        '6xl': '768px', // Force mobile constraint
        '7xl': '768px', // Force mobile constraint
        'full': '100%',
        'screen': '100vw',
      },
      // Touch-friendly spacing
      spacing: {
        'touch': '48px', // Minimum touch target size
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // Sage green palette - user specified
        'light-sage': {
          DEFAULT: "var(--light-sage)",
          light: "var(--light-sage-light)",
          lighter: "var(--light-sage-lighter)",
          lightest: "var(--light-sage-lightest)",
          dark: "var(--light-sage-dark)",
          darker: "var(--light-sage-darker)",
        },
        'medium-sage': {
          DEFAULT: "var(--medium-sage)",
          light: "var(--medium-sage-light)",
          lighter: "var(--medium-sage-lighter)",
          lightest: "var(--medium-sage-lightest)",
          dark: "var(--medium-sage-dark)",
          darker: "var(--medium-sage-darker)",
        },
        'deep-sage': {
          DEFAULT: "var(--deep-sage)",
          light: "var(--deep-sage-light)",
          lighter: "var(--deep-sage-lighter)",
          lightest: "var(--deep-sage-lightest)",
          dark: "var(--deep-sage-dark)",
          darker: "var(--deep-sage-darker)",
        },
        'forest-green': {
          DEFAULT: "var(--forest-green)",
          light: "var(--forest-green-light)",
          lighter: "var(--forest-green-lighter)",
          lightest: "var(--forest-green-lightest)",
          dark: "var(--forest-green-dark)",
          darker: "var(--forest-green-darker)",
        },
        'dark-pine': {
          DEFAULT: "var(--dark-pine)",
          light: "var(--dark-pine-light)",
          lighter: "var(--dark-pine-lighter)",
          lightest: "var(--dark-pine-lightest)",
          dark: "var(--dark-pine-dark)",
          darker: "var(--dark-pine-darker)",
        },
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
