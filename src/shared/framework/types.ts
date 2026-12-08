// Framework API type definitions and handlers
import type { ApiRequest, ApiResponse } from '@shared/api/types';
import type { SimilarModelScore } from '@shared/dbt/modelCatalogSearch';
import type {
  LightdashDimension,
  LightdashMetrics,
  LightdashTable,
} from '@shared/lightdash/types';
import type { SchemaColumnAgg } from '@shared/schema/types/column.agg.schema';
import type { SchemaColumnDataTests } from '@shared/schema/types/column.data_tests.schema';
import type { SchemaColumnDataType } from '@shared/schema/types/column.data_type.schema';
import type { SchemaLightdashMetric } from '@shared/schema/types/lightdash.metric.schema';
import type { SchemaModelCTE } from '@shared/schema/types/model.cte.schema';
import type { SchemaModelCTEs } from '@shared/schema/types/model.ctes.schema';
import type { SchemaModelExtends } from '@shared/schema/types/model.extends.schema';
import type { SchemaModelHaving } from '@shared/schema/types/model.having.schema';
import type { SchemaModelLightdash } from '@shared/schema/types/model.lightdash.schema';
import type { SchemaModelMaterialization } from '@shared/schema/types/model.materialization.schema';
import type { SchemaModelMaterialized } from '@shared/schema/types/model.materialized.schema';
import type {
  IncrementalStrategy,
  SchemaModel,
  SchemaModelSelectInterval,
} from '@shared/schema/types/model.schema';
import type { SchemaModelSelectCol } from '@shared/schema/types/model.select.col.schema';
import type { SchemaModelSelectColWithAgg } from '@shared/schema/types/model.select.col.with.agg.schema';
import type { SchemaModelSelectCTE } from '@shared/schema/types/model.select.cte.schema';
import type { SchemaModelSelectExpr } from '@shared/schema/types/model.select.expr.schema';
import type { SchemaModelSelectExprWithAgg } from '@shared/schema/types/model.select.expr.with.agg.schema';
import type { SchemaModelSelectModel } from '@shared/schema/types/model.select.model.schema';
import type { SchemaModelSelectModelWithAgg } from '@shared/schema/types/model.select.model.with.agg.schema';
import type { SchemaModelSelectSource } from '@shared/schema/types/model.select.source.schema';
import type { SchemaModelWhere } from '@shared/schema/types/model.where.schema';
import type { SchemaSourcePartition } from '@shared/schema/types/source.schema';
import type { SchemaSource } from '@shared/schema/types/source.schema';

export type PythonModelGroup = string;

export type PythonModelOutputType = 'iceberg' | 's3';

export type PythonModelWriteMode =
  | 'append'
  | 'overwrite'
  | 'overwrite_partitions';

export interface PythonModelOutputConfig {
  database?: string;
  schema?: string;
  table?: string;
  partition_by?: string[];
  write_mode?: PythonModelWriteMode;
}

export interface PythonModelCell {
  cell_type: 'markdown' | 'code' | 'raw';
  metadata?: Record<string, unknown>;
  source: string[] | string;
  outputs?: unknown[];
  execution_count?: number | null;
}

export type PythonModelCompute = 'kpo' | 'airflow';
export type PythonModelKpoSize = 'small' | 'medium' | 'large' | 'xlarge';

export interface KpoSizeSpec {
  cpu: string;
  memory: string;
  guidance: string;
}

export type PythonModelUpstreamSourceType = 'trino' | 'external';

export interface PythonModelUpstreamSource {
  type: PythonModelUpstreamSourceType;
  value: string;
}

export interface PythonModelConfig {
  name: string;
  group: PythonModelGroup;
  topic: string;
  description?: string;
  model_type: 'python';
  dags?: string[];
  depends_on?: string[];
  compute?: PythonModelCompute;
  kpo_size?: PythonModelKpoSize;
  output_type?: PythonModelOutputType;
  output?: PythonModelOutputConfig;
  enable_notebook?: boolean;
  dependencies?: string[];
  tags?: string[];
  owner?: string;
  namespace?: string;
  table_name?: string;
  cells?: PythonModelCell[];
  variables?: Record<string, string>;
  upstream_sources?: PythonModelUpstreamSource | PythonModelUpstreamSource[];
}

