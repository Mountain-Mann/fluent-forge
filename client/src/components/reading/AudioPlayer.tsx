import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { PassageSection } from "@shared/schema";

interface AudioPlayerProps {
  sections: PassageSection[];
  onWordHighlight?: (sectionId: string, wordIndex: number) => void;
  onSectionChange?: (sectionId: string) => void;
}

export function AudioPlayer({ sections, onWordHighlight, onSectionChange }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const [rate, setRate] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const wordsRef = useRef<string[]>([]);

  const currentSection = sections[currentSectionIndex];
  
  const getWords = useCallback((text: string) => {
    return text.split(/\s+/).filter(word => word.length > 0);
  }, []);

  const speakSection = useCallback((sectionIndex: number) => {
    if (sectionIndex >= sections.length) {
      setIsPlaying(false);
      setCurrentWordIndex(-1);
      return;
    }

    const section = sections[sectionIndex];
    const text = section.content;
    wordsRef.current = getWords(text);
    
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.volume = isMuted ? 0 : 1;
    utterance.lang = "en-US";
    
    let wordIndex = 0;
    
    utterance.onboundary = (event) => {
      if (event.name === "word") {
        setCurrentWordIndex(wordIndex);
        onWordHighlight?.(section.id, wordIndex);
        wordIndex++;
      }
    };
    
    utterance.onend = () => {
      setCurrentWordIndex(-1);
      const nextIndex = sectionIndex + 1;
      if (nextIndex < sections.length) {
        setCurrentSectionIndex(nextIndex);
        onSectionChange?.(sections[nextIndex].id);
        setTimeout(() => speakSection(nextIndex), 500);
      } else {
        setIsPlaying(false);
      }
    };
    
    utterance.onerror = () => {
      setIsPlaying(false);
      setCurrentWordIndex(-1);
    };
    
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [sections, rate, isMuted, getWords, onWordHighlight, onSectionChange]);

  const handlePlay = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setCurrentWordIndex(-1);
    } else {
      setIsPlaying(true);
      onSectionChange?.(sections[currentSectionIndex].id);
      speakSection(currentSectionIndex);
    }
  };

  const handleRestart = () => {
    window.speechSynthesis.cancel();
    setCurrentSectionIndex(0);
    setCurrentWordIndex(-1);
    setIsPlaying(false);
    onSectionChange?.(sections[0].id);
  };

  const handleRateChange = (value: number[]) => {
    setRate(value[0]);
    if (isPlaying) {
      window.speechSynthesis.cancel();
      speakSection(currentSectionIndex);
    }
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const progress = sections.length > 0 
    ? ((currentSectionIndex + (currentWordIndex >= 0 ? 0.5 : 0)) / sections.length) * 100 
    : 0;

  return (
    <div className="flex flex-col gap-4 p-4 bg-muted/30 rounded-lg">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={handlePlay}
          data-testid="button-audio-play"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRestart}
          data-testid="button-audio-restart"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMuted(!isMuted)}
          data-testid="button-audio-mute"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>
        
        <div className="flex items-center gap-2 flex-1 max-w-[200px]">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Speed:</span>
          <Slider
            value={[rate]}
            min={0.5}
            max={1.5}
            step={0.1}
            onValueChange={handleRateChange}
            className="flex-1"
            data-testid="slider-audio-speed"
          />
          <span className="text-xs text-muted-foreground w-8">{rate}x</span>
        </div>
        
        <div className="text-sm text-muted-foreground ml-auto">
          Section {currentSectionIndex + 1} of {sections.length}
        </div>
      </div>
      
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

interface HighlightedTextProps {
  text: string;
  highlightedWordIndex: number;
  isActive: boolean;
}

export function HighlightedText({ text, highlightedWordIndex, isActive }: HighlightedTextProps) {
  const words = text.split(/(\s+)/).filter(Boolean);
  let wordCount = 0;
  
  return (
    <span>
      {words.map((word, index) => {
        if (/^\s+$/.test(word)) {
          return <span key={index}>{word}</span>;
        }
        
        const currentWordCount = wordCount;
        wordCount++;
        
        const isHighlighted = isActive && currentWordCount === highlightedWordIndex;
        
        return (
          <span
            key={index}
            className={`transition-colors duration-150 ${
              isHighlighted 
                ? "bg-primary/30 text-primary font-medium rounded px-0.5" 
                : ""
            }`}
          >
            {word}
          </span>
        );
      })}
    </span>
  );
}
