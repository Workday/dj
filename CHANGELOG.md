# Change Log

## 2.7.0

### Framework

- **Weekly rollup grain (`"interval": "week"`).** Roll up hourly or daily models and CTEs to weekly summaries with `portal_partition_weekly`, automatic full-week incremental date filters, `dj_iceberg_partition_overwrite` partition deletes, and week-split month boundaries so downstream `"month"` rollups stay exact. Weeks start on Monday by default and can be set to any weekday via `vars.week_start_day` in `dbt_project.yml`.
- **Weekly and monthly partition compaction in Airflow `source_etl`.** The optimize step now compacts `portal_partition_weekly` tables and fixes `portal_partition_monthly` compaction, which previously exited before running `OPTIMIZE`.

### ETL weight

- **`meta.etl.weight` on sources and models** — optional ETL size hint (`small`, `medium`, or `large`). On sources it sits on the existing `meta.etl` block (schema or table level). On models, `weight` is validated the same way and any other keys under `meta.etl` are kept. Invalid weights fail schema validation. The value is copied into the generated YAML `meta` block and does not change SQL.

### Dependencies

- **Removed unused HTML-parsing packages.** `html-react-parser` and `dompurify` are no longer installed by the extension, which clears the Snyk-reported `domutils` vulnerabilities. No behavior changes.

## 2.6.1

### Generated runtime files

- **No more header-only diffs on generated files.** The `# dj-generated:` header on `_trino_io.py`, `_config.py`, `_model_tasks.py`, and the `dags/_ext_/` etl helper bundle now records the DJ version that last changed each file's content.

## 2.6.0

### Shared fragments and templates

- **Reuse column sets and model config with `*.fragment.json`.** Define `kind: "select"` or `kind: "config"` fragments; reference them from models via `*_from_fragment` in `select` and optional root `fragments`. Sync resolves fragments in memory and never rewrites your authored `.model.json`.
- **Template models with `extends` / `with`.** Author `*.template.json` bodies with `params`; child models inherit and override via `with`, optional `fragments`, and merge/replace modes for `select` and `ctes`.
- **IDE and CLI support.** JSON Schema and diagnostics for fragment/template files; go to definition and “Used by N models” on shared files; **DJ: Preview Resolved Model JSON** on `.model.json`; CLI `fragment.*`, `template.*`, and `model.get` with `raw` + `resolved`. “Used by” CodeLens opens a model picker; go-to-definition resolves fragment/template names after the composition registry loads.
- **Documentation and examples.** Multi-page guide under `docs/fragments-and-templates/` and a working demo in `docs/examples/jaffle_shop/` (config fragment, select fragment with overrides, and a template child mart).

### Model Wizard

- **Attach config fragments in Additional Fields** when the project defines `kind: "config"` fragments, and **add select fragments** from the Data Modeling column panel. Duplicate output column names are highlighted on the Columns step and block advancing the wizard until you remove one source.
- **Create or edit template children** from Basic Information (template + `with` parameters). The editor works on the merged model; save runs `diffAgainstTemplate` so only deltas stay on disk.

### Local Trino & Lightdash

- **Persistent Iceberg `development` catalog via Docker Compose.** Start a local Trino 484 + Postgres Iceberg JDBC catalog with `docker compose -f docs/setup/trino/docker-compose.yml up -d` so partitioned models build and table data survives container restarts. **DJ: Start Lightdash Preview** also automatically detects `profiles.yml` inside a dbt project subdirectory when `dj.lightdashProfilesPath` is unset.
- **Project slugs in Dashboards as Code.** The Download and Upload tabs accept a Lightdash project slug as well as a UUID. Restricted-project rules in `dj.lightdash.restrictedProjects` apply to the project a slug resolves to.

### Query drafts

- **Fixed Convert to DJ Model from the right-click menu.** Cursor opens a new chat with the prompt prefilled. Claude copies the prompt to your clipboard to paste, as does Cursor when the prompt is too long to prefill.

### Query Control Center

- **Live queries list newest first.** The Live tab orders active queries from most recent to oldest, so the list stays in a consistent order across auto-refresh.

### Materialization defaults

- **Incremental models default to `delete+insert`.** Models that set `materialization: "incremental"` without a `strategy` now use `delete+insert` instead of `overwrite_existing_partitions`, which needs a custom dbt macro. To keep the old behavior, set `dj.materialization.defaultIncrementalStrategy` to `overwrite_existing_partitions` or set `materialization.strategy` on each model. Re-sync to regenerate existing SQL.

## 2.5.1

- **Generated runtime files no longer block `git pull` or branch switches.** `_trino_io.py`, `_config.py`, `_model_tasks.py`, and the `dags/_ext_/` etl helper bundle open read-only in the editor (`files.readonlyInclude`) instead of being reverted on disk, so git can update them. DJ stamps each with a `# dj-generated:` version header, regenerates only outdated or hand-edited copies, never downgrades files from a newer DJ, and adds `eol=lf linguist-generated=true` entries to `.gitattributes`.

## 2.5.0

### Python models

- **MWAA worker is the default compute.** New `.python.json` files omit `compute` (Create Python Model defaults to Airflow worker). Set `"compute": "kpo"` and optional `kpo_size` to run on Kubernetes; pod presets remain in `dags/_ext_/kpo_sizes.yml`.
- **Airflow-aligned defaults for `depends_on` upstream inference.** When DJ auto-fills trino `upstream_sources` from `depends_on`, catalog and schema resolve from `dj.pythonModel.catalogName` / `dj.pythonModel.databaseName` (mirrors Airflow Variables `dj_python_model_catalog_name` and `dj_python_model_database_name`), KPO env vars, then `glue` and `python_source` — not hardcoded org catalogs.
- **KPO and python models use the same Trino Variables as source ETL.** Regenerated `python_models/_trino_io.py` and KPO pod env read `dj_etl_trino_host`, `dj_etl_trino_user`, and `dj_etl_trino_password` instead of legacy `opus-etl-*` names.

### Model Wizard

- **Create and edit models with `materialization` instead of deprecated top-level fields.** The wizard writes `materialization` (string or nested strategy/partitions) rather than `materialized`, `incremental_strategy`, and `partitioned_by`. Saving an edit removes those legacy keys from the file. jaffle_shop examples use the new shape.

### Agent / CLI

- **CLI request examples in every workspace.** Sample request files are copied to `.dj/examples/` on activation, so `dj <operation> --help` and the agent skills point at files that exist in your project.

### Framework

- **Dynamic Lightdash custom granularities and expanded time intervals.** Custom time granularities defined in `lightdash.config.yml` (under `custom_granularities`) are dynamically discovered and loaded into model schemas and editor autocomplete. Built-in time intervals also now include `MINUTE`, `SECOND`, and `MILLISECOND`.

### Documentation

- **Single `jaffle_shop` example project.** Consolidates the two duplicate example dbt projects into one at `docs/examples/jaffle_shop`, which now includes the Lightdash examples. Docs, links, and the example walkthroughs point at this single project.

## 2.4.0

### Agent / CLI

- **DJ CLI for AI agents (`.dj/bin/dj`).** When VS Code is running with DJ active, a token-authenticated CLI lets an agent drive the same operations as the UI — discover and explore models, preview/create/update/sync `.model.json` files, trace lineage, and compile or run dbt — without opening VS Code. Run `dj <operation> --help` for syntax and examples.
- **Safer, self-documenting commands.** Commands validate their input and fail with copy-paste hints and example files; `dj <operation> --help` and the command reference under `docs/cli_commands/` list every operation.
- **CLI-first agent skills.** The `dj-cli`, `dj-create-new-model`, `dj-pr-preflight`, and `dj-run-dbt` skills route agents through the CLI first — requiring model/lineage discovery before searching the repo, and explicit confirmation before any warehouse read or `dbt.run`.

