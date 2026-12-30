import { MapPin } from "lucide-react";

export const Hero = () => {
  return (
    <section className="animate-fade-in" style={{ textAlign: "center", marginBottom: "4rem" }}>
      <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--primary-light)", color: "var(--primary-dark)", padding: "1rem", borderRadius: "50%", marginBottom: "1.5rem", marginRight: "1rem" }}>
        <MapPin size={48} />
      </div>
      <h1>Thai Location Kit</h1>
      <p style={{ fontSize: "1.25rem", color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto 2rem" }}>A lightweight, fast, and comprehensive Thai address lookup engine for your modern web applications.</p>
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
        <a href="#search" className="btn btn-primary">
          Try Interactive Demo
        </a>
        <a href="https://github.com/KriZad/thai-address-helper-package" target="_blank" rel="noopener noreferrer" className="btn" style={{ backgroundColor: "var(--glass-bg)", border: "1px solid var(--glass-border)", color: "var(--text-main)" }}>
          View Documentation
        </a>
      </div>
    </section>
  );
};
