// Mock data for neverstare - Reverse Engineer Portfolio

export const profileData = {
  name: "neverstare",
  title: "Reverse Engineer & Security Researcher",
  tagline: "Breaking binaries. Building defenses.",
  email: "contact@neverstare.dev",
  location: "Somewhere in the Stack",
  github: "https://github.com/neverstare",
  twitter: "https://twitter.com/neverstare",
  linkedin: "https://linkedin.com/in/neverstare",
};

export const aboutData = {
  bio: `I'm a reverse engineer and security researcher with 7+ years of experience dissecting malware, exploiting vulnerabilities, and building defensive tools. My work spans from analyzing nation-state APT campaigns to developing open-source security utilities used by thousands of researchers worldwide.`,
  specializations: [
    {
      title: "Malware Analysis",
      description: "Deep-dive analysis of sophisticated malware families, unpacking, deobfuscation, and behavioral analysis.",
      icon: "Bug"
    },
    {
      title: "Binary Exploitation",
      description: "Vulnerability research, exploit development, and security assessments for native applications.",
      icon: "Cpu"
    },
    {
      title: "Tool Development",
      description: "Building automated analysis frameworks, IDA plugins, and detection signatures.",
      icon: "Wrench"
    }
  ],
  stats: [
    { label: "CVEs Discovered", value: "23" },
    { label: "Malware Families Analyzed", value: "150+" },
    { label: "Open Source Tools", value: "12" },
    { label: "Years Experience", value: "7+" }
  ]
};

export const projectsData = [
  {
    id: 1,
    title: "GhostTrace",
    category: "Tool Development",
    description: "Dynamic malware analysis framework with automated unpacking and API hooking capabilities.",
    tech: ["C++", "Python", "Windows API"],
    github: "https://github.com/neverstare/ghosttrace",
    featured: true,
    codeSnippet: `// GhostTrace Hook Example\nBOOL WINAPI HookedCreateFile(\n  LPCSTR lpFileName,\n  DWORD dwAccess,\n  DWORD dwShareMode\n) {\n  LogFileAccess(lpFileName);\n  return Original_CreateFile(...);\n}`
  },
  {
    id: 2,
    title: "APT-29 Campaign Analysis",
    category: "Malware Analysis",
    description: "Comprehensive technical analysis of Cozy Bear's latest toolset including novel C2 techniques.",
    tech: ["IDA Pro", "x64dbg", "YARA"],
    link: "/blog/apt29-analysis",
    featured: true,
    codeSnippet: `rule APT29_Loader {\n  strings:\n    $decrypt = { 48 8B ?? 48 33 ?? 48 89 }\n    $c2_pattern = /https?:\\/\\/[a-z]{8,}\\.com/\n  condition:\n    all of them\n}`
  },
  {
    id: 3,
    title: "HeapSpray Detector",
    category: "Tool Development",
    description: "IDA Pro plugin for detecting and visualizing heap spray patterns in exploit samples.",
    tech: ["Python", "IDAPython", "Capstone"],
    github: "https://github.com/neverstare/heapspray-detector",
    featured: false,
    codeSnippet: `def detect_spray(ea):\n    pattern = idautils.GetManyBytes(ea, 0x100)\n    entropy = calc_entropy(pattern)\n    if entropy < THRESHOLD:\n        mark_as_spray(ea)\n        return True\n    return False`
  },
  {
    id: 4,
    title: "CVE-2024-XXXX: Chrome V8 Type Confusion",
    category: "Binary Exploitation",
    description: "Discovery and responsible disclosure of a critical type confusion vulnerability in V8 engine.",
    tech: ["JavaScript", "C++", "GDB"],
    link: "/blog/chrome-v8-vuln",
    featured: true,
    codeSnippet: `// Trigger type confusion\nlet arr = [1.1, 2.2, 3.3];\nlet obj = {};\n// Corrupted length field\narr.length = 0xFFFFFFFF;\n// OOB read primitive\nlet leaked = arr[0x1000];`
  },
  {
    id: 5,
    title: "SigmaHunter",
    category: "Tool Development",
    description: "Automated SIGMA rule generator from malware behavioral traces.",
    tech: ["Python", "SIGMA", "Elasticsearch"],
    github: "https://github.com/neverstare/sigmahunter",
    featured: false,
    codeSnippet: `def generate_sigma(trace):\n    rule = SigmaRule()\n    rule.add_detection(\n        process_creation=trace.proc,\n        network_connection=trace.net\n    )\n    return rule.to_yaml()`
  },
  {
    id: 6,
    title: "Ransomware Family Classification",
    category: "Malware Analysis",
    description: "ML-powered classification system for identifying ransomware families from static features.",
    tech: ["Python", "scikit-learn", "YARA"],
    github: "https://github.com/neverstare/ransom-classifier",
    featured: false,
    codeSnippet: `model = RandomForest(n_estimators=100)\nfeatures = extract_pe_features(sample)\nprediction = model.predict(features)\nprint(f"Family: {prediction}")`
  }
];