### Agent skills

- **Python-model project defaults.** The python-model skills read org-specific catalog, schema, and migration rules from a per-project `project-defaults.md` (under `.agents/project/skills/<skill>/`) that survives a skills Refresh, so you customize defaults without forking the shipped skills. Copy a starter from `templates/_agents-project/skills/`.
- **Migrate skill supports legacy `.py` ETL** as well as `.ipynb`, with workspace-aware hand-written vs `cells` authoring. Org-specific catalog, schema, and migration rules belong in project defaults, not forked `dj-*` skills.
- **`dj-create-new-model` phased DJ CLI workflow.** The skill documents discover (`dbt.*`, full `trino.*` chain, lineage), preview/create, then compile, compiled SQL, model preview, and optional read-only `query.execute` on upstream sources — without using `dbt.run` from the create path.
- **DJ CLI authoring payload docs and validation.** `dj-cli` and `docs/cli_commands/command-reference.md` document flat `model.create` vs wrapped `modelJson` for preview/exists/update/cte-analysis; repo examples under `examples/model-*.request.json`. The CLI returns actionable errors when `modelJson` or `originalModelPath` is missing instead of opaque handler failures.

### Security

- **Dependency upgrades for Snyk findings.** Bumps `fast-uri` and `brace-expansion` to patched versions that address reported URI-parsing, ReDoS, and uncontrolled-recursion vulnerabilities.

## 2.3.0

### Framework

- **Force extra dbt model dependencies with `depends_on`.** On any `.model.json`, set `"depends_on": ["processed_orders", ...]` to emit `--depends_on: {{ ref('...') }}` comments in generated SQL so dbt can discover refs that are otherwise hidden at parse time (for example inside `{% if execute %}`).

## 2.2.1

### Security

- **Dependency upgrades for Snyk findings.** Bumps `react-router`, `glob`, and `ajv`/`fast-uri` to patched versions that address reported CSRF, brace-expansion, and URI-parsing vulnerabilities.

### UX improvements

- **Fix: Model Lineage opens the correct view on first use.** Opening Model Lineage from a model `.sql`, `.model.json`, or `.yml` file (context menu, editor title, or `Cmd+Shift+L`) now shows the model lineage graph in Data Explorer instead of Column Lineage the first time the panel opens.

### Agent skills

- **New `dj-migrate-notebook-to-pymodel`, `dj-verify-pymodel-parity`, and `dj-document-pymodels` skills.** Migrate a legacy Jupyter notebook into a python model with migration plan, generate Trino SQL to verify a python model's output table matches a legacy table, and generate/refresh a topic-level README for a `python_models/<group>/<topic>/` folder — rounding out the python model lifecycle alongside `dj-create-python-model` and `dj-review-python-model`.

## 2.2.0

### Create Source UX Improvements

- Retain context so create source panel doesn't re init on tab switch.
- Make select dropdowns virtualized to improve page perf.
- Bug fixes with parsing trino output.

### DBT Run UX improvements

- **Defer works with any run scope.** In `DJ: Run Model`, enabling Defer no longer locks you to modified models — combine it with single model, multi-model, or full project.
- **Favor State with Defer.** When Defer is on, toggle Favor State to add `--favor-state` so deferred (state) versions win over local ones for overlapping nodes.

## 2.1.1

### Airflow

- **source_etl uses a Python-aware template only when Python models exist.** When `dj.airflowGenerateDags` is enabled, DJ always writes a single `source_etl.py` DAG (`dag_id` `source_etl`). Without Python models it copies the no-Python `source_etl.py` template;

## 2.1.0

### Agent skills

- **New `dj-govern-model` skill.** Runs a read-only governance audit across a model, folder, dependency tree, or the whole workspace — ownership, PII / classification / compliance tagging, registered-group conformance, and prod-write posture — and points you to the skill that fixes each gap. Try _"Which models in the finance group have no owner?"_
- **New `dj-create-source` skill.** Registers a raw Trino table as a DJ source by reading its exact column types from the warehouse, so a model that reads a not-yet-defined `catalog.schema.table` builds instead of failing. Authoring skills detect the missing source and offer to create it, or run the `DJ: Create Source` command yourself.
- **New `dj-run-dbt`, `dj-run-trino`, and `dj-git-workflow` skills.** Compile and test models, run read-only Trino queries, and commit your `.model.json` sources together with their generated SQL/YAML — activating the right Python environment and keeping warehouse writes behind explicit confirmation.
- **Skills confirm the target and stay read-only by default.** Creating or converting a model asks which dbt project to use, requires the `group` to be registered in `models/groups.yml`, and offers optional `owner` / `pii` / `classification` / `compliance` tags (skip them and nothing is written). Anything that writes to the warehouse or production always needs your explicit confirmation.
- **Model creation builds missing upstreams and defaults BI work to marts.** A dashboard or metrics request scaffolds a mart and offers to build any missing staging / intermediate / source layers upstream-first, then reminds you to re-sync so the new columns resolve.
- **Leaner agent context.** The generated `.agents/dj/AGENTS.md` is now a slim hub, with deep reference material split into on-demand files under `.agents/dj/reference/` that skills open only when needed.

### UX improvements

- **Data Modeling dropdowns scale with zoom.** Single- and multi-select menus in the visual editor now size their text to the zoom level so it matches the node, and truncated labels show the full value on hover.
- **Monochrome sidebar icon.** Switched the Activity Bar icon to a monochrome SVG so it remains visible across light, dark, and high-contrast themes in remote workspaces.

### Documentation

- **New [Agent Skills](docs/AGENT_SKILLS.md) guide** — catalogs every DJ agent skill and when to reach for it.

## 2.0.2

- **Python model run tracking in Airflow.** DJ-generated `etl_helper.py` records each python model run (success, error, skipped, upstream_failed) to a Trino meta table configured via `run_tracking` (`catalog`, `schema`, and `table` are required in the `dj_python_source_config` Airflow Variable). Mapped tasks reconcile failures that occur before model code runs, and expose helpers your DAG can call for end-of-run reconciliation and `[Python Models]` failure email summaries.

## 2.0.1

- **Python-model mapped Airflow tasks use default map indices.** Mapped task instances no longer label themselves with the model id in the Airflow UI (`etl_helper.py` for 2.7 and 2.10).

## 2.0.0

### DJ Python Model

Bring Python-based transformations into DJ as first-class models — with full lineage, DAG integration, and a unified developer experience alongside your dbt models.

