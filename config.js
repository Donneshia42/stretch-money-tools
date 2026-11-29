/**
 * Stretch the Money, Honey — site configuration
 * ------------------------------------------------
 * Drop your approved links in LINKS below. You do not need to edit any HTML.
 * If an affiliate link is still a YOUR-... placeholder, the site will automatically
 * send visitors to that company's official page instead (so nothing breaks
 * while your affiliate applications are pending).
 */
window.SITE_CONFIG = {
  brand: {
    name: "Stretch the Money, Honey",
    shortName: "Stretch the Money",
    tagline: "Free tools to untangle payments and start a side hustle on purpose.",
  },

  /* Public URL of this site once it is live (used in the sitemap hint). */
  siteUrl: "https://donneshia42.github.io/stretch-money-tools",

  links: {
    /* Affiliate links — replace these after you are approved */
    northwest: "https://YOUR-NORTHWEST-AFFILIATE-LINK",
    zenbusiness: "https://YOUR-ZENBUSINESS-AFFILIATE-LINK",
    legalzoom: "https://YOUR-LEGALZOOM-AFFILIATE-LINK",

    /* Official pages used until affiliate links are pasted in */
    northwestFallback: "https://www.northwestregisteredagent.com/llc",
    zenbusinessFallback: "https://www.zenbusiness.com/llc/",
    legalzoomFallback: "https://www.legalzoom.com/business/business-formation/llc-overview.html",

    /* Your Beacons shop, Skool, or GoHighLevel newsletter / freebie page */
    newsletter: "https://YOUR-BEACONS-OR-GHL-LINK",
    newsletterFallback: "",

    /* Optional: IRS EIN (always free) and a contact email */
    irsEin: "https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online",
    email: "",
  },

  /**
   * Formation-service prices used in the comparison cards and LLC calculator.
   * These are typical advertised prices as of late 2026, always PLUS the state
   * filing fee. Update them here if a promotion changes — no HTML edits needed.
   */
  services: {
    northwest: {
      id: "northwest",
      name: "Northwest Registered Agent",
      packageName: "Northwest LLC",
      packagePrice: 39,
      raYear1: 0,
      raYear1Label: "Included",
      raRenewal: 125,
      notes: "Year one of registered agent service is included. Privacy-forward: they can use their address on public filings.",
    },
    zenbusiness: {
      id: "zenbusiness",
      name: "ZenBusiness",
      packageName: "Starter",
      packagePrice: 0,
      raYear1: 199,
      raYear1Label: "$199/yr add-on",
      raRenewal: 199,
      notes: "Starter formation is $0 plus state fees. Registered agent is not included (sometimes a first-year $99 offer appears). Pro is $199 and Premium is $299, and both renew yearly. Watch for pre-checked add-ons at checkout.",
    },
    legalzoom: {
      id: "legalzoom",
      name: "LegalZoom",
      packageName: "Basic",
      packagePrice: 0,
      raYear1: 249,
      raYear1Label: "$249/yr add-on",
      raRenewal: 249,
      notes: "Basic formation is $0 plus state fees. Registered agent is not included. Higher packages may start a monthly attorney or advisor plan after 30 days — read the checkout fine print.",
    },
  },

  disclosure:
    "Disclosure: Some links on this page are affiliate links. If you click and purchase, we may earn a commission at no extra cost to you. We only recommend services we would explain to a friend, and we always include the option to file directly with your state. This site is for general information only and is not legal, tax, or financial advice.",
};