export const skillsData = {
  categories: [
    {
      name: "Reverse Engineering",
      skills: [
        { name: "IDA Pro", level: 95 },
        { name: "Ghidra", level: 90 },
        { name: "x64dbg/WinDbg", level: 92 },
        { name: "Binary Ninja", level: 85 }
      ]
    },
    {
      name: "Programming",
      skills: [
        { name: "Python", level: 95 },
        { name: "C/C++", level: 88 },
        { name: "Assembly (x86/x64)", level: 90 },
        { name: "Rust", level: 75 }
      ]
    },
    {
      name: "Security Research",
      skills: [
        { name: "Malware Analysis", level: 95 },
        { name: "Exploit Development", level: 88 },
        { name: "Threat Intelligence", level: 85 },
        { name: "YARA/SIGMA Rules", level: 92 }
      ]
    },
    {
      name: "Platforms & Tools",
      skills: [
        { name: "Windows Internals", level: 92 },
        { name: "Linux Security", level: 85 },
        { name: "Cloud Security (AWS)", level: 78 },
        { name: "Container Security", level: 80 }
      ]
    }
  ]
};

export const blogData = [
  {
    id: 1,
    title: "Unpacking Emotet's Latest Loader: A Deep Dive",
    excerpt: "Analyzing the multi-stage unpacking routine and anti-analysis techniques in Emotet's 2024 variant.",
    date: "2024-12-15",
    readTime: "15 min",
    tags: ["Malware", "Unpacking", "Emotet"],
    slug: "emotet-unpacking-2024"
  },
  {
    id: 2,
    title: "Building a Custom Syscall Hooking Framework",
    excerpt: "Step-by-step guide to implementing syscall hooks for behavioral analysis on Windows 11.",
    date: "2024-11-28",
    readTime: "20 min",
    tags: ["Windows", "Hooking", "Tutorial"],
    slug: "syscall-hooking-framework"
  },
  {
    id: 3,
    title: "CVE-2024-XXXX: Chrome V8 Exploitation Walkthrough",
    excerpt: "From vulnerability discovery to working exploit - a complete technical breakdown.",
    date: "2024-11-10",
    readTime: "25 min",
    tags: ["Exploitation", "Browser", "V8"],
    slug: "chrome-v8-exploitation"
  },
  {
    id: 4,
    title: "Detecting Cobalt Strike: Signatures and Heuristics",
    excerpt: "Comprehensive detection strategies for identifying Cobalt Strike beacons in the wild.",
    date: "2024-10-22",
    readTime: "18 min",
    tags: ["Detection", "Cobalt Strike", "YARA"],
    slug: "detecting-cobalt-strike"
  }
];

export const terminalLines = [
  "$ whoami",
  "neverstare",
  "$ cat /etc/specialization",
  "Reverse Engineer | Malware Analyst | Exploit Developer",
  "$ ./analyze --target suspicious.exe",
  "[*] Unpacking... Done",
  "[*] Extracting IOCs... Done",
  "[+] Analysis complete. Ready to break more binaries."
];