- **Create Python models from the wizard.** Fill in name, group, topic, and select a DAG, and DJ scaffolds a `.python.json` config, a `.python.py` module with ETL boilerplate (`extract` / `transform_and_load` / `cleanup` / `run_etl`), and — when notebook support is enabled — a companion `.python.ipynb`.
- **Automatic DAG creation and attachment.** Create a new DAG or map the model onto an existing one from the same wizard; selecting a DAG injects `register_python_model_tasks` so the model runs ahead of dbt sources with no manual DAG editing.
- **Notebook-backed development.** `.python.py` stays the single source of truth for code, with jupytext-style cell markers so you can iterate in a Jupyter notebook (`.python.ipynb`) alongside the module.
- **DJ-generated shared runtime files.** `_trino_io.py` (Trino connection + DML/DDL helpers like `overwrite_partition` and `merge`), `_config.py` (per-model config and Iceberg table properties), and `_model_tasks.py` (dependency-ordered task batching, shared with the Airflow `etl_helper.py`) are generated and kept in sync — never hand-edited.
- **Guardrails against destructive SQL.** DROP, DELETE, and TRUNCATE statements written inside Python model code are flagged in the Problems tab so you can catch them before committing or running.
- **Lineage from Iceberg upstream, all the way through.** Python models write their metadata as Iceberg table properties; the Data Explorer reads those properties to render Python model nodes upstream of their dbt sources, plus each model's own upstream Iceberg tables — so lineage traces cleanly from raw source through Python transformation into your dbt DAG.
- **New `dj-create-python-model` and `dj-review-python-model` agent skills** for scaffolding and reviewing Python models through your AI assistant.

### Enhancements

- **`dj.lightdash.defaultSortedByColumnCaseSensitive`** (default: `false`) — when `true`, columns listed in a model's `materialization.sorted_by` get `case_sensitive: true` in generated YAML so Lightdash doesn't wrap them in `UPPER()`, preserving Trino predicate pushdown. Per-column `lightdash.case_sensitive` overrides still apply.
- **Bulk-exclude framework-column warning respects coarsened datetime.** When a model or CTE coarsens `datetime` (e.g. `interval: "day"` or `from.rollup`), finer partition grains are already omitted, so excluding them in an `all_from_model` / `dims_from_model` does not raise a Problems-tab warning. The warning also stays quiet when the dedicated exclude flag is already set.

## 1.10.1

- **Fixed a command-injection vulnerability when opening a dbt project.** Trino CLI queries no longer run through a shell, the project name and `vars.etl_schema` read from `dbt_project.yml` are validated, and catalog/schema/table names are safely quoted, so a crafted project file can no longer execute arbitrary commands. The automatic source lookup on open is also skipped in Restricted Mode (untrusted) workspaces.
- **Improved Windows compatibility.** dbt, Trino, Lightdash, and git commands now resolve without relying on a shell (including `.cmd` / `.bat` shims), and Python virtual environments set via `dj.pythonVenvPath` activate using the Windows `Scripts` layout.

## 1.10.0

- **Exclude specific portal partition columns.** `exclude_portal_partition_columns` now accepts an array of column names, not just the boolean, so a model or CTE can drop any subset of its monthly / daily / hourly partition grains instead of all-or-nothing. Set it in the `.model.json`, the model wizard's Exclude Partition Columns picker, or the CTE side-panel; an array overrides `exclude_framework_artifacts` at the same scope.
- **Framework-artifact excludes now in the model wizard, with guidance.** The Additional Fields → Column Excludes step surfaces the full set of opt-outs — datetime, portal source count, partition columns, and the date / daily WHERE filters — each with a tooltip on when it's safe to drop and how it affects query cost. The CTE side-panel's exclude controls gain the same tooltips.
- **Warns when a bulk `exclude` can't drop a framework column.** Naming `datetime`, a `portal_partition_*` grain, or `portal_source_count` in an `all_from_model` / `dims_from_model` (or CTE) `exclude` raises a Problems-tab warning pointing to the matching flag (`exclude_datetime`, `exclude_portal_partition_columns`, `exclude_portal_source_count`), since the framework re-injects those columns and the bulk exclude alone has no effect. Re-adding the column as a named select in the same list — the replace pattern for re-graining `datetime` — is recognized and does not warn.

## 1.9.0

### Agent skills

- **Build and edit Lightdash charts and dashboards through your AI assistant.** With `dj.codingAgent` enabled, the new `dj-create-lightdash-yaml` skill scaffolds and uploads chart/dashboard YAML for a deployed explore — resolving exact field IDs, honoring required filters, and confirming which project to target so prod isn't changed by mistake. The companion `dj-edit-lightdash-yaml` skill clarifies which filter edits are safe in place versus which need a real field ID.
- **Scaffold marts that back a Lightdash dashboard.** The `dj-create-new-model` skill now bundles mart-to-Lightdash recipes — default dashboard time windows (`lightdash.table.required_filters`), summable metrics on passthrough marts, and which framework-column exclude flag keeps your date dimension intact. All three skills treat the model's `.model.json` as the single source of truth for required filters.

### Materialization

- **Bucket and sort incremental tables.** Add `bucket` and `sorted_by` to a model's `materialization` to control how large incremental tables are bucketed and sorted on disk for faster reads. DJ generates the correct table properties for your storage format (Iceberg, Hive/Glue, or Delta Lake) and flags combinations a format can't support — such as bucketing on Delta Lake or uneven bucket counts on Hive — in the Problems tab.

### Lightdash reverse lineage

- **Trace a Lightdash dashboard or chart back to its dbt models.** The Data Explorer panel gains a **Lightdash** view — open it from the panel sidebar, the `DJ: Lightdash — Reverse Lineage` command, or a dashboard/chart node in the lineage graph — where you pick an asset, see the `mart_*` model(s) it depends on, and keep expanding upstream. Each model node can view columns, compile, or run a preview.
- **An asset picker built for large projects.** Searchable and filterable (**All / Dashboards / Charts / Standalone**), and responsive across thousands of charts and dashboards. Each entry shows a kind badge and, for charts, the dashboard(s) it belongs to (or **Standalone**); selecting a chart also shows its parent dashboard(s) in the graph.
- **Helpful states.** Flags referenced models missing from the project and shows a download banner when no Lightdash content is present. When the dbt manifest isn't parsed, it points you to run `dbt parse`, then **Refresh Projects** to re-read it. A toolbar label names the folder it reads from (`dj.lightdash.dashboardsAsCodePath`); **Refresh** re-reads that folder to pick up assets you've downloaded or removed.
- **More reliable model resolution** for Lightdash charts that don't name an explore, fixing both the forward and reverse Lightdash lineage.

### Dashboards as Code

- **One project per download folder.** Downloading a different Lightdash project into a folder that already holds one prompts you to **Replace** the existing files or **Cancel** and pick another **Save to Path**, so a folder's YAML always reflects a single project.
- **Visible progress in the post-upload prompt.** After an upload, the prompt streams the `lightdash download` output inline as it refreshes, and offers two clear choices: **Refresh from Lightdash** (pulls back exactly the charts and dashboards you just uploaded, or the whole project if you uploaded everything) or **Close** to keep your local files as-is.

### Bug fixes

- **`DJ: Jump to YAML` works again.** The command and its `Cmd+Shift+Y` shortcut now open the generated `.yml`; a command-ID mismatch had left both failing with "command not found".
- **Removed dead Command Palette entries.** `DJ: Defer Run` and `DJ: Run Model Lineage` no longer appear — they were never wired up and errored when invoked. Deferred runs are configured via the Defer option inside `DJ: Run Model`.

## 1.8.0

- **Author CTEs visually in the Model Wizard.** Models that compile to `WITH ... SELECT ...` open with a draggable CTE list above the SELECT step. Click a CTE to edit its source, columns, filters, and framework artifact overrides in a side panel; the wizard validates the model as you type and surfaces any CTE errors before the Next step.

### Dashboards as Code

- **New `dj.lightdash.restrictedProjects` setting** — flag Lightdash project UUIDs as `block` (the Upload tab refuses with an inline error) or `warn` (upload proceeds only after a confirmation dialog).
- **`Add path to .gitignore` now defaults to on**, overridable via the new `dj.lightdash.defaultAddPathToGitignore` setting (`false` keeps it opt-in). The written entry is now root-anchored (e.g. `/lightdash/`) so a same-named directory nested elsewhere isn't ignored.

