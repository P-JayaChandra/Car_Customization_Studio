# Contributing to AutoMod

Thanks for helping improve AutoMod. This guide describes a lightweight workflow for proposing changes.

## Before making a change

1. Read the project overview and run instructions in [README.md](README.md).
2. Check existing issues and pull requests to avoid duplicating work.
3. Keep changes focused. A pull request should solve one problem or deliver one cohesive improvement.
4. For vehicle assets, verify that the source license permits redistribution and add the required attribution to `static/assets/cars/CREDITS.md`.

## Development setup

AutoMod requires Python 3.10 or newer. The backend is designed to run without third-party Python packages.

```bash
python app.py
```

Open `http://127.0.0.1:8000` in a browser.

## Run the tests

From the project root:

```bash
python -m unittest discover -s tests -v
```

Use the temporary database and ephemeral HTTP port provided by the test suite. Avoid running tests against a personal garage database.

## Change guidelines

- Preserve the local-first design; do not introduce external API or CDN dependencies without documenting the trade-off.
- Keep browser assets and vehicle catalogue data compatible with the project's offline/runtime expectations.
- Validate user-controlled values at the backend boundary as well as in the interface where appropriate.
- Do not claim that every catalogue entry has a unique vehicle mesh. Describe model capabilities according to the actual bundled geometry.
- Keep accessibility in mind: controls should have clear labels, keyboard interaction where practical, and visible focus states.
- Add or update tests when changing API behavior, persistence, validation, or domain rules.
- Keep documentation synchronized with actual behavior and supported commands.

## Pull request checklist

- [ ] The change has a clear, focused purpose.
- [ ] Relevant tests pass locally.
- [ ] New behavior has appropriate tests or a clear explanation for why tests are not applicable.
- [ ] Documentation and attribution are updated where needed.
- [ ] No secrets, personal data, generated build output, or unrelated files are included.
- [ ] Any new third-party asset has its license and creator recorded.

Please include a short summary, the reason for the change, how it was tested, and screenshots for visible UI changes.
