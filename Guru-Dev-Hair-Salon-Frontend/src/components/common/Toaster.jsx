import { Toaster as Sonner } from "sonner";

const Toaster = ({ ...props }) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      style={
        {
          "--normal-bg": "#ffffff",
          "--normal-text": "#333333",
          "--normal-border": "#FFD400",
        }
      }
      {...props}
    />
  );
};

export { Toaster };
