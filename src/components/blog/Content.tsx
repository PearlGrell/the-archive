import PullQuote from "./Decorations/PullQuote";
import InlineText from "./Decorations/InlineText";
import InlineImage from "./Decorations/InlineImage";
import { Block } from "@/types";

interface ContentProps {
    blocks: Block[];
}

const Content = ({ blocks }: ContentProps) => {
    return (
        <>
            {blocks.map((block, i) => {
                switch (block.type) {
                    case "paragraph":
                        return (
                            <p key={i}>
                                <InlineText content={block.children} />
                            </p>
                        );
                    case "heading":
                        {
                            const HeadingTag = `h2` as keyof JSX.IntrinsicElements;
                            return (
                                <HeadingTag key={i}>
                                    <InlineText content={block.children} />
                                </HeadingTag>
                            );
                        }
                    case "pullquote":
                        return (
                            <PullQuote key={i}>
                                “{block.children.map((child, index) => (
                                    <InlineText key={index} content={[child]} />
                                ))}”
                            </PullQuote>
                        );
                    case "list":
                        {
                            const ListTag = block.ordered ? "ol" : "ul";
                            return (
                                <ListTag key={i}>
                                    {block.items.map((item, j) => (
                                        <li key={j}>
                                            <InlineText content={item} />
                                        </li>
                                    ))}
                                </ListTag>
                            );
                        }
                    case "divider":
                        return <hr key={i} />;
                    case "image":
                        return (
                            <InlineImage
                                key={i}
                                src={block.src}
                                alt={block.alt}
                                caption={block.caption}
                            />
                        );
                    case "link":
                        return (
                            <a
                                key={i}
                                href={block.href}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <InlineText content={block.children} />
                            </a>
                        );
                    default:
                        return null;
                }
            })}
        </>
    );
}

export default Content;