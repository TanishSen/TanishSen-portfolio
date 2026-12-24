import { SkillBoard } from "@/components/skills/skill-board";
import { skillGroups } from "@/lib/skills";

export function SkillsSection() {
  return (
    <div className="wrap">
      <div className="mx-auto max-w-4xl text-center">
        <h2 data-title className="section-heading">
          Technical Symphony
        </h2>
        <p data-in className="lede mx-auto mt-6 max-w-2xl">
          Good products need every part playing together: an interface people enjoy, an API that can be trusted, and AI that answers at the
          speed of a conversation. I like working across all three.
        </p>
      </div>
      <SkillBoard groups={skillGroups} />
    </div>
  );
}