export type ModelCreateResponse = {
  message: string;
  modelPath: string;
  synced: boolean;
  syncErrors?: string[];
};

export type ModelCreateValidateResponse = {
  valid: true;
  preview: {
    json: string;
    sql: string;
    yaml: string;
    columns: Array<{
      name: string;
      description: string;
      type: 'dim' | 'fct';
      dataType: string;
    }>;
    lightdash: {
      errors: string[];
      warnings: string[];
      fieldIds: string[];
      metricNames: string[];
    };
  };
};

export type FrameworkApi =
  | {
      type: 'framework-model-create';
      service: 'framework';
      request: Pick<FrameworkModel, 'group' | 'name' | 'topic' | 'type'> & {
        group: string;
        name: string;
        topic: string;
        type: FrameworkModel['type'];
        projectName: string;
        validateOnly?: boolean;
        /** @deprecated Legacy wizard/sync input; normalized to `materialization` in templates */
        materialized?: SchemaModelMaterialized;
        materialization?: SchemaModelMaterialization;
        source?: string; // UI field, should be excluded from actual API request
        description?: string;
        tags?: string[];
        incremental_strategy?: IncrementalStrategy;
        sql_hooks?: {
          pre?: string | [string, ...string[]] | null;
          post?: string | [string, ...string[]];
        };
        partitioned_by?: [string, ...string[]];
        exclude_daily_filter?: boolean;
        exclude_date_filter?: boolean;
        exclude_datetime?: boolean;
        exclude_framework_artifacts?: 'all' | 'columns';
        exclude_portal_partition_columns?:
          | boolean
          | [FrameworkPartitionName, ...FrameworkPartitionName[]];
        exclude_portal_source_count?: boolean;
        from?: {
          model?: string;
          // CTE-shaped `from` variants. Required for the preview RPC so the
          // wizard's `from: { cte: '...' }` and `from: { union: { ctes: [...] } }`
          // shapes round-trip through `frameworkMakeModelTemplate` instead of
          // being silently rewritten to `{ model: '' }`.
          cte?: string;
          union?: {
            models?: string[];
            ctes?: string[];
            sources?: any[];
          };
          source?: string;
          rollup?: {
            interval: FrameworkInterval;
          };
          join?: Array<{
            model: string;
            on: { and: Array<{ expr: string }> };
            type: string;
          }>;
        };
        select?: Array<any>;
        // CTE definitions for model types that allow inline CTEs. The
        // template helper treats this as an opaque pass-through; per-CTE
        // validation happens in the sync-engine processors, not here.
        ctes?: Array<any>;
        group_by?: Array<string | { expr: string } | { type: 'dims' }>;
        where?:
          | string
          | {
              and?: Array<string | { expr: string }>;
              or?: Array<string | { expr: string }>;
            };
        lightdash?: {
          table?: {
            group_label?: string;
            label?: string;
            ai_hint?: string | string[];
            group_details?: any;
            required_attributes?: any;
            required_filters?: any;
            sql_filter?: string | null;
            sql_where?: string;
          };
          metrics?: Array<{
            id?: string;
            name: string;
            type: string;
            label?: string;
            group_label?: string;
          }>;
          metrics_exclude?: string[];
          metrics_include?: string[];
        };
      };
      response: string | ModelCreateResponse | ModelCreateValidateResponse;
    }
  | {
      type: 'framework-model-create-batch';
      service: 'framework';
      request: {
        projectName: string;
        models: Array<Record<string, unknown>>;
        syncOnce?: boolean;
      };
      response: {
        phase: 'done';
        results: Array<{
          modelPath: string;
          modelName: string;
          synced: boolean;
          syncErrors?: string[];
        }>;
      };
    }
  | {
      type: 'framework-model-update';
      service: 'framework';
      request: {
        originalModelPath: string; // Path to the current model.json file
        /** Optional when originalModelPath is omitted — resolved within projectName */
        modelName?: string;
        modelJson: FrameworkModel; // Complete updated model JSON
        projectName: string;
      };
      response: string;
    }
  | {
      type: 'framework-model-sync';
      service: 'framework';
      request: {
        projectName: string;
        /** When omitted, runs a full workspace JSON sync (all models/sources). */
        modelName?: string;
      };
      response: {
        success: boolean;
        scope: 'full' | 'model';
        modelName?: string;
        modelPath?: string;
        syncErrors?: string[];
      };
    }
  | {
      type: 'framework-source-create';
      service: 'framework';
      request: {
        projectName: string;
        trinoCatalog: string;
        trinoSchema: string;
        trinoTable: string;
      };
      response: string;
    }
  | {
      type: 'framework-get-current-model-data';
      service: 'framework';
      request: null;
      response: { modelData: any; editFormType: string; isEditMode: boolean };
    }
  | {
      type: 'framework-get-model-data';
      service: 'framework';
      request: { modelName: string; projectName?: string };
      response: {
        raw: FrameworkModel;
        resolved: FrameworkModel;
        projectName: string;
        originalModelPath: string;
      } | null;
    }
  | {
      type: 'framework-fragment-list';
      service: 'framework';
      request: { projectName: string };
      response: Array<{
        name: string;
        kind: 'select' | 'config';
        filePath: string;
        description?: string;
      }>;
    }
  | {
      type: 'framework-fragment-get';
      service: 'framework';
      request: { projectName: string; name: string };
      response: {
        name: string;
        kind: 'select' | 'config';
        filePath: string;
        definition: Record<string, unknown>;
        usedBy: string[];
      } | null;
    }
  | {
      type: 'framework-fragment-columns';
      service: 'framework';
      request: { projectName: string; name: string };
      response: {
        columns: Array<{
          name: string;
          type?: 'dim' | 'fct';
          description?: string;
        }>;
      };
    }
  | {
      type: 'framework-template-list';
      service: 'framework';
      request: { projectName: string };
      response: Array<{
        name: string;
        filePath: string;
        description?: string;
        paramNames: string[];
      }>;
    }
  | {
      type: 'framework-template-get';
      service: 'framework';
      request: { projectName: string; name: string };
      response: {
        name: string;
        filePath: string;
        definition: Record<string, unknown>;
        usedBy: string[];
      } | null;
    }
  | {
      type: 'framework-model-columns';
      service: 'framework';
      request: { modelName: string; projectName: string };
      response: {
        modelName: string;
        columns: Array<{
          name: string;
          description?: string;
          dataType?: string;
          columnType?: 'dim' | 'fct';
        }>;
        manifestStale?: boolean;
        hint?: string;
      };
    }
  | {
      type: 'framework-model-similar';
      service: 'framework';
      request: {
        projectName: string;
        modelName?: string;
        fromModel?: string;
        group?: string;
        topic?: string;
        tags?: string[];
        limit?: number;
      };
      response: SimilarModelScore[];
    }
  | {
      type: 'framework-model-data-check';
      service: 'framework';
      request: {
        modelName: string;
        projectName: string;
        template:
          | 'stranded_capacity'
          | 'utilization_band'
          | 'recent_partition_window';
        params?: Record<string, string | number | boolean>;
        useCompiledSql?: boolean;
      };
      response: { sql: string; description: string };
    }
  | {
      type: 'framework-workflow-scaffold-explore';
      service: 'framework';
      request: {
        projectName: string;
        upstreamModelName: string;
        group?: string;
        topic?: string;
      };
      response: {
        upstreamModelName: string;
        suggestedIntName: string;
        suggestedMartName: string;
        similarModels: SimilarModelScore[];
        lightdashLabelHint: string;
      };
    }
  | {
      type: 'framework-close-panel';
      service: 'framework';
      request: { panelType: string };
      response: { success: boolean };
    }
  | {
      type: 'framework-show-message';
      service: 'framework';
      request: {
        message: string;
        type: 'info' | 'success' | 'warning' | 'error';
        closePanel?: boolean;
      };
      response: { success: boolean };
    }
  | {
      type: 'framework-open-external-url';
      service: 'framework';
      request: { url: string };
      response: { success: boolean };
    }
  | {
      type: 'framework-model-preview';
      service: 'framework';
      request: {
        projectName: string;
        modelJson: Record<string, any>;
      };
      response: {
        json: string;
        sql: string;
        yaml: string;
        columns: Array<{
          name: string;
          description: string;
          type: 'dim' | 'fct';
          dataType: string;
        }>;
        lightdash?: {
          errors: string[];
          warnings: string[];
          fieldIds: string[];
          metricNames: string[];
        };
      };
    }
  | {
      type: 'framework-get-original-model-files';
      service: 'framework';
      request: {
        originalModelPath: string;
      };
      response: {
        json: string;
        sql: string;
        yaml: string;
      };
    }
  | {
      type: 'framework-column-lineage';
      service: 'framework';
      request: {
        /** Action to perform */
        action:
          | 'validate'
          | 'get-columns'
          | 'compute'
          | 'webview-ready'
          | 'switch-to-model-column'
          | 'switch-to-source-column'
          | 'get-source-tables'
          | 'get-source-columns'
          | 'get-seed-columns'
          | 'compute-source-lineage'
          | 'export-lineage'
          | 'export-source-lineage'
          | 'save-csv';
        /**
         * Path to model/source/seed file (.model.json, .source.json, .sql, .yml, or .csv).
         * Required for validate/get-columns/compute/switch-to-model-column/switch-to-source-column/export-lineage/get-source-tables/get-source-columns/get-seed-columns/compute-source-lineage.
         * */
        filePath?: string;
        /**
         * Column name.
         * Required for 'compute', 'switch-to-model-column', 'switch-to-source-column', 'compute-source-lineage'.
         * Optional for 'export-lineage' (if omitted, exports all columns).
         * */
        columnName?: string;
        /** Table name within source. Required for 'get-source-columns' and 'compute-source-lineage'. */
        tableName?: string;
        /** Seed name. Required for 'get-seed-columns'. */
        seedName?: string;
        /** Number of upstream levels to trace (-1 for unlimited, default: 2) */
        upstreamLevels?: number;
        /** Number of downstream levels to trace (-1 for unlimited, default: 2) */
        downstreamLevels?: number;
        /** CSV content to save (required for 'save-csv' action) */
        csvContent?: string;
        /** Suggested filename for save dialog (required for 'save-csv' action) */
        suggestedFilename?: string;
        /** Skip opening the file in editor (for UI-triggered lineage). Used by 'switch-to-model-column' and 'switch-to-source-column'. */
        skipOpenFile?: boolean;
      };
      response: {
        success: boolean;
        error?: string;
        /** Model name (returned by 'validate' action) */
        modelName?: string;
        /** Source name (returned by 'get-source-tables' and 'get-source-columns' actions) */
        sourceName?: string;
        /** Seed name (returned by 'get-seed-columns' action) */
        seedName?: string;
        /** Column list with metadata (returned by 'get-columns', 'get-source-columns', and 'get-seed-columns' actions) */
        columns?: FrameworkColumn[];
        /** Table list with column counts (returned by 'get-source-tables' action) */
        tables?: Array<{ name: string; columnCount: number }>;
        /** Lineage DAG (returned by 'compute' and 'compute-source-lineage' action) */
        dag?: {
          targetColumn: string;
          nodes: Array<{
            id: string;
            columnName: string;
            modelName: string;
            modelLayer:
              | 'source'
              | 'staging'
              | 'intermediate'
              | 'mart'
              | 'python';
            modelType: string;
            dataType?: string;
            description?: string;
            transformation: 'raw' | 'passthrough' | 'renamed' | 'derived';
            expression?: string;
            filePath?: string;
          }>;
          edges: Array<{
            source: string;
            target: string;
            transformation: 'raw' | 'passthrough' | 'renamed' | 'derived';
            expression?: string;
          }>;
          roots: string[];
          leaves: string[];
          /** Whether there are more upstream nodes beyond the current roots */
          hasMoreUpstream: boolean;
          /** Whether there are more downstream nodes beyond the current leaves */
          hasMoreDownstream: boolean;
        };
        /** CSV content (returned by 'export-lineage' action) */
        csvContent?: string;
        /** Suggested filename (returned by 'export-lineage' action) */
        suggestedFilename?: string;
      };
    }
  | {
      type: 'framework-preferences';
      service: 'framework';
      request: {
        /** Action to perform */
        action: 'get' | 'set';
        /** Context for the preference (e.g., 'column-lineage', 'data-explorer', 'default-incremental-strategy') */
        context: string;
        /** Value for set action */
        value?: boolean | string;
      };
      response: {
        success: boolean;
        error?: string;
        /** Preference value (returned by 'get' action) */
        value?: boolean | string;
      };
    }
  | {
      type: 'framework-check-model-exists';
      service: 'framework';
      request: {
        projectName: string;
        modelJson: Pick<FrameworkModel, 'group' | 'name' | 'topic' | 'type'>;
      };
      response: {
        exists: boolean;
        fileName: string;
        filePath: string;
      };
    }
  | {
      type: 'framework-python-model-create';
      service: 'framework';
      request: {
        projectName: string;
        name: string;
        group: PythonModelGroup;
        topic: string;
        description?: string;
        model_type: 'python';
        dags?: string[];
        compute?: PythonModelCompute;
        kpo_size?: PythonModelKpoSize;
        output_type?: PythonModelOutputType;
        enable_notebook?: boolean;
        tags?: string[];
        namespace?: string;
        table_name?: string;
        variables?: Record<string, string>;
        create_dag?: boolean;
        dag_config?: {
          name: string;
          schedule: string;
          tags?: string[];
          description?: string;
        };
      };
      response: string;
    }
  | {
      type: 'framework-dag-create';
      service: 'framework';
      request: {
        projectName: string;
        name: string;
        schedule: string;
        tags?: string[];
        description?: string;
      };
      response: string;
    }
  | {
      type: 'framework-get-available-dags';
      service: 'framework';
      request: { projectName: string };
      response: { dags: string[] };
    }
  | {
      type: 'framework-get-python-model-groups';
      service: 'framework';
      request: null;
      response: { groups: string[] };
    }
  | {
      type: 'framework-get-kpo-sizes';
      service: 'framework';
      request: null;
      response: {
        sizes: Record<string, KpoSizeSpec>;
      };
    }
  | {
      /**
       * Read-only CTE column inference + diagnostics for the model wizard.
       *
       * Wraps `frameworkBuildCteColumnRegistry` and the CTE-specific
       * validators in `modelValidation.ts`. The handler is side-effect-free:
       * it MUST NOT push to the Problems tab, mutate shared state, or trigger
       * sync. The Problems tab is owned by the existing sync-time validators
       * in `ModelProcessor`; this API exists purely to power the wizard's
       * live column preview and inline validation chips.
       *
       * Input is the full `buildModelJson()` draft (not a partial CTE slice)
       * because the cross-cutting validators
       * (`validateMainModelAggregation`, `validateDeadOuterLayer`,
       * `validateExcludeDatetimeRollupConflict`, `validateSubqueries`) walk
       * the whole model.
       */
      type: 'framework-model-cte-analysis';
      service: 'framework';
      request: {
        projectName: string;
        modelJson: Record<string, any>;
      };
      response: {
        /** Per-CTE inferred output columns, keyed by CTE name. */
        columns: Record<
          string,
          Array<{
            name: string;
            type?: 'dim' | 'fct';
            dataType?: string;
            description?: string;
          }>
        >;
        /** Flat diagnostic list. The panel groups by `cteIndex` for display. */
        diagnostics: Array<{
          severity: 'error' | 'warning';
          /** Optional CTE index for chip placement on CTE rows. */
          cteIndex?: number;
          /**
           * Optional JSON-pointer-ish path
           * (e.g. `ctes/2/select/3/include`) so the panel can highlight the
           * offending field.
           */
          path?: string;
          message: string;
        }>;
        /**
         * `target/manifest.json` mtime in epoch ms, surfaced as a "manifest
         * from <ts>" hint in the Validation tab when columns look stale.
         * `null` when the project has not been compiled yet.
         */
        manifestTimestamp: number | null;
      };
    };

