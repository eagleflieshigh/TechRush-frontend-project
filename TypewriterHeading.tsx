import React, { useState, useEffect } from 'react';

interface TypewriterHeadingProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'p';
  speed?: number;
  delay?: number;
  showCursor?: boolean;
}

export const TypewriterHeading: React.FC<TypewriterHeadingProps> = ({
  text,
  className = '',
  as = 'h1',
  speed = 35,
  delay = 80,
  showCursor = true,
}) => {
  const [displayedText, setDisplayedText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(true);

  useEffect(() => {
    // Reset typing on text change
    setDisplayedText('');
    setIsTyping(true);

    if (!text) return;

    let timeoutId: NodeJS.Timeout;
    let charIndex = 0;

    const startTyping = () => {
      const intervalId = setInterval(() => {
        if (charIndex < text.length) {
          setDisplayedText(text.substring(0, charIndex + 1));
          charIndex++;
        } else {
          clearInterval(intervalId);
          setIsTyping(false);
        }
      }, speed);

      return () => clearInterval(intervalId);
    };

    timeoutId = setTimeout(startTyping, delay);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [text, speed, delay]);

  const Tag = as;

  return (
    <Tag className={`inline-flex items-center flex-wrap ${className}`}>
      <span>{displayedText}</span>
      {showCursor && (
        <span
          className={`inline-block ml-1 w-[2px] h-[0.8em] bg-[#4a5d36] align-baseline transition-opacity duration-300 ${
            isTyping ? 'animate-pulse opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </Tag>
  );
};
