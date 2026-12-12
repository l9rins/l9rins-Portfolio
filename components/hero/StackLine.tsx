/**
 * The stack, as one quiet line under the hero: plain names, no logos, no
 * marquee. Hovering a name tints it in its own brand colour.
 */
const stack: { name: string; color: string }[] = [
  { name: "React", color: "#61DAFB" },
  { name: "Next.js", color: "#FFFFFF" },
  { name: "TypeScript", color: "#3178C6" },
  { name: "Tailwind", color: "#06B6D4" },
  { name: "Node.js", color: "#5FA04E" },
  { name: "Python", color: "#3776AB" },
  { name: "Java", color: "#ED8B00" },
  { name: "Spring Boot", color: "#6DB33F" },
  { name: "PostgreSQL", color: "#4169E1" },
  { name: "MongoDB", color: "#47A248" },
  { name: "Docker", color: "#2496ED" },
  { name: "AWS", color: "#FF9900" },
  { name: "Stellar", color: "#14B6E7" },
  { name: "Git", color: "#F05032" },
  { name: "Figma", color: "#F24E1E" },
  { name: "AI/ML", color: "#D97757" },
];

export function StackLine() {
  return (
    <div className="stackline">
      <p className="stackline-label">Stack</p>
      <ul className="stackline-list" aria-label="Tech stack">
        {stack.map((t) => (
          <li key={t.name} style={{ "--brand": t.color } as React.CSSProperties}>
            {t.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