async function apiHandler(p: {
  type: 'framework-model-create';
  request: ApiRequest<'framework-model-create'>;
}): Promise<ApiResponse<'framework-model-create'>>;
async function apiHandler(p: {
  type: 'framework-model-update';
  request: ApiRequest<'framework-model-update'>;
}): Promise<ApiResponse<'framework-model-update'>>;
async function apiHandler(p: {
  type: 'framework-model-sync';
  request: ApiRequest<'framework-model-sync'>;
}): Promise<ApiResponse<'framework-model-sync'>>;
async function apiHandler(p: {
  type: 'framework-source-create';
  request: ApiRequest<'framework-source-create'>;
}): Promise<ApiResponse<'framework-source-create'>>;
async function apiHandler(p: {
  type: 'framework-get-current-model-data';
  request: ApiRequest<'framework-get-current-model-data'>;
}): Promise<ApiResponse<'framework-get-current-model-data'>>;
async function apiHandler(p: {
  type: 'framework-get-model-data';
  request: ApiRequest<'framework-get-model-data'>;
}): Promise<ApiResponse<'framework-get-model-data'>>;
async function apiHandler(p: {
  type: 'framework-close-panel';
  request: ApiRequest<'framework-close-panel'>;
}): Promise<ApiResponse<'framework-close-panel'>>;
async function apiHandler(p: {
  type: 'framework-show-message';
  request: ApiRequest<'framework-show-message'>;
}): Promise<ApiResponse<'framework-show-message'>>;
async function apiHandler(p: {
  type: 'framework-open-external-url';
  request: ApiRequest<'framework-open-external-url'>;
}): Promise<ApiResponse<'framework-open-external-url'>>;
async function apiHandler(p: {
  type: 'framework-model-preview';
  request: ApiRequest<'framework-model-preview'>;
}): Promise<ApiResponse<'framework-model-preview'>>;
async function apiHandler(p: {
  type: 'framework-get-original-model-files';
  request: ApiRequest<'framework-get-original-model-files'>;
}): Promise<ApiResponse<'framework-get-original-model-files'>>;
async function apiHandler(p: {
  type: 'framework-column-lineage';
  request: ApiRequest<'framework-column-lineage'>;
}): Promise<ApiResponse<'framework-column-lineage'>>;
async function apiHandler(p: {
  type: 'framework-check-model-exists';
  request: ApiRequest<'framework-check-model-exists'>;
}): Promise<ApiResponse<'framework-check-model-exists'>>;
async function apiHandler(p: {
  type: 'framework-python-model-create';
  request: ApiRequest<'framework-python-model-create'>;
}): Promise<ApiResponse<'framework-python-model-create'>>;
async function apiHandler(p: {
  type: 'framework-dag-create';
  request: ApiRequest<'framework-dag-create'>;
}): Promise<ApiResponse<'framework-dag-create'>>;
async function apiHandler(p: {
  type: 'framework-get-available-dags';
  request: ApiRequest<'framework-get-available-dags'>;
}): Promise<ApiResponse<'framework-get-available-dags'>>;
async function apiHandler(p: {
  type: 'framework-get-python-model-groups';
  request: ApiRequest<'framework-get-python-model-groups'>;
}): Promise<ApiResponse<'framework-get-python-model-groups'>>;
async function apiHandler(p: {
  type: 'framework-get-kpo-sizes';
  request: ApiRequest<'framework-get-kpo-sizes'>;
}): Promise<ApiResponse<'framework-get-kpo-sizes'>>;
async function apiHandler(p: {
  type: 'framework-model-cte-analysis';
  request: ApiRequest<'framework-model-cte-analysis'>;
}): Promise<ApiResponse<'framework-model-cte-analysis'>>;
function apiHandler(
  _p: Omit<FrameworkApi, 'response' | 'service'>,
): Promise<unknown> {
  return Promise.resolve(null);
}
export type FrameworkApiHandler = typeof apiHandler;