### Trino Query Control Center

- **New Query Control Center (`DJ: Query Control Center`)** — a master-detail panel that replaces the Query View for inspecting and triaging Trino queries. A **Live** tab (queries from your active coordinator, or the local Trino CLI when no profile is set, with a "dbt runs only" filter) and a **History** tab both support search, state, and user/source filtering. Selecting a query shows its summary, stage tree, slowest operators, failure details, and SQL, plus **Jump to Model** (opens the matching `.model.json`) and **Analyze with AI**, which saves sanitized JSON under `.dj/diagnostics/` so analyzed queries reopen even after the coordinator evicts them (~15 min).
- **Named Trino connection profiles.** `dj.trino.profiles` and `dj.trino.activeProfile` define coordinator profiles (dev / staging / prod) you switch from the panel or `DJ: Select Trino Connection Profile...`. Each profile resolves its secret at request time from VS Code SecretStorage (set via `DJ: Set Trino Credentials...`), an environment variable, a password file, or your `~/.dbt/profiles.yml` — never plain text in settings — and the panel shows a coordinator status indicator with one-click refresh for expired tokens.
- **New `dj-trino-analyzer` agent skill** (`.agents/skills/dj-trino-analyzer/SKILL.md`, written when `dj.codingAgent` is on) gives a coding agent operator-level heuristics for diagnosing slow or failed Trino queries from the sanitized JSON, plus a bundled Trino QueryInfo field reference (`references/`, verified against the Trino 479 source) for deep dives into the raw `.dj/diagnostics/<id>.full.json` — schema tables, enum gotchas, and ready-to-paste jq recipes. The sanitizer doubles as a tool firewall: payloads containing row data are rejected before they reach disk, so customer data never reaches an LLM prompt.

### Agent skills

- **`convert-sql-to-model` skill renamed to `dj-convert-sql-to-model`** so every DJ skill shares the `dj-` prefix. The stale `.agents/skills/convert-sql-to-model/` folder from earlier releases is removed automatically the next time skills are deployed.
- **Resolve git merge and rebase conflicts the DJ way through your AI assistant.** When `dj.codingAgent` is enabled, a new skill at `.agents/skills/dj-resolve-merge-conflicts/SKILL.md` teaches an IDE agent to merge only the `.model.json` / `.source.json` sources of truth and let the generated `.sql` / `.yml` regenerate instead of hand-merging them. When an incoming branch looks old or built on an older DJ schema, it flags the divergence and offers a guided port of just the models you need instead of a full merge.

### Bug fixes

- **YAML reserved tokens round-trip safely.** Values like `OFF`, `ON`, `YES`, `NO` (and lowercase variants) are now quoted on emit and tolerated on load, so `time_intervals: OFF` no longer turns into `false` in the manifest and crashes sync. Per-column meta failures also name the offending column.
- **Sync errors surface the real cause.** SQL/YML generation failures now show the underlying message instead of always pointing at `expr` syntax.
- **Removed the empty Column Lineage panel.** Column lineage lives in the Data Explorer's Column view; `DJ: Column Lineage` opens it as before.

## 1.7.1

### Iceberg write strategy update

- **Write strategy** — Iceberg incremental writes now use an event-date literal directly instead of creating and querying a temporary table, improving write performance

## 1.7.0

### Adhoc SQL Editor / Query Draft

- **Query Draft support** — Create ad-hoc SQL queries in `.dj/drafts/` for prototyping and testing without cluttering the project with temporary dbt models. Access via "Create New Query" in the Actions panel.
- **Query Results panel** — New dedicated panel in the Data Explorer view container for executing draft SQL queries directly against Trino and viewing results. Shows query results, execution time, and errors.
- **DJ: Run Query command** — Right-click on `.draft.sql` files and select "DJ: Run Query" to execute the SQL and view results in the Query Results panel. Only draft-specific commands (Run Query, Convert to DJ Model) appear in the context menu.
- **AI-assisted model conversion** — Right-click on `.draft.sql` files to convert them to DJ models using your preferred AI assistant (Copilot, Cursor, or Claude). The extension detects available assistants and shows relevant options.
- **New `convert-sql-to-model` skill** — AI skill file that guides assistants through the SQL-to-model conversion process, analyzing query patterns and creating properly structured `.model.json` files.

## 1.6.0

### Agent Skills

- **Create Python ETL models through your AI assistant.** When `dj.codingAgent` is enabled, a new skill at `.agents/skills/dj-create-python-model/SKILL.md` interactively guides an IDE agent through scaffolding a `.python.json` file — gathering model identity, DAG assignment, data source type, transformation needs, and output configuration. Follows a **SQL-first approach**: transformations and loading use Trino SQL (`INSERT INTO ... SELECT`, `CREATE TABLE AS SELECT`) wherever possible, with pandas DataFrames reserved only for external data ingestion and cases where SQL cannot express the logic. The agent proactively suggests performance optimizations — partitioning strategy, predicate pushdown, column pruning, write mode selection, and staging table cleanup. Includes a full reference of SQL-first transform/load patterns alongside DataFrame-only fallbacks for nested JSON flattening and ML preprocessing.
- **Migrate legacy ephemeral models into inline CTEs through your AI assistant.** When `dj.codingAgent` is enabled, a new skill at `.agents/skills/dj-migrate-ephemerals-to-ctes/SKILL.md` walks an IDE agent through finding ephemeral `.model.json` files, deciding which ones can safely fold into their downstream consumers, applying the rewrite, and prompting you before any deletion. Ephemerals carrying Lightdash metadata or staging models that read from sources are flagged as unsafe so nothing is silently lost. Lets you say "audit the ephemerals under the sales group and migrate the qualifying ones" to dissolve redundant intermediate layers in one pass.
- **Modernize legacy `.model.json` shapes through your AI assistant.** When `dj.codingAgent` is enabled, a new skill at `.agents/skills/dj-review-and-refactor-model/SKILL.md` audits a single model file (or a folder, dependency tree, or the whole workspace) and renders every finding upfront in two buckets — safe rewrites the agent can apply confidently, and judgment calls where it gives you the context and lets you pick. Nothing is edited until you confirm. Lets you say "review this model and modernize whatever's safe" and get a confirmation-driven cleanup pass that round-trips your existing Lightdash metadata, AI hints, tags, and free-form `meta` keys.
- **Agent skills can bundle nested subdirectories.** A skill template's `references/`, `scripts/`, and `assets/` subdirectories are copied to `.agents/skills/<skill>/` alongside its `SKILL.md`, matching the [agentskills.io](https://agentskills.io) progressive-disclosure layout.

### Data Explorer — Lightdash lineage

- **Lightdash dashboards now show as downstream nodes for `mart_*` models** in the Data Explorer lineage graph. Each dashboard node lists its embedded charts in a popover, and saved charts that aren't part of any dashboard are bundled into a single **Standalone Charts** node per mart so the canvas stays tidy. Both nodes expose **Open YAML** (jump to the source file) and **Open in Lightdash** (deep link to the dashboard or chart in the Lightdash UI, when `LIGHTDASH_URL` and `LIGHTDASH_PROJECT` are set). Lineage is built locally from Dashboards-as-Code YAML under `dj.lightdash.dashboardsAsCodePath` and refreshes when the files change — no API calls, no extra `dbt` work.
- **New setting `dj.dataExplorer.showLightdashLineage`** (default `false`) and a matching **header toggle in the Data Explorer panel** opt into the Lightdash lineage layer, so projects that don't use Lightdash incur zero cost.
- **Empty-state CTA on the lineage graph** — when the toggle is on but no local content is found, an inline banner offers one-click access to **`Open Dashboards as Code`** to download the YAML and **`Refresh`** to rebuild the lineage.

