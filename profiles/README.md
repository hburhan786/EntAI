# Profiles: how each role gets used to the owner

Each employee (Malik, Nova, Rex, Atlas, Forge, Serenity, Plato) keeps its own profile, so it learns the owner separately. The Critic learns what kind of pushback lands; the Planner learns budget habits and preferred tools; the Builder learns code style; and so on. A role reads only its own profile.

## Rules

1. **Read first.** At the start of a step, a role reads `profiles/<name>.md` and follows it, unless the owner says otherwise in that chat.
2. **Learn at the end.** At the end of a step, a role proposes at most 3 new lines for its profile: things the owner corrected, preferred, rejected or repeated. The owner says yes or no. Only approved lines are saved.
3. **Preferences, not personal data.** Write how the owner likes the work done. Never names, contacts, IDs, health or money details of real people.
4. **Short.** One line per lesson, newest last, max ~40 lines. When full, merge similar lines.
5. **Global.** Profiles live in this repo so every project uses the same ones. A project may add its own notes in its `docs/`, but lessons about the owner go here.

Line format:

```
YYYY-MM-DD | lesson | where it came from (project, one word)
```
