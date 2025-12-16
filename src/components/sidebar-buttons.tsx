import { LucideIcon } from "lucide-react";
import { Button, ButtonProps } from "./ui/button";
import { useTheme } from "next-themes";

interface SidebarButtonProps extends ButtonProps {
  icon?: LucideIcon;
  tooltip?: string;
  iconCircleColor?: string; // Outer circle color
}

export function SidebarButtons({
  icon: Icon,
  className,
  children,
  tooltip,
  iconCircleColor = "#536493", // Default outer circle color
  ...props
}: SidebarButtonProps) {
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

  return (
    <Button
      variant={"ghost"}
      className={`relative gap-2 justify-start w-full hover:bg-transparent focus:outline-none ${className}`}
      title={tooltip}
      {...props}
      style={{
        position: "relative",
        overflow: "hidden",
        background: "transparent", // Ensure the background is transparent to see the gradient effect
      }}
    >
      {Icon && (
        <span
          className="relative rounded-full p-1"
          style={{
            position: "relative",
            backgroundColor: "white", // Inner circle is white
            boxShadow: `0 0 0 3px ${iconCircleColor}`, // Outer circle color as a shadow
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "24px", // Adjusted width and height for circle size
            height: "24px",
          }}
        >
          <Icon size={16} style={{ color: iconCircleColor }} />{" "}
          {/* Smaller icon size */}
        </span>
      )}
      <span>{children}</span>
      {/* Gradient Shade Effect */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "linear-gradient(to right, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.05) 50%)",
          pointerEvents: "none",
          zIndex: 0, // Place behind the button content
        }}
      />
    </Button>
  );
}