export type FrameworkColumnAgg = SchemaColumnAgg;

/**
 * Internal runtime representation of a column flowing between framework
 * processing stages (select parsing → inheritance → SQL generation → YAML
 * emission).
 *
 * `meta` is the public user-facing bag — it lands verbatim in the emitted
 * dbt YAML. `internal` is the private framework bag — it drives SQL
 * generation and column-name / inheritance resolution, and is NEVER
 * emitted. The split is enforced structurally (separate fields) rather
 * than via a deny-list at emit time.
 *
 * The two buckets move together through `mergeDeep`-based inheritance, so
 * child columns inherit both user-facing and internal state from their
 * upstream parent without any extra plumbing.
 */
export type FrameworkColumn = {
  name: string;
  data_tests?: FrameworkColumnDataTests;
  data_type?: FrameworkDataType;
  description?: string;
  tags?: string[];
  meta: FrameworkColumnMeta;
  internal: FrameworkColumnInternal;
};

/**
 * Public column meta — lands verbatim in the emitted dbt YAML's
 * `columns[].meta`. All fields here are either:
 *   - **Populated-reserved**: `type`, `origin`, `dimension`, `metrics`,
 *     `case_sensitive` — the framework writes these from structured
 *     sibling fields on the select item (`type`, `lightdash.*`). User-
 *     authored values of the same name under `meta` are silently
 *     overwritten; the reserved-key lint (see `meta-lint.ts`) surfaces
 *     the collision as a Warning diagnostic.
 *   - **Free-form user keys**: any arbitrary key the user authors under
 *     `select[i].meta`. These flow through `mergeDeep` during inheritance
 *     and emit to YAML untouched.
 *
 * SQL-internal reserved keys (agg, aggs, expr, prefix, etc.) live on
 * `FrameworkColumn.internal` instead — authoring them under `meta` has no
 * effect on SQL and is lint-warned.
 */
