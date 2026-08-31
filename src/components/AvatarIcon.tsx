import React from "react";
import { AvatarId } from "../types";
import { AVATARS } from "../data/mockThemes";
import { Flower2, BrainCircuit, Compass, ShieldCheck, Flame, Sparkles } from "lucide-react";

interface AvatarIconProps {
  avatarId?: AvatarId;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export const AvatarIcon: React.FC<AvatarIconProps> = ({
  avatarId = "zen-lotus",
  size = "md",
  className = "",
}) => {
  const avatar = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];

  const sizeClasses = {
    sm: "w-7 h-7 text-xs",
    md: "w-9 h-9 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-16 h-16 text-xl",
  };

  const iconSizes = {
    sm: "w-3.5 h-3.5",
    md: "w-4.5 h-4.5",
    lg: "w-6 h-6",
    xl: "w-8 h-8",
  };

  const renderIcon = () => {
    const iconClass = iconSizes[size];
    switch (avatar.id) {
      case "zen-lotus":
        return <Flower2 className={iconClass} />;
      case "cyber-neural":
        return <BrainCircuit className={iconClass} />;
      case "cosmic-voyager":
        return <Compass className={iconClass} />;
      case "emerald-guardian":
        return <ShieldCheck className={iconClass} />;
      case "phoenix-spirit":
        return <Flame className={iconClass} />;
      case "stoic-monolith":
      default:
        return <Sparkles className={iconClass} />;
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl border font-semibold shadow-xs transition-transform duration-200 hover:scale-105 shrink-0 ${avatar.bgGradient} ${sizeClasses[size]} ${className}`}
      title={`${avatar.name} - ${avatar.tagline}`}
    >
      {renderIcon()}
    </div>
  );
};

export default AvatarIcon;
