/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    fontFamily: {
      sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      display: ['"Fraunces"', "Georgia", "serif"],
      inter: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      "edu-sa": ["Edu SA Beginner", "cursive"],
      mono: ['"JetBrains Mono"', "monospace"],
    },
    colors: {
      white: "#fff",
      black: "#000",
      transparent: "#ffffff00",
      canvas: {
        DEFAULT: "#FAF6EF",
        alt: "#F3EBDD",
        deep: "#EFE4D2",
      },
      surface: {
        DEFAULT: "#FFFFFF",
        warm: "#FFF8F1",
        sunken: "#FBF4EA",
      },
      ink: {
        DEFAULT: "#23201C",
        soft: "#57504A",
        muted: "#8C8073",
        faint: "#B7AD9F",
      },
      line: {
        DEFAULT: "#ECE2D3",
        strong: "#DDCFB9",
      },
      brand: {
        50: "#FFF1ED",
        100: "#FFE1D7",
        200: "#FFC6B6",
        300: "#FFA48F",
        400: "#FF8270",
        500: "#FB6A56",
        600: "#E8563F",
        700: "#C8432F",
      },
      grape: {
        100: "#EFEBFC",
        200: "#DAD3F7",
        300: "#BBB0F0",
        400: "#9785E8",
        500: "#6F5BE0",
        600: "#5946C9",
      },
      mint: {
        100: "#DCF6EE",
        400: "#5FD0B0",
        500: "#2FB89A",
        600: "#1F9B82",
      },
      amber: {
        100: "#FCEFCF",
        400: "#F6BF57",
        500: "#E9A93B",
      },
      // legacy aliases kept for components not yet migrated
      richblack: {
        5: "#F1F2FF",
        25: "#DBDDEA",
        50: "#C5C7D4",
        100: "#AFB2BF",
        200: "#999DAA",
        300: "#838894",
        400: "#6E727F",
        500: "#585D69",
        600: "#424854",
        700: "#2C333F",
        800: "#161D29",
        900: "#000814",
      },
      richblue: {
        100: "#7A98A6",
        200: "#537988",
        500: "#063544",
      },
      blue: {
        100: "#47A5C5",
        200: "#118AB2",
      },
      caribbeangreen: {
        100: "#06D6A0",
        200: "#05BF8E",
      },
      pink: {
        200: "#EF476F",
      },
      yellow: {
        25: "#FFE83D",
        50: "#FFD60A",
      },
      "pure-greys": {
        25: "#E2E2E2",
        50: "#CCCCCC",
        200: "#9E9E9E",
        700: "#2D2D2D",
      },
    },
    extend: {
      maxWidth: {
        maxContent: "1200px",
        maxContentTab: "650px",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(35,32,28,0.04), 0 8px 24px rgba(35,32,28,0.06)",
        card: "0 2px 6px rgba(35,32,28,0.05), 0 14px 36px rgba(35,32,28,0.08)",
        lift: "0 10px 20px rgba(35,32,28,0.08), 0 24px 48px rgba(35,32,28,0.10)",
        brand: "0 12px 30px rgba(251,106,86,0.28)",
        grape: "0 12px 30px rgba(111,91,224,0.22)",
        ring: "0 0 0 4px rgba(251,106,86,0.14)",
      },
      keyframes: {
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        revealUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        blob: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "33%": { transform: "translate(20px,-18px) scale(1.05)" },
          "66%": { transform: "translate(-16px,12px) scale(0.97)" },
        },
      },
      animation: {
        floaty: "floaty 7s ease-in-out infinite",
        "reveal-up": "revealUp 0.7s ease forwards",
        blob: "blob 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