export type FrameworkColumnMeta = {
  type: 'dim' | 'fct';
  case_sensitive?: boolean;
  origin?: { id: string };
  dimension?: LightdashDimension;
  metrics?: LightdashMetrics;
  // Free-form user-authored keys flow through here verbatim. We do NOT
  // declare a string index signature because doing so would break
  // RecursivePartial<FrameworkColumnMeta> at every existing mergeDeep
  // call site. The few places that write user-authored keys cast to
  // `Record<string, unknown>` locally.
};

/**
 * Framework-private column state. Never emitted to YAML.
 *
 * Each field here has a typed sibling on the user-authored select item
 * (`select[i].agg`, `.expr`, `.prefix`, `.interval`, etc.). The framework
 * copies those top-level siblings into `column.internal.*` during
 * `frameworkProcessSelected` and reads them back during SQL line /
 * GROUP BY / column-name generation and column inheritance.
 *
 * Authoring these keys under `select[i].meta` has no effect on generated
 * SQL; the reserved-key lint flags those collisions.
 */
export type FrameworkColumnInternal = {
  agg?: FrameworkColumnAgg;
  aggs?: FrameworkColumnAgg[];
  expr?: string;
  prefix?: string;
  exclude_from_group_by?: boolean;
  interval?: FrameworkInterval;
  override_suffix_agg?: boolean;
};

