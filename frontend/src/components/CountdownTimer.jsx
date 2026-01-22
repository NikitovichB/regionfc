import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export const CountdownTimer = ({ targetDate, targetTime }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const target = new Date(`${targetDate}T${targetTime}`);
      const now = new Date();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [targetDate, targetTime]);

  const TimeBlock = ({ value, label }) => (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex flex-col items-center"
    >
      <div className="w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 glass rounded flex items-center justify-center glow-blue">
        <span className="font-heading font-black text-2xl md:text-3xl lg:text-4xl text-white">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="mt-2 text-xs md:text-sm font-bold uppercase tracking-widest text-white/60">
        {label}
      </span>
    </motion.div>
  );

  return (
    <div className="flex items-center justify-center gap-3 md:gap-4 lg:gap-6" data-testid="countdown-timer">
      <TimeBlock value={timeLeft.days} label="Днів" />
      <span className="font-heading text-2xl text-white/30">:</span>
      <TimeBlock value={timeLeft.hours} label="Годин" />
      <span className="font-heading text-2xl text-white/30">:</span>
      <TimeBlock value={timeLeft.minutes} label="Хвилин" />
      <span className="font-heading text-2xl text-white/30">:</span>
      <TimeBlock value={timeLeft.seconds} label="Секунд" />
    </div>
  );
};
