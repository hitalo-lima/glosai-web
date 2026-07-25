import axios, { AxiosError } from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export type TraducaoErrorKind = "out_of_scope" | "rate_limit" | "generic";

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
        const e = err as AxiosError;
        const status = e.response?.status;
        if (status === 422) {
            throw new TraducaoError(
                "out_of_scope",
                "Não consegui identificar uma frase válida para traduzir.",
            );
        }
        if (status === 429) {
            throw new TraducaoError(
                "rate_limit",
                "Muitas tentativas, aguarde um instante e tente de novo.",
            );
        }
        throw new TraducaoError("generic", "Algo deu errado, tente novamente.");
    }
}
