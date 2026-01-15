import React from "react";
import { TextSpan } from "@/types";

interface InlineTextProps {
    content: TextSpan[];
}

const InlineText = ({ content }: InlineTextProps) => {
    return (
        <>
            {content.map((span, index) => {
                if (span.link) {
                    return (
                        <a
                            key={index}
                            href={span.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline transition-colors duration-300"
                        >
                            {span.text}
                        </a>
                    );
                }
                
                let Element: keyof JSX.IntrinsicElements = "span";
                if (span.bold) Element = "strong";
                if (span.italic) Element = "em";
                if (span.underline) Element = "u";
                if (span.code) Element = "code";
                
                const textWithBreaks = span.text.split('\n').map((line, i, arr) => (
                    <React.Fragment key={i}>
                        {line}
                        {i < arr.length - 1 && <br />}
                    </React.Fragment>
                ));
                
                if (span.bold && span.italic) {
                    return <em><strong>{textWithBreaks}</strong></em>;
                }

                return (
                    <Element key={index}>
                        {textWithBreaks}
                    </Element>
                );
            })}
        </>
    );
}

export default InlineText;