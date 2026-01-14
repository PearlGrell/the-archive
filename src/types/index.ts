export type User = {
    id: number;
    penname: string;
    email: string;
}

export type UserPublic = {
    id: number;
    penname: string;
}

export type TextSpan = {
    text: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    code?: boolean;
    link?: string;
}

export type BlockTypes = "paragraph" | "heading" | "pullquote" | "list" | "divider" | "image";

export type Block =
    | {
        type: "paragraph";
        children: TextSpan[];
    } | {
        type: "heading";
        children: TextSpan[];
    } | {
        type: "pullquote";
        children: TextSpan[];
    } | {
        type: "list";
        ordered: boolean;
        items: TextSpan[][];
    } | {
        type: "divider";
    } | {
        type: "image";
        src: string;
        alt: string;
        caption?: string;
    } | {
        type: "link";
        href: string;
        children: TextSpan[];
    }

export type Post = {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    readTime: number;
    authorId: number;
    content: Block[];
    type: "prose" | "poetry" | "article" | "essay";
    published: boolean;

    likedBy: number[];
    views: number;

    createdAt: string;
    updatedAt: string;
}

export type PostMeta = {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    date: string;
    readTime: number;
    author: string;
    type: "prose" | "poetry" | "article" | "essay";
    published: boolean;
}
export type PostWithAuthor = Post & {
    author?: UserPublic;
}