export type FrameworkColumnLightdashMetric = SchemaLightdashMetric;

export type FrameworkColumnName = FrameworkDims | FrameworkFcts;

export type FrameworkDims = FrameworkPartitionName | 'datetime';
export type FrameworkFcts = 'portal_source_count';

export type FrameworkColumnDataTests = SchemaColumnDataTests;

export type FrameworkMetrics = {
  [name: string]: Omit<FrameworkColumnLightdashMetric, 'name'>;
};

export type FrameworkDataType = SchemaColumnDataType;
// export type FrameworkDimension = SchemaModelSelectDim;
// export type FrameworkFact = SchemaModelSelectFct;

export type FrameworkInterval = 'hour' | 'day' | 'week' | 'month' | 'year';

export type FrameworkEtlSource = {
  etl_active: boolean;
  properties: string;
  source_id: string;
};

export type FrameworkCTE = SchemaModelCTE;
export type FrameworkCTEs = SchemaModelCTEs;
/**
 * A model with a concrete body. Template children (`SchemaModelExtends`) are
 * resolved into this shape by `resolveModelComposition` before any
 * validation, generation or analysis runs on them.
 */
export type FrameworkModel = Exclude<SchemaModel, SchemaModelExtends>;
/** Any `.model.json` as authored on disk, including template children. */
export type FrameworkAuthoredModel = SchemaModel;
export type FrameworkModelHaving = SchemaModelHaving;
export type FrameworkSelectCTE = SchemaModelSelectCTE;
export type FrameworkModelLightdash = SchemaModelLightdash;
export type FrameworkModelMeta = LightdashTable & {
  case_sensitive?: boolean;
  local_tags?: string[];
  metrics?: LightdashMetrics;
  portal_partition_columns?: string[];
  // Free-form user-authored keys flow through verbatim at YAML emit time
  // (see frameworkModelProperties). We intentionally do NOT declare a string
  // index signature here -- that would break RecursivePartial / mergeDeep at
  // every existing caller. The handful of places that write user-authored
  // keys cast to `Record<string, unknown>` locally instead.
};
export type FrameworkModelWhere = SchemaModelWhere;

