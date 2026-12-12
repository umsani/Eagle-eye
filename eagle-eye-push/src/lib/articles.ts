export type Article = {
  slug: string; category: string; title: string; excerpt: string;
  author: string; date: string; readTime: string; image: string; featured?: boolean;
  body: string[];
  imageAlt?: string; categorySlug?: string; seoTitle?: string; seoDescription?: string;
  publishedAt?: string; updatedAt?: string;
};

export const articles: Article[] = [
  {
    slug: "understanding-a-changing-world", category: "World News",
    title: "Understanding a changing world: why context matters",
    excerpt: "Headlines tell us what happened. Context helps explain why it matters and what may come next.",
    author: "Eagle Eye Editorial", date: "December 7, 2026", readTime: "5 min read",
    image: "/images/world.svg", featured: true,
    body: [
      "News moves quickly, but understanding takes more than reading a headline. Major events are shaped by history, institutions, economics and the decisions of people.",
      "Eagle Eye aims to place important developments in context. Our editorial approach separates verified facts from attributed claims, analysis and opinion.",
      "As this publication grows, readers will be able to contribute ideas and reports. Every submission will be reviewed before publication."
    ]
  },
  {
    slug: "digital-skills-and-the-next-generation", category: "Technology",
    title: "Digital skills and the next generation",
    excerpt: "Access to practical digital education can help young people participate in a changing economy.",
    author: "Eagle Eye Editorial", date: "December 6, 2026", readTime: "4 min read",
    image: "/images/technology.svg",
    body: [
      "Digital skills are increasingly important across education, public services and business. Basic literacy, safe internet use and problem-solving form a foundation for more advanced learning.",
      "Training programmes are most useful when they combine clear instruction with practical projects and access to devices.",
      "The challenge is not only teaching technology, but making opportunities accessible and sustainable."
    ]
  },
  {
    slug: "education-beyond-the-classroom", category: "Education",
    title: "Education beyond the classroom",
    excerpt: "Community learning, open resources and mentorship can complement formal education.",
    author: "Eagle Eye Editorial", date: "December 5, 2026", readTime: "3 min read",
    image: "/images/education.svg",
    body: [
      "Learning does not end when a student leaves the classroom. Libraries, online courses, peer groups and mentorship can create additional pathways.",
      "Reliable access to learning materials and supportive environments remain essential.",
      "Education policy should consider both formal qualifications and the practical capabilities people develop throughout life."
    ]
  }
];

export const categories = ["World News", "Politics", "Education", "Technology", "Business", "Opinions", "Videos"];
export const categorySlug = (name: string) => name.toLowerCase().replaceAll(" ", "-");