### Dashboards as Code

- **Optional `.gitignore` helper on the Download tab** — new `Add path to .gitignore` checkbox (default off) idempotently appends the configured `dj.lightdash.dashboardsAsCodePath` to the workspace `.gitignore` before the download starts, so generated YAML stays out of version control. Entries land inside a short managed block (`# dj` … `# /dj`) so future DJ-managed paths can share the same region. Skips the write when the entry is already present and streams a single status line into the download log panel.

### Sync engine

- **Sync coalesces during bulk file changes** — large `git checkout`, `git pull`, `git restore .`, and other mass file operations now batch into a single sync run instead of triggering many partial syncs, preventing inconsistent intermediate state. Sync also detects `git rebase`, `git reset`, and fast-forward operations the same way it already handles `checkout` and `pull`.

## 1.5.0

### Lightdash

#### Dashboards as Code

- **Edit Lightdash charts and dashboards as YAML files directly in VS Code.** The new `DJ: Lightdash — Dashboards as Code` command opens a panel that pulls your saved charts and dashboards from a Lightdash project as YAML, lets you edit them with full schema-aware autocomplete and validation, and pushes the changes back — all without leaving the editor. The local folder is configurable via `dj.lightdash.dashboardsAsCodePath` (default `lightdash`).
- **Three tabs that match the workflow:** **Download** pulls the entire project or specific dashboards / charts (by slug, UUID, or URL); **Explorer** browses the downloaded YAML with a searchable file tree and a theme-aware preview that opens straight into the editor on `Edit`; **Upload** picks which files to push (or the whole project), with a post-upload prompt to refresh the just-uploaded files, refresh everything, clear locally, or keep as-is.
- **Targeted Lightdash projects.** A required Project UUID (production or preview) at the top of each tab keeps every download/upload pointed at the right project — useful when iterating against a preview project before promoting to production.
- **Schema validation comes for free.** When the Red Hat YAML extension is installed, the official Lightdash chart and dashboard schemas are auto-bound to your `charts/*.yml` / `dashboards/*.yml` files so you get inline errors, completions, and hover docs. The YAML extension is optional — opening the panel without it shows a one-time `Install / Not now / Don't ask again` prompt.
- **New `dj-edit-lightdash-yaml` agent skill.** When `dj.codingAgent` is enabled, a skill ships at `.agents/skills/dj-edit-lightdash-yaml/SKILL.md` that teaches AI assistants how to safely edit the downloaded YAML between Download and Upload (preserve `slug` / `version`, cross-check references to dbt models and chart slugs, keep diffs minimal, never invoke the CLI directly). Lets users say "tweak the filters on this dashboard" and get a correct, schema-aware change.

#### Default `sql_filter` for Lightdash tables

- **Project-wide default `sql_filter` for Lightdash tables.** New `dj.lightdash.defaultSqlFilter` setting applies a default filter to every Lightdash-exposed model that doesn't already declare its own. Per-model values still win (and `"sql_filter": null` explicitly opts a model out), and `dj.lightdash.defaultSqlFilterRequiredColumns` skips the default on models that don't have the columns the filter references — useful when the filter targets, say, a `tenant_id` that some models don't carry.

### Data Explorer

- **New Project Overview landing page** — Data Explorer now opens with a project summary instead of an empty canvas.
- **Source node enhancements** — clicking a source opens its `.source.json` (previously errored with "Model JSON file not found"), the query results tab is hidden for sources, and column lineage now navigates correctly from a source.

### Settings UX

- **One-click resync when settings that affect generated SQL change** — toggling `dj.lightdash.defaultSqlFilter`, `dj.lightdash.defaultSqlFilterRequiredColumns`, `dj.materialization.defaultIncrementalStrategy`, or `dj.aiHintTag` now shows a `Sync now / Later` notification so it's obvious the change requires regenerating SQL.

### Webview design system

- **New `web/DESIGN.md` reference** — a single source of truth for the colors, typography, spacing, and component tokens used across all DJ webviews (Model Wizard, Data Explorer, Dashboards-as-Code, etc.) with the corresponding CSS variables for all four themes (coder-dark, coder-light, web-dark, web-light). AI assistants and contributors building or modifying webview UIs can read this to stay consistent with the existing look and feel.

## 1.4.0

