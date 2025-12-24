import React, { useState, useEffect } from 'react';

const TerminalText = ({ lines, typingSpeed = 50, lineDelay = 500 }) => {
  const [displayedLines, setDisplayedLines] = useState([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 530);
    return () => clearInterval(cursorInterval);
  }, []);

  useEffect(() => {
    if (currentLineIndex >= lines.length) return;

    const currentLine = lines[currentLineIndex];

    if (currentCharIndex < currentLine.length) {
      const timeout = setTimeout(() => {
        setDisplayedLines((prev) => {
          const newLines = [...prev];
          if (!newLines[currentLineIndex]) {
            newLines[currentLineIndex] = '';
          }
          newLines[currentLineIndex] = currentLine.substring(0, currentCharIndex + 1);
          return newLines;
        });
        setCurrentCharIndex((prev) => prev + 1);
      }, typingSpeed);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setCurrentLineIndex((prev) => prev + 1);
        setCurrentCharIndex(0);
      }, lineDelay);
      return () => clearTimeout(timeout);
    }
  }, [currentLineIndex, currentCharIndex, lines, typingSpeed, lineDelay]);

  const getLineStyle = (line) => {
    if (line.startsWith('$')) return 'text-neutral-400';
    if (line.startsWith('[*]')) return 'text-yellow-500';
    if (line.startsWith('[+]')) return 'text-green-500';
    if (line.startsWith('[-]')) return 'text-red-500';
    return 'text-white';
  };

  return (
    <div className="font-mono text-sm leading-relaxed">
      {displayedLines.map((line, index) => (
        <div key={index} className={`${getLineStyle(line)} min-h-[1.5rem]`}>
          {line}
          {index === currentLineIndex - 1 || (index === displayedLines.length - 1 && currentLineIndex < lines.length) ? null : null}
        </div>
      ))}
      {currentLineIndex < lines.length && (
        <span className={`inline-block w-2 h-4 bg-red-500 ml-0.5 ${showCursor ? 'opacity-100' : 'opacity-0'}`} />
      )}
      {currentLineIndex >= lines.length && (
        <div className="flex items-center mt-2">
          <span className="text-neutral-400">$ </span>
          <span className={`inline-block w-2 h-4 bg-red-500 ml-1 ${showCursor ? 'opacity-100' : 'opacity-0'}`} />
        </div>
      )}
    </div>
  );
};

export default TerminalText;