export type FrameworkManifestModel = {
  description: string;
  dimensions: FrameworkColumn[];
  facts: FrameworkColumn[];
  name: string;
};

export type FrameworkMetricType =
  | 'average'
  | 'boolean'
  | 'count'
  | 'count_distinct'
  | 'date'
  | 'max'
  | 'median'
  | 'min'
  | 'number'
  | 'percentile'
  | 'string'
  | 'sum';

export type FrameworkPartitionName =
  | 'portal_partition_daily'
  | 'portal_partition_hourly'
  | 'portal_partition_monthly'
  | 'portal_partition_weekly';

// Project names are dynamic based on user's dbt_project.yml configuration
export type FrameworkProjectName = string;

export type FrameworkSchemaBase = {
  $id?: string;
  $ref?: string;
  additionalProperties?: boolean;
  anyOf?: FrameworkSchemaBase[];
  const?: string;
  description?: string;
  enum?: string[];
  items?: FrameworkSchemaBase;
  minItems?: number;
  properties?: Record<string, FrameworkSchemaBase>;
  required?: string[];
  type?: 'array' | 'object' | 'string';
};

export type FrameworkSelected =
  | string
  | SchemaModelSelectCol
  | SchemaModelSelectColWithAgg
  | SchemaModelSelectCTE
  | SchemaModelSelectExpr
  | SchemaModelSelectExprWithAgg
  | SchemaModelSelectInterval
  | SchemaModelSelectModel
  | SchemaModelSelectModelWithAgg
  | SchemaModelSelectSource;

