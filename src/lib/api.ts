/**
 * API Client for ML Pipeline Backend
 */

const API_BASE = 'http://localhost:8000/api';

export interface DatasetInfo {
    id: string;
    filename: string;
    rows: number;
    columns: number;
    column_names: string[];
    preview: Record<string, any>[];
}

export interface AnalysisResult {
    dataset_id: string;
    summary: {
        rows: number;
        columns: number;
        numeric_columns: number;
        categorical_columns: number;
        memory_usage: string;
    };
    data_quality: {
        score: number;
        grade: string;
        issues: Array<{
            type: string;
            severity: string;
            message: string;
            suggestion: string;
        }>;
        is_ready: boolean;
    };
    columns: Array<{
        name: string;
        dtype: string;
        missing: number;
        missing_pct: number;
        unique: number;
        is_numeric: boolean;
        suggested_role?: string;
    }>;
    task_recommendation: {
        recommended_task: string;
        confidence: number;
        reason: string;
    };
    preprocessing_steps: Array<{
        step: number;
        action: string;
        title: string;
        description: string;
        recommended: string;
        importance: string;
    }>;
    algorithm_recommendations: Array<{
        name: string;
        id: string;
        description: string;
        recommended: boolean;
    }>;
    user_guidance: {
        next_step: string;
        message: string;
    };
}

export interface TrainingResult {
    job_id: string;
    model_id?: string;
    success: boolean;
    algorithm: string;
    task_type: string;
    metrics: Record<string, number>;
    feature_importance?: Array<{ feature: string; importance: number }>;
    confusion_matrix?: { matrix: number[][]; labels: string[] };
    interpretation: Record<string, string>;
    preprocessing_applied?: Array<{
        step: string;
        description: string;
        columns_affected: string[];
    }>;
    user_guidance: {
        message: string;
        next_steps: string[];
    };
}

class ApiClient {
    private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options?.headers,
            },
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
            throw new Error(error.detail || 'API request failed');
        }

        return response.json();
    }

    // Upload endpoints
    async uploadDataset(file: File): Promise<{ success: boolean; dataset_id: string; info: DatasetInfo }> {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${API_BASE}/upload`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
            throw new Error(error.detail);
        }

        return response.json();
    }

    async getDatasets(): Promise<{ datasets: DatasetInfo[] }> {
        return this.request('/datasets');
    }

    async getDatasetPreview(datasetId: string, rows = 20): Promise<any> {
        return this.request(`/datasets/${datasetId}/preview?rows=${rows}`);
    }

    // Analysis endpoints
    async analyzeDataset(datasetId: string, targetColumn?: string): Promise<AnalysisResult> {
        const query = targetColumn ? `?target_column=${targetColumn}` : '';
        return this.request(`/analyze/${datasetId}${query}`);
    }

    // Preprocessing endpoints
    async getAutoPreprocessSteps(datasetId: string): Promise<any> {
        return this.request(`/preprocess/${datasetId}/auto`);
    }

    async preprocess(datasetId: string, steps: any[]): Promise<any> {
        return this.request('/preprocess', {
            method: 'POST',
            body: JSON.stringify({ dataset_id: datasetId, steps }),
        });
    }

    // Training endpoints
    async getAlgorithms(): Promise<any> {
        return this.request('/algorithms');
    }

    async trainModel(config: {
        dataset_id: string;
        target_column: string;
        task_type: string;
        algorithm: string;
        test_size?: number;
        hyperparameters?: Record<string, any>;
    }): Promise<TrainingResult> {
        return this.request('/train', {
            method: 'POST',
            body: JSON.stringify(config),
        });
    }

    async getTrainingResult(jobId: string): Promise<TrainingResult> {
        return this.request(`/train/${jobId}`);
    }

    // Model endpoints
    async getModels(): Promise<any> {
        return this.request('/models');
    }

    async predict(modelId: string, data: any[]): Promise<any> {
        return this.request('/predict', {
            method: 'POST',
            body: JSON.stringify({ model_id: modelId, data }),
        });
    }
}

export const api = new ApiClient();
