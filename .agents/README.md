# Project-local skills

The four vendored skill directories preserve the installed versions recorded in
`../skills-lock.json`. Their upstream licences are retained as `UPSTREAM-LICENSE`.
The lockfile records the upstream repository, exact commit, entry path and original
installation hash; adding licence files does not update the installed skill version.
No global installation or machine-specific configuration is included.

`web-design-guidelines` remains locally installed but is excluded from Git because
no redistribution licence was found at its pinned revision. Reproduce that exact
installation from `vercel-labs/agent-skills` commit
`5a37a6329fbad3666c3207392a6a7c0110e92efb`, using these two source files:

- `skills/web-design-guidelines/SKILL.md`
- `skills/web-design-guidelines/references/command.md`

Download each from
`https://raw.githubusercontent.com/vercel-labs/agent-skills/5a37a6329fbad3666c3207392a6a7c0110e92efb/`
followed by its source path, preserving the path beneath `.agents/skills/`.
This is a pinned installation definition, not permission to update to upstream main.
Review upstream terms before redistribution. The ignored installed copy remains
available to the current workspace; other contributors can use this definition.