export type FrameworkSource = SchemaSource;

export type FrameworkSourcePartition = SchemaSourcePartition;

export type FrameworkSourceColumnMetaFilter =
  | 'event_date'
  | 'event_day'
  | 'event_month'
  | 'event_year';

export type FrameworkSourceMeta = {
  etl?: {
    lookback_days?: number;
    sql_event_date_updated_timestamps?: string;
    sql_retry?: string;
    weight?: 'small' | 'medium' | 'large';
  };
  event_datetime?: {
    data_type?: FrameworkDataType;
    expr: string;
    interval?: FrameworkInterval;
    use_range?: boolean;
  };
  local_tags?: string[];
  partition_date?: {
    compile_dates?: boolean;
    data_type?: FrameworkDataType;
    expr: string;
    interval?: FrameworkInterval;
    use_event_dates?: boolean;
    use_range?: boolean;
  };
  partitions?: FrameworkSourcePartition[];
  portal_partition_columns?: string[];
  portal_source_count?: {
    exclude?: boolean;
    metric_label?: string;
  };
  table_function?: {
    // dbt seems to rename catalog to database in the manifest
    catalog?: string;
    database?: string;
    //
    arg: string;
    dialect: 'bigquery';
    name: string;
    schema: string;
  };
  where?: {
    expr?: string;
  };
  // Free-form custom meta keys (e.g. owner, owner_slack, freshness_sla).
  // dbt treats `meta` as an open object, so users may add arbitrary entries
  // alongside the typed keys above.
  [key: string]: unknown;
};
export type FrameworkSourceTableMeta = FrameworkSourceMeta & {
  // If there are any meta keys specific to tables, we can add them here
};

export type FrameworkSourceColumnMeta = {
  type?: 'dim' | 'fct';
  lightdash?: {
    dimension?: LightdashDimension;
    // metrics?: LightdashMetrics;
  };
};

export type FrameworkSyncOp =
  | {
      type: 'delete';
      path: string;
    }
  | {
      type: 'rename';
      oldPath: string;
      newPath: string;
    }
  | {
      type: 'write';
      text: string;
      path: string;
    };

/**
 * Valid values for the default incremental strategy extension setting.
 * Shared across extension config, DJ context, and webview.
 */
export type DefaultIncrementalStrategy =
  | 'append'
  | 'delete+insert'
  | 'dj_iceberg_partition_overwrite'
  | 'merge'
  | 'overwrite_existing_partitions';
