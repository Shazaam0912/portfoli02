import { Instagram, Linkedin } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="py-12 px-6 border-t border-border bg-white">
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-muted-foreground">
        {/* Location toggle */}
        <span className="font-medium">From Milan to World</span>

        <span className="hidden md:block">•</span>

        {/* Social links */}
        <div className="flex items-center gap-4">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
            aria-label="Instagram"
          >
            <Instagram className="w-5 h-5" />
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
            aria-label="LinkedIn"
          >
            <Linkedin className="w-5 h-5" />
          </a>
          <a
            href="https://behance.net"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors font-medium"
            aria-label="Behance"
          >
            Bē
          </a>
        </div>
      </div>
    </footer>
  );
};
