import { Request, Response, NextFunction } from "express";
import { eq, and, asc, desc, sql, ilike, or } from "drizzle-orm";
import { db } from "../database/index.js";
import {
  NewPost,
  postsTable,
  SORT_FIELDS,
  usersTable,
} from "../database/schema.js";

export async function fetchPosts(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const {
      limit = 10,
      offset = 0,
      type,
      authorId,
      published = false,
      sort = "title",
      order = "desc",
      q,
    } = req.query;

    const slug = req.params.slug;

    const sortField =
      typeof sort === "string" && SORT_FIELDS[sort as keyof typeof SORT_FIELDS]
        ? SORT_FIELDS[sort as keyof typeof SORT_FIELDS]
        : SORT_FIELDS.title;
    const orderDirection = order === "asc" ? "asc" : "desc";

    const filters = [];
    if (published === "true") {
      filters.push(eq(postsTable.published, true));
    }
    if (type && typeof type === "string") {
      filters.push(
        eq(postsTable.type, type as "prose" | "poetry" | "article" | "essay")
      );
    }
    if (authorId && typeof authorId === "string") {
      filters.push(eq(postsTable.authorId, Number(authorId)));
    }
    if (slug && typeof slug === "string") {
      filters.push(eq(postsTable.slug, slug));
    }
    if (q && typeof q === "string" && q.trim()) {
      const qlike = `%${q}%`;
      filters.push(
        or(
          ilike(postsTable.title, qlike),
          ilike(postsTable.excerpt, qlike),
          ilike(usersTable.penname, qlike),
          sql`${postsTable.content}::text ILIKE ${qlike}`
        )
      );
    }

    const whereClause = filters.length > 0 ? and(...filters) : undefined;

    if (!slug) {
      const posts = await db
        .select({
          id: postsTable.id,
          slug: postsTable.slug,
          title: postsTable.title,
          excerpt: postsTable.excerpt,
          createdAt: postsTable.createdAt,
          readTime: postsTable.readTime,
          type: postsTable.type,
          penname: usersTable.penname,
          published: postsTable.published,
        })
        .from(postsTable)
        .innerJoin(usersTable, eq(postsTable.authorId, usersTable.id))
        .where(whereClause)
        .orderBy(orderDirection === "asc" ? asc(sortField) : desc(sortField))
        .limit(Number(limit))
        .offset(Number(offset));

      return res.status(200).json({
        status: "success",
        data: posts.map((row) => ({
          id: row.id,
          slug: row.slug,
          title: row.title,
          excerpt: row.excerpt,
          date: row.createdAt,
          readTime: row.readTime,
          author: row.penname,
          type: row.type,
          published: row.published,
        })),
      });
    }

    const posts = await db
      .select({
        id: postsTable.id,
        slug: postsTable.slug,
        title: postsTable.title,
        excerpt: postsTable.excerpt,
        content: postsTable.content,
        type: postsTable.type,
        published: postsTable.published,
        readTime: postsTable.readTime,
        views: postsTable.views,
        likedBy: postsTable.likedBy,
        createdAt: postsTable.createdAt,
        updatedAt: postsTable.updatedAt,
        authorId: postsTable.authorId,
        userId: usersTable.id,
        penname: usersTable.penname,
      })
      .from(postsTable)
      .where(whereClause)
      .orderBy(orderDirection === "asc" ? asc(sortField) : desc(sortField))
      .limit(Number(limit))
      .offset(Number(offset))
      .innerJoin(usersTable, eq(postsTable.authorId, usersTable.id));

    const data = posts.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt,
      content: row.content,
      type: row.type,
      published: row.published,
      readTime: row.readTime,
      views: row.views,
      likedBy: row.likedBy,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      authorId: row.authorId,
      author: {
        id: row.userId,
        penname: row.penname,
      },
    }));

    if (data.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Post not found",
      });
    }

    const viewedPosts = req.cookies.viewedPosts
      ? JSON.parse(req.cookies.viewedPosts)
      : [];

    if (!viewedPosts.includes(slug) && slug && typeof slug === "string") {
      await db
        .update(postsTable)
        .set({
          views: sql`${postsTable.views} + 1`,
        })
        .where(eq(postsTable.slug, slug));
      viewedPosts.push(slug);
      res.cookie("viewedPosts", JSON.stringify(viewedPosts), {
        httpOnly: true,
        maxAge: 6 * 60 * 60 * 1000,
      });
    }

    res.status(200).json({
      status: "success",
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

export async function createPost(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { title, excerpt, content, type, readTime, draft = false } = req.body;
    const authorId = req.user as number;

    const slug = `${title}-${Date.now()}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+_$/g, "")
      .substring(0, 50);

    const post: NewPost = {
      title,
      slug,
      excerpt,
      content,
      type,
      readTime,
      authorId,
      published: !draft,
    };

    const newPost = await db.insert(postsTable).values(post).returning();

    res.status(201).json({
      status: "success",
      data: newPost[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function likePost(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const postId = Number(req.params.id);
    const userId = req.user as number;

    const post = await db
      .select()
      .from(postsTable)
      .where(eq(postsTable.id, postId))
      .limit(1)
      .then((rows) => rows[0]);

    if (!post) {
      return res.status(404).json({
        status: "error",
        message: "Post not found",
      });
    }

    let likedBy: number[] = Array.isArray(post.likedBy) ? post.likedBy : [];
    let liked: boolean;

    if (likedBy.includes(userId)) {
      likedBy = likedBy.filter((id) => id !== userId);
      liked = false;
    } else {
      likedBy.push(userId);
      liked = true;
    }

    await db
      .update(postsTable)
      .set({ likedBy, updatedAt: new Date() })
      .where(eq(postsTable.id, postId));

    res.status(200).json({
      status: "success",
      liked,
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePost(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const slug = req.params.slug;
    const { title, excerpt, content, type, readTime, published } = req.body;
    const authorId = req.user as number;
    const post = await db
      .select()
      .from(postsTable)
      .where(eq(postsTable.slug, slug as string))
      .limit(1)
      .then((rows) => rows[0]);
    if (!post) {
      return res.status(404).json({
        status: "error",
        message: "Post not found",
      });
    }
    if (post.authorId !== authorId) {
      return res.status(403).json({
        status: "error",
        message: "Forbidden",
      });
    }
    const updatedPost = await db
      .update(postsTable)
      .set({
        title,
        excerpt,
        content,
        type,
        readTime,
        published,
        updatedAt: new Date(),
      })
      .where(eq(postsTable.slug, slug as string))
      .returning();
    res.status(200).json({
      status: "success",
      data: updatedPost[0],
    });
  } catch (error) {
    next(error);
  }
}

export async function deletePost(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const postId = Number(req.params.id);
    const authorId = req.user as number;
    const post = await db
      .select()
      .from(postsTable)
      .where(eq(postsTable.id, postId))
      .limit(1)
      .then((rows) => rows[0]);

    if (!post) {
      return res.status(404).json({
        status: "error",
        message: "Post not found",
      });
    }
    if (post.authorId !== authorId) {

      return res.status(403).json({
        status: "error",
        message: "Forbidden",
      });
    }
    await db.delete(postsTable).where(eq(postsTable.id, postId));
    res.status(200).json({
      status: "success",
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting post:", error); 
    next(error);
  }
}