- **`from.rollup` is now supported inside individual CTE entries** — re-aggregate a CTE's source to a coarser time grain (`hour` / `day` / `month` / `year`) the same way `int_select_model` and `int_join_models` already do at the model level, but scoped to one stage of a multi-CTE pipeline. Supported on `from.model` and `from.cte` (not on `from.source` or `from.union`, both schema-rejected). A rollup CTE must declare an explicit `select` listing the dimensions to keep — rollup auto-truncates `datetime` and auto-wraps fact columns with their suffix aggregate, so the select is usually shorter than the manual `DATE_TRUNC` + `sum()` shape it replaces. The framework rewrites the CTE's `datetime` to `date_trunc(<interval>, datetime)`, drops finer-grain `portal_partition_*` columns, wraps fct columns with their suffix-agg (`revenue_sum` → `sum(revenue_sum) as revenue_sum`), and synthesizes `GROUP BY <dims>` when not authored. Chained rollups (CTE A → month, CTE B → year off A) work end-to-end. Wrapper SELECTs and downstream passthrough CTEs that reference an already-rolled-up `datetime` reference it directly without re-emitting `date_trunc(<same interval>, datetime)` on top. New validators reject `exclude_datetime` / `exclude_framework_artifacts: "all" | "columns"` paired with `from.rollup` at the same scope, reject a rollup CTE whose source is a sibling CTE that itself excludes datetime, and reject a rollup CTE that omits `select`. See `docs/models/CTE_PATTERNS.md`.
- **Framework columns flow through CTE chains** — `datetime`, `portal_partition_*`, and `portal_source_count` cascade through every `from: { cte }` hop (and into a main model with `from: { cte }`) by inheriting from the upstream CTE's registry, the same way `from: { model }` consumers inherit from the manifest. The exclude flags (`exclude_datetime`, `exclude_portal_partition_columns`, `exclude_portal_source_count`, `exclude_framework_artifacts`) are the per-CTE / per-model opt-out and follow the standard precedence: CTE individual > CTE combined > model individual > model combined > false. **Upgrade note:** models with a scalar `select` on top of a CTE chain will start producing additional `portal_partition_*` / `datetime` / `portal_source_count` columns in their generated SQL and YML on first sync after upgrade — audit the diff or set the matching exclude flag to keep the prior shape.
- **New `exclude_framework_artifacts` combined flag (model + CTE)** — single string-enum switch (`"all"` | `"columns"`) that bundles the framework-injection opt-outs into one knob. `"columns"` drops `datetime`, `portal_partition_*`, and `portal_source_count`; `"all"` additionally drops the auto `_ext_event_date_filter` WHERE clauses. Individual exclude flags at the same scope override per-column (e.g. `"exclude_framework_artifacts": "all"` paired with `"exclude_portal_source_count": false` keeps that one column). Resolution chain: CTE individual > CTE combined > model individual > model combined > false. Mutually exclusive with `from.rollup` when the resolved value implies excluding `datetime`. Surfaced in the Model Wizard's Column Excludes section alongside an `exclude_datetime` checkbox.
- **New `exclude_datetime` flag (model + CTE)** — opts out of `datetime` auto-injection. Mirrors the other harmonized exclude/include flags: same name on models and CTEs, with `CTE override > model value > false` inheritance. Orthogonal to `exclude_portal_partition_columns` — set both for pure-dimension or lookup models. Mutually exclusive with `from.rollup` at the same scope (model OR CTE) — the validator errors when both are set together.
- **`exclude_*` column flags are origin-aware** — `exclude_datetime`, `exclude_portal_partition_columns`, and `exclude_portal_source_count` (and the values inside `exclude_framework_artifacts` that imply them) only strip framework-auto-injected columns. A column named explicitly in `select` (scalar `name` or bulk `include`) is preserved; a column kept by bulk default (a column the bulk picked up because it wasn't in `exclude`) is not — the model-level flag still wins. Enables manual-rollup shapes that surface a computed expression as `datetime` while disabling the upstream auto-inject.
- **New partition-strategy sanity warning** — incremental models that resolve to `overwrite_existing_partitions` or `dj_iceberg_partition_overwrite` but emit no partition column now surface a warning in the Problems tab; both strategies silently no-op or fail at `dbt run` time without one. Typical triggers are `from: { union }` with a non-partition `select`, or `exclude_portal_partition_columns` / `exclude_framework_artifacts: "all" | "columns"` paired with no manual partition select. The heuristic walks `from: { cte }` chains and stays quiet whenever the chain terminates at a model/source head with no opt-out along any link, matching the runtime chain auto-inject. Suggested fixes: switch to a non-partition strategy (`delete+insert`, `merge`, `append`), expose a partition column (scalar/bulk `portal_partition_*` or `materialization.partitions`), or set `materialization: "ephemeral"`. Ignore if this is what you intend (e.g. partitioning is wired through a project-level dbt config the framework can't observe). Also flags names listed in `materialization.partitions` that don't appear in the model's `select` output — those are silently dropped from the dbt config otherwise, leaving the table unpartitioned. Rollup models are unaffected — `from.rollup` carries the partition through, and the `exclude_*` combination that would otherwise mask it is already blocked by the rollup-conflict error.
- **Schema-level deprecation hints on legacy materialization fields** — top-level `materialized`, `partitioned_by`, and `incremental_strategy` now carry `deprecated: true` and a migration description pointing at the equivalent under `materialization` (which accepts the same string shorthand plus the structured object form for `format` / `partitions` / `strategy`). `incremental_strategy` uses a thin wrapper schema (`model.incremental_strategy.deprecated.schema.json`) so the hint applies only to the deprecated top-level position, not to `materialization.strategy` which reuses the same shape. Surfaces in IntelliSense / hover for any consumer that binds these schemas (including the regenerated TypeScript types). No runtime warning — the fields keep working at SQL emit time, so existing models stay quiet on sync.
- **More reliable sync after branch switches and on newly-added models** — `git checkout` and `git pull` are now correctly detected and trigger a full re-sync, and the sync engine automatically refreshes the dbt manifest when a model being synced isn't in it yet. Models that arrive via branch switch, scaffold, or file copy now generate against an up-to-date manifest on the first sync.
- **Custom `meta` Keys** - Add any user-defined keys to `meta` on models, columns, sources, and source tables (e.g. `owner`, `pii`, `freshness_sla`, `owner_slack`). They flow through to the generated YAML verbatim.
- **Column `meta` Inheritance** - Column `meta` is inherited downstream through clean passthrough selects; `expr`-based selects do not inherit. Model-level `meta` is not inherited — each model declares its own.
- **Framework-owned `meta` Keys** - A handful of key names are framework-owned (e.g. `type`, `dimension`, `metrics`, `case_sensitive`). Using these under `meta` now surfaces a **Warning in the Problems tab** pointing to the canonical field (such as `lightdash.dimension`), so you don't have to diff the generated YAML to figure out why a value got overwritten.
- **Source Column Lightdash Propagation** - `dimension` and `case_sensitive` declared on a source column now flow to downstream staging models for plain passthrough selects and `all_from_source`. Other Lightdash sub-keys (`metrics`, `metrics_merge`) remain model-local. Per-key overrides at the model level still win.

## 1.3.8

- Renamed VS Code Marketplace extension ID from `workday.dj-framework` to `workday.dj`.
- Added Visual Studio Marketplace badges and Marketplace install instructions to the README; Marketplace is now the recommended install path with the GitHub Releases VSIX as a fallback.

## 1.3.7

### Naming alignment

- Renamed framework to **DJ (Data JSON) Framework** to better reflect its JSON-first, schema-driven approach
- Updated repository URL from `Workday/vscode-dbt-json` to `Workday/dj`

## 1.3.6

- **CTE exclude/include flags now mirror their main-model counterparts and inherit from the model** — a CTE accepts `exclude_date_filter`, `exclude_daily_filter`, `exclude_portal_partition_columns`, `exclude_portal_source_count`, and `include_full_month` with the same semantics as the corresponding main-model flags. Resolution is uniform: CTE override > model value > false. Set `exclude_portal_partition_columns: true` on the model to skip partition auto-injection in every CTE without per-CTE repetition; set it on a single CTE to override only that CTE.
- **New `dj_iceberg_partition_overwrite` incremental strategy** — drops and rewrites only the partitions present in the new slice on Iceberg tables. Shipped by DJ (no consumer macro required) and selectable from the Model Wizard. Requires Iceberg format on the target table; DJ flags non-Iceberg use directly in the Problems tab and points you to `delete+insert` instead.

## 1.3.5

- **`unique_key` no longer emitted for `overwrite_existing_partitions`** — this strategy requires a custom dbt macro in your project (typically `get_incremental_overwrite_existing_partitions_sql`); the DJ extension does not ship it and dbt-trino does not provide it natively. If your project does not define the macro, switch to `{ "type": "delete+insert" }` — it auto-derives `unique_key` from partition columns.
- **`dj.lightdash.defaultPartitionColumnCaseSensitive`** (default: `false`) — when `true`, partition columns in generated YAML get `meta.dimension.case_sensitive: true`. This stops Lightdash from wrapping them in `UPPER()` in queries, preserving Trino predicate pushdown on partitioned tables. Per-model and per-column `lightdash.case_sensitive` overrides in `.model.json` continue to apply.
- **Aggregation Validator Enhancements** — Validation issues are now flagged as Warnings rather than errors, allowing you to generate SQL and iterate even if columns are un-aggregated. The validator now ignores constant values (e.g., 0, null, 'foo') and Jinja/dbt macros that it cannot introspect. Specific messages added to guide on partition-column alignment for window functions, replacing generic aggregation errors.

## 1.3.4

- Partition columns automatically emit `case_sensitive: true` in YAML meta so Lightdash does not wrap them in `UPPER()`, preserving predicate pushdown

## 1.3.3

### Incremental strategies

- **All four dbt-trino strategies are now settable per model** — `append`, `delete+insert`, `merge`, and `overwrite_existing_partitions` via `materialization.strategy.type` and the Model Wizard. Previously only `delete+insert` and `merge` were expressible per model.
- **Hover-time warnings on strategies with prerequisites** — `merge` flags that it requires Iceberg format on the target table, and `overwrite_existing_partitions` flags that it requires a custom dbt macro in your project; both direct you to `delete+insert` when the prerequisite isn't met.
- **`unique_key` auto-derived from partition columns for `overwrite_existing_partitions`** — matches the existing `delete+insert` behavior, so partitioned incremental models no longer need to spell out their partition column as `unique_key` by hand.
- **`dj.materialization.defaultIncrementalStrategy` now accepts `append`** — alongside the existing values. The factory default is still `overwrite_existing_partitions` and is planned to move to `delete+insert` in a future release.

### CTE fixes

- **CTE aggregation fixes** — `agg: hll` / `tdigest` / `count` now emit valid kernels (`hll()` was previously a nonexistent function), `{name:"datetime", interval}` actually truncates to the requested grain, `group_by: "dims"` groups by the derived expression instead of the alias, and downstream re-aggregations reference the CTE output alias (e.g. `sum(thread_gb_hours_sum)`) instead of leaking the original `expr`. `agg` over an already-suffixed column (like `{ name: "portal_source_count", agg: "count" }` or `{ name: "x_hll", agg: "hll" }`) keeps the bare name and uses the merge kernel; set `override_suffix_agg: true` to force a fresh aggregation.
- **Correct CTE YAML and audit columns** — `data_type`, `description`, `meta.dimension` (including `hidden`), `exclude_from_group_by`, `override_suffix_agg`, and `lightdash.case_sensitive` now flow through CTEs into downstream `dims_from_cte` / `fcts_from_cte` consumers. `datetime`, `portal_partition_*`, and `portal_source_count` auto-inject in CTEs whose `from` is a model, mirroring the main-model behavior (previously dropped by narrow `dims_from_model.include` lists). Columns are sorted alphabetically with partitions pushed to the bottom, matching main-model output.

### Incremental materialization

- **`unique_key` only defaults to columns the model actually produces** — monthly rollups correctly fall back to `portal_partition_monthly`; unpartitioned incremental models omit `unique_key` entirely.

### CTE authoring diagnostics

- **Stricter validation in the Problems tab** — rejects `lightdash.metrics` / `metrics_merge` on CTE selects (only main-model selects feed Lightdash), un-aggregated `fct` columns with a main-model `group_by` (would produce invalid Trino SQL), and warns on no-op outer layers. Errors now pin to the specific `select[]` item instead of line 1, and a broad set of Trino aggregate kernels (`sum`, `avg`, `any_value`, `arbitrary`, `merge(cast(... as hyperloglog|tdigest))`, `approx_*`, and any `*_agg` UDAF) is recognized inside `expr`.
- **New [CTE Patterns](docs/models/CTE_PATTERNS.md) guide** documents inline CTEs, aggregation boundaries, and auto-injection rules.

## 1.3.2

### Airflow ETL Improvements

- **Automatic dbt retry for transient failures** — `dbt_build` now performs an immediate `dbt retry` when model failures are not known to be permanent (compilation errors, missing columns, permission denied, etc.), reducing flaky DAG failures from transient Trino errors
- **Multi-model test tracking** — tests that reference multiple models (e.g. relationships tests) now record separate entries per dependent model in `dbt_test_dates`, with the MERGE key expanded to `(test_id, model_id, event_date)` for accurate per-model test tracking
- **Robust test result parsing** — `parse_dbt_results` now gracefully falls back to `depends_on.nodes` when `attached_node` is unavailable, and skips tests with no model association instead of writing null model IDs

## 1.3.1

### CTE Partition Filters

- **Automatic partition filters for CTEs** — CTEs that reference upstream models via `from.model` now automatically receive `_ext_event_date_filter` partition predicates, and models that read from CTEs (`from.cte`) also get partition filters by resolving the CTE chain to its root model or source. This makes CTE-based models consistent with ephemeral model chains.
- **CTE-level `exclude_date_filter`** — individual CTEs can opt out of automatic partition filters by setting `"exclude_date_filter": true`, independent of the parent model's setting

## 1.3.0

### Catalog-Agnostic Storage Support

- **Iceberg and Glue/Polaris support** — new `storage_type`, `etl_schema`, and `project_catalog` variables in `dbt_project.yml` enable catalog-agnostic SQL generation across Delta Lake, Iceberg, Hive, and Glue/Polaris
- **Storage-type-aware partitioning** — incremental models automatically use the correct format (`partitioned_by` vs `partition_by`) based on storage type

### Materialization Shorthand

- Simplified syntax for materialization, use `"materialization": "incremental" | "ephemeral"` instead of the full object definition.
- New `dj.materialization.defaultIncrementalStrategy` setting to define global default for incremental materialization shorthand. Can be overridden per model via `materialization.strategy`.
- Enabled strategy field in Model Wizard for incremental models.

### CTE Bulk Select: Exclude/Include Filters and Type Inheritance

- **`exclude`/`include` support for CTE bulk selects** — `all_from_cte`, `dims_from_cte`, and `fcts_from_cte` directives now accept `exclude` and `include` arrays to filter which columns are selected from a CTE, matching the existing support for model-level bulk selects
- **Column type inheritance in CTEs** — when a CTE selects columns as plain strings (e.g. `"select": ["col_a", "col_b"]`), the dim/fct type is now inherited from the parent model or CTE instead of defaulting all columns to `dim`. This ensures `dims_from_cte` and `fcts_from_cte` correctly filter by column type in CTE-to-CTE chains
- **CTE column reference validation** — invalid column names in `exclude`/`include` arrays are now reported as errors in the VS Code Problems tab with the list of available columns, without blocking the sync workflow
- **Column lineage accuracy** — lineage tracing now respects dims/fcts type filters when resolving CTE bulk directives, preventing `fct` columns from appearing in `dims_from_cte` lineage traces (and vice versa)

### CTE group_by Validation for Computed Columns

- **Reject string aliases for computed columns in CTE `group_by`** — using bare string aliases like `["month"]` when `month` is defined with an `expr` (e.g. `DATE_TRUNC('MONTH', col)`) now produces a validation error in the Problems tab instead of silently generating invalid SQL that fails at Trino runtime
- **Recommended pattern documented** — `[{ "type": "dims" }]` is now documented as the recommended `group_by` pattern inside CTEs, automatically resolving computed expressions

### Enhancements

- Support `"dims"` as a top-level string value for `group_by`, equivalent to `[{ "type": "dims" }]`.
- Support `"dims"` as a string value for join `on`, automatically joining on all shared dimension columns.
- Update source and table freshness configuration:
  - Source-level freshness now accepts a config object or null (disables checks for the entire source).
  - Table-level optional freshness property (set to null to disable per-table).
  - Table-level optional `loaded_at_field` to allow overriding the timestamp field.

## 1.2.1

- AGENTS.md and skill files now written to `.agents/dj/` and `.agents/skills/` respectively, instead of `.dj/`

## 1.2.0

### Inline Subquery Support

- **Nested subqueries in WHERE, HAVING, and JOIN ON conditions** — define inline subqueries directly in model JSON with support for 10 operators: `IN`, `NOT IN`, `EXISTS`, `NOT EXISTS`, `=`, `!=`, `>`, `>=`, `<`, `<=`
- **Subquery data sources** — reference models, sources, or CTEs as the subquery's FROM clause, with optional inner WHERE filtering
- **Visual SubqueryEditor** — new reusable UI component with searchable dropdowns for model/source/CTE selection, operator picker, and collapsible layout
- **JOIN ON subqueries** — subquery conditions alongside column and expression conditions in join definitions
- **Schema validation** — new `model.subquery.schema.json` with `$ref` integration into WHERE, HAVING, and JOIN schemas

### Enhancements

- Improved JOIN node headers with `override_alias` support and cleaner layout
- Added a `from.rollup` property to `int_select_model` and `int_join_models`, enabling time-grain re-aggregation alongside explicit column selection and joins. This provides the functionality of `int_rollup_model` with greater control over dimensions and custom expressions.
- Added selective model execution for deferred runs. Users can now choose which modified models to include when running with `--defer`, instead of running all changed models.
- Refactored AI agent integration to use agent-agnostic skill files (Agent Skills open standard) instead of agent-specific prompts
- Removed unnecessary activation events for faster extension startup
- `dj.codingAgent` setting now accepts `boolean` (recommended) with legacy string values deprecated
- Updated AGENTS.md template and skill files with documentation for inline CTEs, subqueries, and `from.rollup`

### Fixes

- Fixed crash in JOIN ON processing when `on` is undefined (cross joins)
- Fixed schema compliance by omitting `on` property for cross joins in `buildJoinUpdate`
- Resolved an issue where column metadata (descriptions, tags, and partition configs) failed to propagate through CTEs
- Fix Data Explorer showing stale results when changing the selected model in Data Modeling; now auto-refreshes columns and clears previous query results on model change

## 1.1.0

- Added an optional case_sensitive field at the model and field levels for explicit overrides; global default is managed via Lightdash config
- Fixed: Filter out inherited Lightdash metrics that reference unavailable columns during YAML generation

## 1.0.1 (March 19, 2026)

- Added a confirmation dialog when creating a model to resume a saved draft or start fresh

## 1.0.0 (March 2026)

### Visual Data Modeling

- **Interactive Model Builder** - Node-based visual canvas for creating and editing models
  - 10+ node types: Select, Join, Union, Rollup, Lookback, GroupBy, Where, Column Selection, Column Configuration, Lightdash
  - Configure joins, select columns, add filters, and group data directly in the UI
  - Add custom columns with expressions, formulas, and SQL
  - Real-time validation and SQL preview
  - Instant preview of generated JSON, SQL, and YAML outputs with syntax highlighting
  - Final preview with side-by-side or unified diff comparison
  - Model cloning to duplicate existing models
  - Identical output to JSON configuration
  - Seamless switching between visual and JSON editing
  - Source Model reference for aggregated columns in `int_select_model` and `int_lookback_model`
  - Aggregation support (`agg`, `aggs`) in join model types (`int_join_models`, `mart_join_models`) with `HAVING` clause for `mart_join_models`
  - Inline CTEs (Common Table Expressions) for `int_select_model`, `int_join_models`, `int_union_models`, `mart_select_model`, and `mart_join_models` — define lightweight SQL `WITH` clauses within model JSON, with CTE chaining, CTE joins, CTE unions, and lineage tracing
  - Seed CSV column reading when columns are not defined in the dbt manifest

### Interactive Learning

- **Tutorial System** - Two interactive modes accessible from Model Create wizard
  - "Play Tutorial" button - Guided walkthroughs with pre-filled data for Select, Join, Union, Rollup, and Lookback models
  - "Assist Me" button - Toggle contextual help and on-demand guidance while working
  - Accessed via help icon (?) in Model Create wizard header
  - Automatic navigation through wizard steps with highlighted UI elements

### Data Explorer & Lineage

- **Model Lineage Graph** - Improved visualization for large projects

  - Progressive node expansion to explore upstream/downstream dependencies
  - Visual indicators for model types with color-coded badges
  - Query and preview model data with configurable row limits
  - Sortable query results with data and SQL view modes
  - Compile model with real-time log streaming in dedicated panel
  - Auto-sync toggle - automatically updates when switching model files (toggle in toolbar)

- **Column-Level Lineage** - Column-level dependency tracing
  - Interactive DAG visualization to trace upstream/downstream column dependencies
  - Expression analysis (raw, passthrough, renamed, derived transformations)
  - Transformation tooltips show SQL expressions for derived columns
  - CSV export for single column or all columns in a model
  - Auto-refresh toggle - automatically updates when switching files (toggle in toolbar)

### Integration Enhancements

- **dbt Command Integration** - Run dbt directly from VS Code

  - Compile with `Cmd+Shift+C`
  - Execute dbt commands with multiple options (build, defer, full refresh, clean, deps, seed)
  - Run single model, multi-model, full project, or modified models with lineage tracking
  - Preview and copy generated commands with syntax highlighting

- **Lightdash Preview** - One-click BI dashboard previews

  - Manage multiple active previews with custom suffixes
  - Progress tracking with status updates
  - Enhanced Lightdash metadata configuration
  - AI hint support for semantic layer
  - Open previews in browser or copy links to clipboard
  - Inherited metrics filtering based on downstream column availability

- **Trino Integration** - Database execution and monitoring
  - Executes dbt models using Trino as query engine
  - Query monitoring view shows running queries from DJ operations
  - System monitoring (node status and cluster health)
  - Source introspection for automatic column detection when creating sources
  - Test connection command to verify Trino connectivity

### Developer Experience

- **Edit Drafts** - Non-destructive model editing

  - Edit models without affecting generated SQL/YAML
  - Save/discard draft changes
  - Draft management in sidebar view
  - Persistent form state stored in `.dj/state` subdirectory for draft model preservation

- **Run DBT Test** - Interactive webview for running dbt data tests

  - Model selection with git-changed model detection and manual selection
  - Smart test auto-detection based on model structure (joins, aggregates)
  - Bulk test configuration and per-model lineage controls (upstream/downstream)
  - Real-time test execution with streaming console output
  - Test status tracking and analytics summary (success/failure rates)
  - Configurable tests: `equal_row_count`, `equal_or_lower_row_count`, `no_null_aggregates`

- **First Launch** - Background checks and .gitignore prompt

  - Silent background checks for prerequisites (Trino CLI, Python venv, dbt)
  - .gitignore configuration prompt for `.dj/` folder

- **Settings Validation** - Instant feedback when configuring the extension

  - Real-time validation of Python venv path, Trino path, and dbt projects
  - Clear error messages if paths are invalid or missing
  - Helpful prompts to refresh projects or test connections

- **Enhanced Error Messages** - Clear, actionable validation errors

  - Model-type-specific error messages explain exactly what's wrong
  - Contextual suggestions for fixing common mistakes
  - Friendly error formatting instead of technical schema errors

- **Incremental Model Defaults** - Pre-configured hook values for incremental models

### 🤖 AI & Agent Support

- **AI Hints** - Natural language descriptions for semantic layer
  - Column-level AI hints
  - Model-level AI hints
  - Bulk AI hint updates
  - Integration with coding agents (Copilot, Claude, Cline)
  - Auto-generated `AGENTS.md` providing LLM context for dbt projects

### 🎨 UI/UX

- **Dark Mode Support** - Full dark mode theming across all features and UI components

### ⚡ Performance

- **Faster Extension Startup** - Extension loads more quickly when opening workspaces
- **Smoother File Switching** - Intelligent debouncing prevents lag when rapidly switching between files
- **Faster Sync Operations** - Smart caching skips regenerating unchanged SQL/YAML files

### Documentation

- New comprehensive guides: Visual Editor, Lineage, Integrations
- Enhanced tutorial with interactive modes
- Setup guide improvements
- GIF demonstrations for key features

---

## 0.1.0 (Initial release)

- Initial version of DJ (dbt-json) Framework extension
