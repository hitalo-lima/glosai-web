import axios, { AxiosError } from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export type TraducaoErrorKind = "validation" | "out_of_scope" | "rate_limit" | "generic";

interface ApiErrorBody {
    mensagem?: string;
    erro?: string;
}

export class TraducaoError extends Error {
    kind: TraducaoErrorKind;
    constructor(kind: TraducaoErrorKind, message: string) {
        super(message);
        this.kind = kind;
    }
}

export async function traduzir(texto: string): Promise<string> {
    try {
        const { data } = await axios.post<{ glosa: string }>(
            `${API_URL}/api/traducao`,
            { texto },
            { timeout: 20000 },
        );
        return data.glosa;
    } catch (err) {
        const e = err as AxiosError<ApiErrorBody>;
        const status = e.response?.status;
        const apiMessage = e.response?.data?.mensagem || e.response?.data?.erro;

        if (status === 400) {
            throw new TraducaoError(
                "validation",
                apiMessage || "Dados de entrada inválidos.",
            );
        }
        if (status === 422) {
            throw new TraducaoError(
                "out_of_scope",
                apiMessage || "Texto fora de escopo.",
            );
        }
        if (status === 429) {
            throw new TraducaoError(
                "rate_limit",
                apiMessage || "Muitas requisições, tente novamente em instantes.",
            );
        }
        throw new TraducaoError(
            "generic",
            apiMessage || "Erro ao processar a tradução. Tente novamente mais tarde.",
        );
    }
}
