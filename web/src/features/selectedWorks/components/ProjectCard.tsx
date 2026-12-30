export type ProjectMedia = { url: string; type: string };
export type Category = { name: string };
export type Technology = { name: string };

export type Project = {
  id: string;
  title: string;
  slug: string;
  description: string;
  year: number;
  client: string | null;
  liveUrl?: string | null;
  media: ProjectMedia[];
  categories: Category[];
  technologies: Technology[];
};
