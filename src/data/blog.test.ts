import { describe, it, expect } from "vitest";
import {
  getAllPosts,
  getAllSeries,
  getPostBySlug,
  getAllSlugs,
  getPostsInSeries,
  getPublishedPosts,
  type BlogPost,
} from "./blog";
import { getSeries, SERIES } from "./series";
import { isBlueskyPostUrl } from "@/lib/bluesky";

describe("blog utilities", () => {
  describe("getAllPosts", () => {
    it("should return an array of posts", () => {
      const posts = getAllPosts();
      expect(Array.isArray(posts)).toBe(true);
    });

    it("each post should have required fields", () => {
      const posts = getAllPosts();
      posts.forEach((post) => {
        expect(post.slug).toBeDefined();
        expect(typeof post.slug).toBe("string");
        expect(post.slug.length).toBeGreaterThan(0);

        expect(post.title).toBeDefined();
        expect(typeof post.title).toBe("string");

        expect(post.date).toBeDefined();
        expect(typeof post.date).toBe("string");

        expect(post.description).toBeDefined();
        expect(typeof post.description).toBe("string");

        expect(post.tags).toBeDefined();
        expect(Array.isArray(post.tags)).toBe(true);

        expect(post.content).toBeDefined();
        expect(typeof post.content).toBe("string");
      });
    });

    it("should return posts sorted by date (newest first)", () => {
      const posts = getAllPosts();
      if (posts.length > 1) {
        for (let i = 0; i < posts.length - 1; i++) {
          const currentDate = new Date(posts[i].date).getTime();
          const nextDate = new Date(posts[i + 1].date).getTime();
          expect(currentDate).toBeGreaterThanOrEqual(nextDate);
        }
      }
    });

    it("each post should have unique slug", () => {
      const posts = getAllPosts();
      const slugs = posts.map((p) => p.slug);
      const uniqueSlugs = new Set(slugs);
      expect(slugs.length).toBe(uniqueSlugs.size);
    });
  });

  describe("getPostBySlug", () => {
    it("should return null for non-existent slug", () => {
      const post = getPostBySlug("this-post-definitely-does-not-exist-12345");
      expect(post).toBeNull();
    });

    it("should return a post when given a valid slug", () => {
      const posts = getAllPosts();
      if (posts.length > 0) {
        const firstPost = posts[0];
        const retrieved = getPostBySlug(firstPost.slug);

        expect(retrieved).not.toBeNull();
        expect(retrieved?.slug).toBe(firstPost.slug);
        expect(retrieved?.title).toBe(firstPost.title);
        expect(retrieved?.date).toBe(firstPost.date);
        expect(retrieved?.description).toBe(firstPost.description);
      }
    });

    it("should return post with all required fields", () => {
      const posts = getAllPosts();
      if (posts.length > 0) {
        const post = getPostBySlug(posts[0].slug);
        expect(post).not.toBeNull();
        expect(post?.slug).toBeDefined();
        expect(post?.title).toBeDefined();
        expect(post?.date).toBeDefined();
        expect(post?.description).toBeDefined();
        expect(post?.tags).toBeDefined();
        expect(post?.content).toBeDefined();
      }
    });
  });

  describe("getAllSlugs", () => {
    it("should return an array of strings", () => {
      const slugs = getAllSlugs();
      expect(Array.isArray(slugs)).toBe(true);
      slugs.forEach((slug) => {
        expect(typeof slug).toBe("string");
      });
    });

    it("slugs should not contain .md extension", () => {
      const slugs = getAllSlugs();
      slugs.forEach((slug) => {
        expect(slug).not.toMatch(/\.md$/);
      });
    });

    it("should match slugs from getAllPosts", () => {
      const slugs = getAllSlugs();
      const posts = getAllPosts();
      const postSlugs = posts.map((p) => p.slug);

      expect(slugs.sort()).toEqual(postSlugs.sort());
    });
  });

  describe("getPublishedPosts", () => {
    it("is every post except work in progress", () => {
      const expected = getAllPosts().filter((post) => !post.wip);
      expect(getPublishedPosts().map((p) => p.slug)).toEqual(expected.map((p) => p.slug));
    });

    it("only treats a literal true as wip", () => {
      for (const post of getAllPosts()) expect(typeof post.wip).toBe("boolean");
    });
  });

  describe("series", () => {
    it("every post's series is registered in series.ts", () => {
      for (const post of getAllPosts()) {
        if (post.series) expect(getSeries(post.series), post.slug).not.toBeNull();
      }
    });

    it("has unique slugs", () => {
      const slugs = SERIES.map((series) => series.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    });

    it("lists a series' posts oldest first", () => {
      for (const { slug } of getAllSeries()) {
        const dates = getPostsInSeries(slug).map((post) => new Date(post.date).getTime());
        expect(dates).toEqual([...dates].sort((a, b) => a - b));
      }
    });

    it("points atUri at a Standard.site document record", () => {
      for (const post of getAllPosts()) {
        if (post.atUri) {
          expect(post.atUri, post.slug).toMatch(/^at:\/\/did:[a-z]+:[^/]+\/site\.standard\.document\/[^/]+$/);
        }
      }
    });

    it("points blueskyPost at a post on bsky.app", () => {
      for (const post of getAllPosts()) {
        if (post.blueskyPost) {
          expect(isBlueskyPostUrl(post.blueskyPost), post.slug).toBe(true);
        }
      }
    });

    it("orders posts on the same date by part", () => {
      expect(getPostsInSeries("agentic-coding").map((post) => post.part)).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it("counts posts and work in progress", () => {
      for (const series of getAllSeries()) {
        const posts = getPostsInSeries(series.slug);
        expect(series.count).toBe(posts.length);
        expect(series.wipCount).toBe(posts.filter((post) => post.wip).length);
      }
    });
  });

  describe("BlogPost type", () => {
    it("should have correct shape for blog posts", () => {
      const posts = getAllPosts();
      if (posts.length > 0) {
        const post: BlogPost = posts[0];
        expect(typeof post.slug).toBe("string");
        expect(typeof post.title).toBe("string");
        expect(typeof post.date).toBe("string");
        expect(typeof post.description).toBe("string");
        expect(Array.isArray(post.tags)).toBe(true);
        expect(typeof post.content).toBe("string");
      }
    });
  });
});
