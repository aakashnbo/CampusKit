import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import { db } from "./client";
import { createClient } from "@libsql/client";
import { bookmarks, categories, claims } from "./schema";
import { eq, sql } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  const raw = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
  });
  // Ensure extended bookmark columns exist (idempotent)
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN eligibility TEXT`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN claim_method TEXT`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN institution_verification_required INTEGER`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN is_completely_free INTEGER`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN benefits TEXT`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN region TEXT`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN expiry_info TEXT`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN owner_org TEXT`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN contact_email TEXT`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN verification_docs_required INTEGER`); } catch {}
  try { await raw.execute(`ALTER TABLE bookmarks ADD COLUMN status TEXT`); } catch {}

  // Reset data to avoid conflicts
  try { await db.delete(claims); } catch {}
  try { await db.delete(bookmarks); } catch {}
  try { await db.delete(categories); } catch {}
  await raw.execute(`PRAGMA foreign_keys=OFF`);
  await raw.execute(`DROP TABLE IF EXISTS categories`);
  await raw.execute(`CREATE TABLE categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    slug TEXT NOT NULL UNIQUE,
    color TEXT,
    icon TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER
  )`);
  await raw.execute(`PRAGMA foreign_keys=ON`);

  // Create categories
  console.log("Creating categories...");
  const categoryData = [
    {
      id: "developer-tools",
      name: "Developer Tools",
      description: "Programming and development resources",
      slug: "developer-tools",
      color: "#0ea5e9",
      icon: "💻",
    },
    {
      id: "design-tools",
      name: "Design Tools",
      description: "Design software and resources",
      slug: "design-tools",
      color: "#f43f5e",
      icon: "🎨",
    },
    {
      id: "productivity",
      name: "Productivity",
      description: "Tools and resources for getting things done",
      slug: "productivity",
      color: "#22c55e",
      icon: "⚡",
    },
    {
      id: "education-platforms",
      name: "Education Platforms",
      description: "Learning platforms and courses",
      slug: "education-platforms",
      color: "#8b5cf6",
      icon: "📚",
    },
    {
      id: "cloud-credits",
      name: "Cloud Credits",
      description: "Cloud providers and student credits",
      slug: "cloud-credits",
      color: "#22d3ee",
      icon: "☁️",
    },
    {
      id: "research-tools",
      name: "Research Tools",
      description: "Tools for academic and technical research",
      slug: "research-tools",
      color: "#a3e635",
      icon: "🔎",
    },
    {
      id: "security-tools",
      name: "Security Tools",
      description: "Security, testing, and monitoring",
      slug: "security-tools",
      color: "#fb7185",
      icon: "🔐",
    },
    {
      id: "ai-tools",
      name: "AI Tools",
      description: "Artificial intelligence software and APIs",
      slug: "ai-tools",
      color: "#60a5fa",
      icon: "🤖",
    },
    {
      id: "writing-tools",
      name: "Writing Tools",
      description: "Tools for writing and communication",
      slug: "writing-tools",
      color: "#f59e0b",
      icon: "✍️",
    },
  ];

  const createdCategories: typeof categoryData = [];
  for (const category of categoryData) {
    try {
      const q = `INSERT INTO categories (id, name, description, slug, color, icon) VALUES (
        '${category.id}',
        '${category.name.replace(/'/g, "''")}',
        ${category.description ? `'${category.description.replace(/'/g, "''")}'` : 'NULL'},
        '${category.slug}',
        ${category.color ? `'${category.color}'` : 'NULL'},
        ${category.icon ? `'${category.icon}'` : 'NULL'}
      )`;
      await raw.execute(q);
      createdCategories.push(category);
    } catch (e) {
      console.warn(`Category ${category.slug} insert warning`, e);
    }
  }

  console.log(`Created ${createdCategories.length} categories`);

  // Create bookmarks
  console.log("Creating bookmarks...");
  const categoriesInDb = await db
    .select({ id: categories.id, slug: categories.slug })
    .from(categories);
  const cat = (slug: string) => categoriesInDb.find((c) => c.slug === slug)?.id ?? null;
  const bookmarkData = [
    {
      url: "https://github.com",
      title: "GitHub",
      slug: "github",
      description: "Where the world builds software",
      categoryId: cat("developer-tools"),
      favicon: "https://github.githubassets.com/favicons/favicon.svg",
      ogImage: "https://github.githubassets.com/images/modules/site/social-cards/homepage.png",
      overview: "GitHub is where over 100 million developers shape the future of software, together. Contribute to the open source community, manage your Git repositories...",
      isFavorite: true,
      isStudentOnly: true,
      provider: "GitHub Student Developer Pack",
      claimUrl: "https://education.github.com",
      claimInstructions: "Verify your student status with your institution email to claim the pack.",
      eligibility: "Valid student email or student ID",
      claimMethod: "Sign up with student email",
      institutionVerificationRequired: true,
      isCompletelyFree: true,
      benefits: "GitHub Pro, Canva Pro, JetBrains license",
      region: "Global",
      expiryInfo: "12 months (renewable)",
      ownerOrg: "GitHub",
      contactEmail: "support@github.com",
      verificationDocsRequired: false,
      status: "Verified",
      tags: "developer, coding, software",
    },
    {
      url: "https://figma.com",
      title: "Figma",
      slug: "figma",
      description: "The collaborative interface design tool",
      categoryId: cat("design-tools"),
      favicon: "https://static.figma.com/app/icon/1/favicon.svg",
      ogImage: "https://cdn.sanity.io/images/599r6htc/localized/a279334dfd43febf8fec669011443159e9089cda-2400x1260.png?w=1200&q=70&fit=max&auto=format",
      overview: "Figma is the leading collaborative design tool for building meaningful products. Seamlessly design, prototype, develop, and collect feedback in a single platform.",
      isFavorite: true,
      isStudentOnly: true,
      provider: "Figma Education",
      claimUrl: "https://www.figma.com/education/",
      claimInstructions: "Apply with your student email to access the Education plan.",
    },
    {
      url: "https://notion.so",
      title: "Notion",
      slug: "notion",
      description: "All-in-one workspace",
      categoryId: cat("education-platforms"),
      favicon: "https://www.notion.so/images/favicon.ico",
      ogImage: "https://www.notion.so/cdn-cgi/image/format=auto,width=640,quality=100/front-static/shared/icons/notion-app-icon-3d.png",
      overview: "A new tool that blends your everyday work apps into one. It's the all-in-one workspace for you and your team.",
      isFavorite: true,
      isStudentOnly: true,
      provider: "Notion Education",
      claimUrl: "https://www.notion.so/education",
      claimInstructions: "Sign up with your school email for the Education plan.",
    },
    {
      url: "https://www.coursera.org",
      title: "Coursera",
      slug: "coursera",
      description: "Learn without limits",
      categoryId: cat("education-platforms"),
      favicon: "https://d3njjcbhbojbot.cloudfront.net/web/images/favicons/favicon-v2-96x96.png",
      ogImage: "https://about.coursera.org/images/social/coursera-social.png",
      overview: "Join Coursera for free and learn online. Build skills with courses from top universities like Yale, Michigan, Stanford, and leading companies like Google and IBM.",
      isFavorite: false,
      isStudentOnly: true,
      provider: "Coursera for Students",
      claimUrl: "https://www.coursera.org/campus/students",
      claimInstructions: "Verify your enrollment with your institution email.",
    },
    {
      url: "https://azure.microsoft.com/en-us/free/students/",
      title: "Azure for Students",
      slug: "azure-students",
      description: "Free Azure credits and services for students",
      categoryId: cat("cloud-credits"),
      favicon: "https://www.microsoft.com/favicon.ico",
      ogImage: "",
      overview: "Get free Azure credits and access to developer tools without a credit card.",
      isFavorite: false,
      isStudentOnly: true,
      provider: "Microsoft",
      claimUrl: "https://azure.microsoft.com/en-us/free/students/",
      claimInstructions: "Verify with an academic email to activate credits.",
      eligibility: "Valid academic email",
      claimMethod: "Sign up",
      institutionVerificationRequired: true,
      isCompletelyFree: true,
      benefits: "Azure credits and services",
      region: "Global",
      expiryInfo: "Limited duration",
      ownerOrg: "Microsoft",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Verified",
    },
    {
      url: "https://aws.amazon.com/education/awseducate/",
      title: "AWS Educate",
      slug: "aws-educate",
      description: "Cloud learning content and credits for students",
      categoryId: cat("cloud-credits"),
      favicon: "https://aws.amazon.com/favicon.ico",
      ogImage: "",
      overview: "Access AWS training resources and receive credits for learning projects.",
      isFavorite: false,
      isStudentOnly: true,
      provider: "Amazon Web Services",
      claimUrl: "https://aws.amazon.com/education/awseducate/",
      claimInstructions: "Apply with student information; regional availability varies.",
      eligibility: "Student status",
      claimMethod: "Apply",
      institutionVerificationRequired: true,
      isCompletelyFree: true,
      benefits: "AWS credits and learning",
      region: "Global",
      expiryInfo: "Varies",
      ownerOrg: "AWS",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Pending",
    },
    {
      url: "https://www.autodesk.com/education/edu-software/overview",
      title: "Autodesk Education",
      slug: "autodesk-education",
      description: "Free Autodesk software for students",
      categoryId: cat("design-tools"),
      favicon: "https://www.autodesk.com/favicon.ico",
      ogImage: "",
      overview: "Students can use Autodesk tools like AutoCAD and Fusion 360 for free.",
      isFavorite: false,
      isStudentOnly: true,
      provider: "Autodesk",
      claimUrl: "https://www.autodesk.com/education/edu-software/overview",
      claimInstructions: "Verify enrollment to access downloads.",
      eligibility: "Valid student verification",
      claimMethod: "Sign up",
      institutionVerificationRequired: true,
      isCompletelyFree: true,
      benefits: "Autodesk software licenses",
      region: "Global",
      expiryInfo: "While enrolled",
      ownerOrg: "Autodesk",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Verified",
    },
    {
      url: "https://gemini.google/students/",
      title: "Gemini",
      slug: "gemini",
      description: "Free Gemini Pro for 1 year",
      categoryId: cat("ai-tools"),
      favicon: "https://www.google.com/favicon.ico",
      ogImage: "",
      overview: "Students can access Gemini Pro free for 12 months.",
      isFavorite: true,
      isStudentOnly: true,
      provider: "Google",
      claimUrl: "https://gemini.google/students/",
      claimInstructions: "Sign up with student email",
      eligibility: "Valid student email",
      claimMethod: "Sign up",
      institutionVerificationRequired: true,
      isCompletelyFree: true,
      benefits: "Gemini Pro access",
      region: "Global",
      expiryInfo: "12 months",
      ownerOrg: "Google",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Verified",
    },
    {
      url: "https://www.jetbrains.com/community/education/",
      title: "JetBrains Student Program",
      slug: "jetbrains-student",
      description: "Free JetBrains professional IDEs for students",
      categoryId: cat("developer-tools"),
      favicon: "https://github.githubassets.com/favicons/favicon.svg",
      ogImage: "",
      overview: "Students receive free licenses for JetBrains IDEs (IntelliJ IDEA, PyCharm, etc.).",
      isFavorite: true,
      isStudentOnly: true,
      provider: "JetBrains",
      claimUrl: "https://www.jetbrains.com/community/education/",
      claimInstructions: "Verify student status via institution email or ISIC.",
      eligibility: "Valid student verification",
      claimMethod: "Apply",
      institutionVerificationRequired: true,
      isCompletelyFree: true,
      benefits: "Professional IDE licenses",
      region: "Global",
      expiryInfo: "Renewable while enrolled",
      ownerOrg: "JetBrains",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Verified",
    },
    {
      url: "https://www.canva.com/education/",
      title: "Canva for Education",
      slug: "canva-education",
      description: "Premium features for students and educators",
      categoryId: cat("education-platforms"),
      favicon: "https://www.notion.so/images/favicon.ico",
      ogImage: "",
      overview: "Access premium templates and tools for projects and presentations.",
      isFavorite: false,
      isStudentOnly: true,
      provider: "Canva",
      claimUrl: "https://www.canva.com/education/",
      claimInstructions: "Apply using school email; educator verification may apply.",
      eligibility: "Student or educator",
      claimMethod: "Apply",
      institutionVerificationRequired: true,
      isCompletelyFree: true,
      benefits: "Premium Canva features",
      region: "Global",
      expiryInfo: "While eligible",
      ownerOrg: "Canva",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Pending",
    },
    {
      url: "https://todoist.com/education",
      title: "Todoist for Education",
      slug: "todoist-education",
      description: "Free or discounted Todoist plans for students and educators",
      categoryId: cat("productivity"),
      favicon: "https://todoist.com/favicon.ico",
      ogImage: "",
      overview: "Manage tasks, projects, and deadlines with a clean, fast workflow.",
      isFavorite: false,
      isStudentOnly: true,
      provider: "Todoist",
      claimUrl: "https://todoist.com/education",
      claimInstructions: "Apply with your institution email to unlock education benefits.",
      eligibility: "Student or educator",
      claimMethod: "Apply",
      institutionVerificationRequired: true,
      isCompletelyFree: false,
      benefits: "Premium features or discounts",
      region: "Global",
      expiryInfo: "While eligible",
      ownerOrg: "Doist",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Pending",
    },
    {
      url: "https://www.zotero.org/",
      title: "Zotero",
      slug: "zotero",
      description: "Free research assistant for collecting, organizing, and citing sources",
      categoryId: cat("research-tools"),
      favicon: "https://www.zotero.org/favicon.ico",
      ogImage: "",
      overview: "Save references, generate citations, and collaborate on research libraries.",
      isFavorite: false,
      isStudentOnly: false,
      provider: "Zotero",
      claimUrl: "https://www.zotero.org/",
      claimInstructions: "Sign up and download — optional institution sync available.",
      eligibility: "Open to all",
      claimMethod: "Sign up",
      institutionVerificationRequired: false,
      isCompletelyFree: true,
      benefits: "Reference manager and citation tools",
      region: "Global",
      expiryInfo: "N/A",
      ownerOrg: "Roy Rosenzweig Center for History and New Media",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Verified",
    },
    {
      url: "https://snyk.io/partner/github-education/",
      title: "Snyk Student Program",
      slug: "snyk-student",
      description: "Security scanning and monitoring for student projects",
      categoryId: cat("security-tools"),
      favicon: "https://snyk.io/favicon.ico",
      ogImage: "",
      overview: "Find and fix vulnerabilities in code, dependencies, and containers.",
      isFavorite: false,
      isStudentOnly: true,
      provider: "Snyk",
      claimUrl: "https://snyk.io/partner/github-education/",
      claimInstructions: "Verify via GitHub Student Developer Pack to activate benefits.",
      eligibility: "GitHub Student Developer Pack",
      claimMethod: "Apply",
      institutionVerificationRequired: true,
      isCompletelyFree: true,
      benefits: "Free scans and student allowances",
      region: "Global",
      expiryInfo: "While student status active",
      ownerOrg: "Snyk",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Verified",
    },
    {
      url: "https://www.grammarly.com/edu",
      title: "Grammarly for Education",
      slug: "grammarly-education",
      description: "Writing assistance for students and classrooms",
      categoryId: cat("writing-tools"),
      favicon: "https://www.grammarly.com/favicon.ico",
      ogImage: "",
      overview: "Improve clarity, grammar, and tone in essays and reports.",
      isFavorite: false,
      isStudentOnly: true,
      provider: "Grammarly",
      claimUrl: "https://www.grammarly.com/edu",
      claimInstructions: "Join via school or classroom — check eligibility for access.",
      eligibility: "Student or educator",
      claimMethod: "Apply",
      institutionVerificationRequired: true,
      isCompletelyFree: false,
      benefits: "Education access, institution-managed",
      region: "Global",
      expiryInfo: "While eligible",
      ownerOrg: "Grammarly",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "Pending",
    }
  ];
  for (const bm of bookmarkData) {
    const [existing] = await db
      .select({ id: bookmarks.id })
      .from(bookmarks)
      .where(eq(bookmarks.slug, bm.slug))
      .limit(1);

    if (existing) {
      await db
        .update(bookmarks)
        .set({
          description: bm.description || null,
          categoryId: bm.categoryId || null,
          tags: bm.categoryId ? (bm.slug + "," + (bm as any).provider || bm.title) : (bm.slug),
          favicon: bm.favicon || null,
          ogImage: bm.ogImage || null,
          overview: bm.overview || null,
          isFavorite: bm.isFavorite || false,
          isArchived: false,
          isStudentOnly: (bm as any).isStudentOnly ?? true,
          provider: (bm as any).provider || null,
          claimUrl: (bm as any).claimUrl || null,
          claimInstructions: (bm as any).claimInstructions || null,
          eligibility: (bm as any).eligibility || null,
          claimMethod: (bm as any).claimMethod || null,
          institutionVerificationRequired: Boolean((bm as any).institutionVerificationRequired) || false,
          isCompletelyFree: Boolean((bm as any).isCompletelyFree) || false,
          benefits: (bm as any).benefits || null,
          region: (bm as any).region || null,
          expiryInfo: (bm as any).expiryInfo || null,
          ownerOrg: (bm as any).ownerOrg || null,
          contactEmail: (bm as any).contactEmail || null,
          verificationDocsRequired: Boolean((bm as any).verificationDocsRequired) || false,
          status: (bm as any).status || null,
        })
        .where(eq(bookmarks.slug, bm.slug));
    } else {
      await db
        .insert(bookmarks)
        .values({
          url: bm.url,
          title: bm.title,
          slug: bm.slug,
          description: bm.description || null,
          categoryId: bm.categoryId || null,
          favicon: bm.favicon || null,
          ogImage: bm.ogImage || null,
          overview: bm.overview || null,
          isFavorite: bm.isFavorite || false,
          isArchived: false,
          isStudentOnly: (bm as any).isStudentOnly ?? true,
          provider: (bm as any).provider || null,
          claimUrl: (bm as any).claimUrl || null,
          claimInstructions: (bm as any).claimInstructions || null,
          eligibility: (bm as any).eligibility || null,
          claimMethod: (bm as any).claimMethod || null,
          institutionVerificationRequired: Boolean((bm as any).institutionVerificationRequired) || false,
          isCompletelyFree: Boolean((bm as any).isCompletelyFree) || false,
          benefits: (bm as any).benefits || null,
          region: (bm as any).region || null,
          expiryInfo: (bm as any).expiryInfo || null,
          ownerOrg: (bm as any).ownerOrg || null,
          contactEmail: (bm as any).contactEmail || null,
          verificationDocsRequired: Boolean((bm as any).verificationDocsRequired) || false,
          status: (bm as any).status || null,
        })
        .catch(() => {});
    }
  }
  const rows = await db.select().from(bookmarks);
  console.log(`Inserted ${rows.length} bookmarks`);
  console.log("✅ Sample bookmarks updated");
  console.log("✅ Seeding complete!");
}

seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});
