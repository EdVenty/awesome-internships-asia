# Add an internship program

1. [Fork this repository](https://github.com/EdVenty/awesome-internships-asia/fork)
   or create a branch if you have write access.
2. Copy an existing [program record](data/programs/) to
   `data/programs/<slug>.json`. Use lowercase letters, digits and hyphens
   for the slug. Set the record's `id` to the filename without `.json`.
3. Fill in the program details using official sources.
   - Write the Russian copy in the top-level fields and the corresponding
     English copy under `en`. Keep shared values like the ID, region and
     dates at the top level.
   - Record eligibility, language requirements, research topics, how to
     apply, fees and funding. Give amounts and currencies where published.
     Indicate when future intake details are pending.
   - Use `YYYY-MM-DD` dates. When a deadline has a local time, include the
     time, UTC offset and time zone label. Leave unpublished dates out and
     explain where to check for updates.
   - Put the official program page first in `sources`. Add official HTTPS
     links for any other details and list the English labels under
     `en.sourceLabels` in the same order.
   - Include a bilingual application checklist with unique step IDs.
     Optional checklist guides use a zero-based `source` index into
     `sources`.
4. Run the build with Node.js 24.

   ```sh
   npm ci
   npm run build
   ```

5. Open a pull request against `main` and include the official program URL
   in the description.


## Add a lab card

Use the optional top-level `labs` array for individually identified labs.
Each entry has a unique official `name`, a short research summary in `en`
and `ru`, and an optional official HTTPS `url`. Keep general lab directories
and project lists in `researchSources`.
