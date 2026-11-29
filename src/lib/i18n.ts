export type Language = "en" | "hi" | "pa";

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  pa: "ਪੰਜਾਬੀ",
};

type Dictionary = {
  brandName: string;
  brandTagline: string;
  nav: {
    home: string;
    report: string;
    myComplaints: string;
    map: string;
    track: string;
    profile: string;
    dashboard: string;
    allComplaints: string;
    analytics: string;
    logout: string;
    citizenSection: string;
    officerSection: string;
    language: string;
    collapseSidebar: string;
    expandSidebar: string;
  };
  greeting: {
    morning: string;
    afternoon: string;
    evening: string;
  };
  hero: {
    subtitle: string;
    reportCta: string;
    mapCta: string;
  };
  status: {
    Submitted: string;
    Assigned: string;
    "In Progress": string;
    Resolved: string;
  };
  priority: {
    High: string;
    Medium: string;
    Low: string;
  };
  categories: {
    Road: string;
    Garbage: string;
    Drainage: string;
    Streetlight: string;
    Water: string;
  };
  common: {
    backToTop: string;
    loading: string;
    viewDetails: string;
    yours: string;
    overdue: string;
  };
};

const DICTIONARIES: Record<Language, Dictionary> = {
  en: {
    brandName: "CivicResolve AI",
    brandTagline: "Citizen Grievance Platform",
    nav: {
      home: "Home",
      report: "Report an issue",
      myComplaints: "My complaints",
      map: "Map",
      track: "Track a complaint",
      profile: "Profile",
      dashboard: "Dashboard",
      allComplaints: "All complaints",
      analytics: "Analytics",
      logout: "Logout",
      citizenSection: "Citizen Portal",
      officerSection: "Administration",
      language: "Language",
      collapseSidebar: "Collapse sidebar",
      expandSidebar: "Expand sidebar",
    },
    greeting: {
      morning: "Good morning",
      afternoon: "Good afternoon",
      evening: "Good evening",
    },
    hero: {
      subtitle:
        "Report civic issues in seconds, understand AI-verified priorities transparently, and follow every repair to completion.",
      reportCta: "Report an issue",
      mapCta: "View map",
    },
    status: {
      Submitted: "Submitted",
      Assigned: "Assigned",
      "In Progress": "In Progress",
      Resolved: "Resolved",
    },
    priority: {
      High: "High",
      Medium: "Medium",
      Low: "Low",
    },
    categories: {
      Road: "Road",
      Garbage: "Garbage",
      Drainage: "Drainage",
      Streetlight: "Streetlight",
      Water: "Water",
    },
    common: {
      backToTop: "Back to top",
      loading: "Loading...",
      viewDetails: "View details",
      yours: "Yours",
      overdue: "SLA Overdue",
    },
  },
  hi: {
    brandName: "CivicResolve AI",
    brandTagline: "नागरिक शिकायत मंच",
    nav: {
      home: "होम",
      report: "समस्या दर्ज करें",
      myComplaints: "मेरी शिकायतें",
      map: "नक्शा",
      track: "शिकायत ट्रैक करें",
      profile: "प्रोफ़ाइल",
      dashboard: "डैशबोर्ड",
      allComplaints: "सभी शिकायतें",
      analytics: "विश्लेषण",
      logout: "लॉगआउट",
      citizenSection: "नागरिक पोर्टल",
      officerSection: "प्रशासन",
      language: "भाषा",
      collapseSidebar: "साइडबार छोटा करें",
      expandSidebar: "साइडबार बढ़ाएं",
    },
    greeting: {
      morning: "सुप्रभात",
      afternoon: "नमस्कार",
      evening: "शुभ संध्या",
    },
    hero: {
      subtitle:
        "कुछ ही सेकंड में नागरिक समस्याएं दर्ज करें, AI प्राथमिकता का कारण जानें, और समाधान तक हर अपडेट देखें।",
      reportCta: "समस्या दर्ज करें",
      mapCta: "नक्शा देखें",
    },
    status: {
      Submitted: "दर्ज की गई",
      Assigned: "विभाग को सौंपी गई",
      "In Progress": "कार्य प्रगति पर",
      Resolved: "समाधान हो गया",
    },
    priority: {
      High: "उच्च",
      Medium: "मध्यम",
      Low: "कम",
    },
    categories: {
      Road: "सड़क",
      Garbage: "कचरा",
      Drainage: "नाली व जल निकासी",
      Streetlight: "स्ट्रीटलाइट",
      Water: "पेयजल",
    },
    common: {
      backToTop: "ऊपर जाएं",
      loading: "लोड हो रहा है...",
      viewDetails: "विवरण देखें",
      yours: "आपकी",
      overdue: "समय सीमा समाप्त",
    },
  },
  pa: {
    brandName: "CivicResolve AI",
    brandTagline: "ਨਾਗਰਿਕ ਸ਼ਿਕਾਇਤ ਮੰਚ",
    nav: {
      home: "ਮੁੱਖ ਪੰਨਾ",
      report: "ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰੋ",
      myComplaints: "ਮੇਰੀਆਂ ਸ਼ਿਕਾਇਤਾਂ",
      map: "ਨਕਸ਼ਾ",
      track: "ਸ਼ਿਕਾਇਤ ਟਰੈਕ ਕਰੋ",
      profile: "ਪ੍ਰੋਫ਼ਾਈਲ",
      dashboard: "ਡੈਸ਼ਬੋਰਡ",
      allComplaints: "ਸਾਰੀਆਂ ਸ਼ਿਕਾਇਤਾਂ",
      analytics: "ਵਿਸ਼ਲੇਸ਼ਣ",
      logout: "ਲਾਗਆਊਟ",
      citizenSection: "ਨਾਗਰਿਕ ਪੋਰਟਲ",
      officerSection: "ਪ੍ਰਸ਼ਾਸਨ",
      language: "ਭਾਸ਼ਾ",
      collapseSidebar: "ਸਾਈਡਬਾਰ ਬੰਦ ਕਰੋ",
      expandSidebar: "ਸਾਈਡਬਾਰ ਖੋਲ੍ਹੋ",
    },
    greeting: {
      morning: "ਸ਼ੁਭ ਸਵੇਰ",
      afternoon: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ",
      evening: "ਸ਼ੁਭ ਸ਼ਾਮ",
    },
    hero: {
      subtitle:
        "ਕੁਝ ਸਕਿੰਟਾਂ ਵਿੱਚ ਨਾਗਰਿਕ ਸਮੱਸਿਆਵਾਂ ਦਰਜ ਕਰੋ, AI ਤਰਜੀਹ ਦਾ ਕਾਰਨ ਵੇਖੋ, ਅਤੇ ਹੱਲ ਹੋਣ ਤੱਕ ਹਰ ਅਪਡੇਟ ਟਰੈਕ ਕਰੋ।",
      reportCta: "ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰੋ",
      mapCta: "ਨਕਸ਼ਾ ਵੇਖੋ",
    },
    status: {
      Submitted: "ਦਰਜ ਹੋਈ",
      Assigned: "ਵਿਭਾਗ ਨੂੰ ਸੌਂਪੀ ਗਈ",
      "In Progress": "ਕੰਮ ਜਾਰੀ ਹੈ",
      Resolved: "ਹੱਲ ਹੋ ਗਿਆ",
    },
    priority: {
      High: "ਉੱਚ",
      Medium: "ਦਰਮਿਆਨਾ",
      Low: "ਘੱਟ",
    },
    categories: {
      Road: "ਸੜਕ",
      Garbage: "ਕੂੜਾ",
      Drainage: "ਨਿਕਾਸੀ",
      Streetlight: "ਸਟ੍ਰੀਟ ਲਾਈਟ",
      Water: "ਪਾਣੀ",
    },
    common: {
      backToTop: "ਉੱਪਰ ਜਾਓ",
      loading: "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...",
      viewDetails: "ਵੇਰਵੇ ਵੇਖੋ",
      yours: "ਤੁਹਾਡੀ",
      overdue: "ਸਮਾਂ ਸੀਮਾ ਲੰਘੀ",
    },
  },
};

export function getDictionary(lang: Language): Dictionary {
  return DICTIONARIES[lang] ?? DICTIONARIES.en;
}
