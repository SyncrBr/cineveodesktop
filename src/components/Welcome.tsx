import { useState, useEffect } from "react";
import "./Welcome.css";

interface WelcomeProps {
  onStart?: () => void;
  backgroundImage?: string;
  duration?: number;
}

const Welcome = ({
  onStart,
  backgroundImage,
  duration = 5000,
}: WelcomeProps) => {
  const [animateOut, setAnimateOut] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const end = start + duration;

    const timer = setInterval(() => {
      const now = Date.now();

      if (now >= end) {
        clearInterval(timer);
        setAnimateOut(true);
        setTimeout(() => {
          if (onStart) onStart();
        }, 800);
      }
    }, 20);

    return () => clearInterval(timer);
  }, [duration, onStart]);

  return (
    <div
      className={`welcome-container ${animateOut ? "slide-up-out" : ""}`}
      style={
        backgroundImage
          ? { backgroundImage: `url(${backgroundImage})` }
          : undefined
      }
    >
      <div className="welcome-spinner-container">
        <div className="welcome-spinner"></div>
      </div>
    </div>
  );
};

export default Welcome;
