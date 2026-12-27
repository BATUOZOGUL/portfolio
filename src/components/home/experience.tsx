import { education, roles } from "@/content/experience";

export function Experience() {
  return (
    <div>
      <ol>
        {roles.map((role) => (
          <li
            key={role.id}
            className="grid gap-x-10 gap-y-4 border-t border-line py-7 md:grid-cols-[19rem_1fr]"
          >
            <div>
              <h3 className="text-xl heading">{role.title}</h3>
              <p className="mt-1">
                {role.organisation}
                {role.place ? `, ${role.place}` : null}
              </p>
              <p className="mt-1 text-sm text-ink-soft">{role.period}</p>
            </div>
            <ul className="grid max-w-[68ch] content-start gap-2">
              {role.points.map((point) => (
                <li key={point} className="grid grid-cols-[1rem_1fr]">
                  <span
                    aria-hidden
                    className="mt-[0.7em] h-px w-2 bg-ink-soft"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <div className="grid gap-x-10 gap-y-4 border-t border-line pt-7 md:grid-cols-[19rem_1fr]">
        <h3 className="text-xl heading">Education</h3>
        <ul className="grid gap-4">
          {education.map((school) => (
            <li key={school.name}>
              <p>
                {school.qualification}, {school.name}
              </p>
              <p className="text-sm text-ink-soft">
                {school.period}, {school.place}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
